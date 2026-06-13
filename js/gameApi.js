import { ensureAnonymousPlayer, getSession } from "./auth.js";
import { APP_CONFIG, buildAppUrl, readStoredJson, removeStored, writeStoredJson } from "./config.js";
import { buildBoardItems, winningLines } from "./bingoItems.js";
import { appDb, requireSupabase } from "./supabaseClient.js";

const GAME_KEY = "current-game";
const QUERY_TIMEOUT_MS = 15000;

function cleanTitle(value) {
  const title = String(value || "").trim().replace(/\s+/g, " ");
  return title ? title.slice(0, 72) : APP_CONFIG.defaultGameTitle;
}

function normalizeBoardSize(value) {
  const size = Number(value);
  return APP_CONFIG.boardSizes.includes(size) ? size : APP_CONFIG.boardSize;
}

export function normalizeJoinCode(value) {
  return String(value || "").replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 8);
}

function errorMessage(error, fallback) {
  const raw = [
    error && error.message ? error.message : "",
    error && error.details ? error.details : "",
    error && error.hint ? error.hint : "",
    error && error.code ? error.code : "",
  ]
    .filter(Boolean)
    .join(" ");
  if (/timeout/i.test(raw)) return "The road signal timed out. Try again.";
  if (/network|fetch/i.test(raw)) return "The road signal dropped. Check the connection and try again.";
  if (/row-level security|permission|policy|schema cache|does not exist|42883|no function matches|gen_random_bytes/i.test(raw)) {
    return "Game data is not ready yet. Return to Polymai after the workspace is prepared.";
  }
  return fallback;
}

async function runQuery(query, fallback) {
  let timer = null;
  const timeout = new Promise((_, reject) => {
    timer = window.setTimeout(() => reject(new Error("timeout")), QUERY_TIMEOUT_MS);
  });

  try {
    const result = await Promise.race([query, timeout]);
    if (result.error) {
      throw new Error(errorMessage(result.error, fallback));
    }
    return result.data;
  } catch (error) {
    const normalized = errorMessage(error, "");
    if (normalized) {
      throw new Error(normalized);
    }
    if (error instanceof Error && error.message) {
      throw error;
    }
    throw new Error(fallback);
  } finally {
    window.clearTimeout(timer);
  }
}

export function rememberGame(game) {
  writeStoredJson(GAME_KEY, {
    gameId: game.gameId,
    joinCode: game.joinCode,
    playerName: game.playerName,
  });
}

export function getRememberedGame() {
  return readStoredJson(GAME_KEY, null);
}

export function clearRememberedGame() {
  removeStored(GAME_KEY);
}

export function buildJoinLink(joinCode) {
  return buildAppUrl(`#join=${encodeURIComponent(normalizeJoinCode(joinCode))}`);
}

async function getCurrentUserId() {
  const session = await getSession();
  return session && session.user ? session.user.id : null;
}

async function ensureBoardForPlayer(player, boardSize = APP_CONFIG.boardSize) {
  const size = normalizeBoardSize(boardSize);
  const totalCells = size * size;
  const existing = await runQuery(
    appDb
      .from("player_cells")
      .select("id, player_id, game_id, position, label, marked_at")
      .eq("player_id", player.id)
      .order("position", { ascending: true }),
    "Could not load the bingo board.",
  );

  if (existing && existing.length >= totalCells) {
    return repairLegacyFreeCell(player, existing.slice(0, totalCells), size);
  }

  const existingPositions = new Set((existing || []).map((cell) => cell.position));
  const boardItems = buildBoardItems(player.board_seed || player.id, size);
  const rows = boardItems
    .map((label, position) => ({
      player_id: player.id,
      game_id: player.game_id,
      position,
      label,
      marked_at: null,
      marked_by: null,
    }))
    .filter((row) => !existingPositions.has(row.position));

  if (rows.length) {
    await runQuery(
      appDb.from("player_cells").upsert(rows, { onConflict: "player_id,position" }),
      "Could not prepare the bingo board.",
    );
  }

  return runQuery(
    appDb
      .from("player_cells")
      .select("id, player_id, game_id, position, label, marked_at")
      .eq("player_id", player.id)
      .order("position", { ascending: true }),
    "Could not load the bingo board.",
  );
}

async function repairLegacyFreeCell(player, cells, boardSize = APP_CONFIG.boardSize) {
  const size = normalizeBoardSize(boardSize);
  const centerPosition = Math.floor((size * size) / 2);
  const centerCell = (cells || []).find((cell) => cell.position === centerPosition);
  if (!centerCell || centerCell.label !== "Free road day") {
    return cells;
  }

  const expectedLabel = buildBoardItems(player.board_seed || player.id, size)[centerPosition];
  if (!expectedLabel) {
    return cells;
  }

  await runQuery(
    appDb
      .from("player_cells")
      .update({
        label: expectedLabel,
        marked_at: null,
        marked_by: null,
      })
      .eq("id", centerCell.id),
    "Could not refresh the bingo board.",
  );

  return runQuery(
    appDb
      .from("player_cells")
      .select("id, player_id, game_id, position, label, marked_at")
      .eq("player_id", player.id)
      .order("position", { ascending: true }),
    "Could not load the bingo board.",
  );
}

function calculateBingoProgress(cells, boardSize = APP_CONFIG.boardSize) {
  const size = normalizeBoardSize(boardSize);
  const marked = new Set((cells || []).filter((cell) => cell.marked_at).map((cell) => cell.position));
  const bestMarked = winningLines(size).reduce((best, line) => {
    const count = line.filter((position) => marked.has(position)).length;
    return Math.max(best, count);
  }, 0);

  return {
    bestMarked,
    boardSize: size,
    remaining: Math.max(0, size - bestMarked),
  };
}

function addPlayerProgress(players, cells, boardSize = APP_CONFIG.boardSize) {
  const cellsByPlayer = new Map();
  (cells || []).forEach((cell) => {
    if (!cellsByPlayer.has(cell.player_id)) {
      cellsByPlayer.set(cell.player_id, []);
    }
    cellsByPlayer.get(cell.player_id).push(cell);
  });

  return (players || []).map((player) => ({
    ...player,
    progress: calculateBingoProgress(cellsByPlayer.get(player.id) || [], boardSize),
  }));
}

async function joinExistingGame({ gameId, workspaceId, joinCode, playerName, isHost, boardSize }, player) {
  const currentPlayer = player || (await ensureAnonymousPlayer(playerName));
  const role = isHost ? "owner" : "player";

  if (isHost) {
    await runQuery(
      appDb.from("workspace_members").upsert(
        {
          workspace_id: workspaceId,
          user_id: currentPlayer.user.id,
          role,
          display_name: currentPlayer.displayName,
        },
        { onConflict: "workspace_id,user_id" },
      ),
      "Could not join this road trip.",
    );
  }

  const joinedPlayer = await runQuery(
    appDb
      .from("game_players")
      .upsert(
        {
          game_id: gameId,
          user_id: currentPlayer.user.id,
          display_name: currentPlayer.displayName,
          is_host: Boolean(isHost),
        },
        { onConflict: "game_id,user_id" },
      )
      .select("id, game_id, user_id, display_name, board_seed, is_host")
      .single(),
    "Could not add this player to the game.",
  );

  await ensureBoardForPlayer(joinedPlayer, boardSize);
  const stored = {
    gameId,
    joinCode,
    playerName: currentPlayer.displayName,
  };
  rememberGame(stored);
  return stored;
}

export async function createGame({ title, playerName, boardSize }) {
  requireSupabase();
  const currentPlayer = await ensureAnonymousPlayer(playerName);
  const size = normalizeBoardSize(boardSize);
  const rows = await runQuery(
    appDb.rpc("create_game", {
      p_title: cleanTitle(title),
      p_owner_name: currentPlayer.displayName,
      p_board_size: size,
    }),
    "Could not create the road trip.",
  );
  const created = Array.isArray(rows) ? rows[0] : rows;
  if (!created || !created.game_id || !created.workspace_id || !created.join_code) {
    throw new Error("The game could not be created.");
  }
  return joinExistingGame(
    {
      gameId: created.game_id,
      workspaceId: created.workspace_id,
      joinCode: created.join_code,
      playerName: currentPlayer.displayName,
      isHost: true,
      boardSize: created.board_size || size,
    },
    currentPlayer,
  );
}

export async function findGameByCode(joinCode) {
  requireSupabase();
  const code = normalizeJoinCode(joinCode);
  if (!code) throw new Error("Enter a join code.");
  const game = await runQuery(
    appDb
      .from("games")
      .select("id, workspace_id, title, join_code, board_size, status, winner_player_id, started_at, completed_at")
      .eq("join_code", code)
      .eq("status", "active")
      .maybeSingle(),
    "Could not find that game.",
  );
  if (!game) throw new Error("No active game was found for that code.");
  return game;
}

export async function joinGameByCode({ joinCode, playerName }) {
  const currentPlayer = await ensureAnonymousPlayer(playerName);
  const game = await findGameByCode(joinCode);
  return joinExistingGame(
    {
      gameId: game.id,
      workspaceId: game.workspace_id,
      joinCode: game.join_code,
      playerName: currentPlayer.displayName,
      isHost: false,
      boardSize: game.board_size,
    },
    currentPlayer,
  );
}

export async function loadGameState(gameId) {
  requireSupabase();
  const userId = await getCurrentUserId();
  if (!userId) throw new Error("Join or create a game to open this board.");

  const game = await runQuery(
    appDb
      .from("games")
      .select("id, workspace_id, title, join_code, board_size, status, winner_player_id, started_at, completed_at")
      .eq("id", gameId)
      .maybeSingle(),
    "Could not load this game.",
  );

  if (!game) throw new Error("This game is no longer available.");

  const players = await runQuery(
    appDb
      .from("game_players")
      .select("id, game_id, user_id, display_name, is_host, joined_at")
      .eq("game_id", game.id)
      .order("joined_at", { ascending: true }),
    "Could not load the player list.",
  );

  const me = (players || []).find((player) => player.user_id === userId);
  if (!me) throw new Error("Join this game again to restore your board.");

  const cells = await ensureBoardForPlayer(me, game.board_size);
  const allCells = await runQuery(
    appDb
      .from("player_cells")
      .select("id, player_id, game_id, position, marked_at")
      .eq("game_id", game.id)
      .order("position", { ascending: true }),
    "Could not load player progress.",
  );
  const playersWithProgress = addPlayerProgress(players || [], allCells || [], game.board_size);
  return {
    game,
    players: playersWithProgress,
    me,
    cells,
    winner: playersWithProgress.find((player) => player.id === game.winner_player_id) || null,
  };
}

export async function toggleCell(cell) {
  requireSupabase();
  if (!cell) return cell;
  const marked = cell.marked_at ? null : new Date().toISOString();
  const userId = await getCurrentUserId();
  const updated = await runQuery(
    appDb
      .from("player_cells")
      .update({
        marked_at: marked,
        marked_by: marked ? userId : null,
      })
      .eq("id", cell.id)
      .select("id, player_id, game_id, position, label, marked_at")
      .single(),
    "Could not update that bingo square.",
  );
  return updated;
}

export function checkForWin(cells) {
  const marked = new Set((cells || []).filter((cell) => cell.marked_at).map((cell) => cell.position));
  const size = Math.sqrt((cells || []).length);
  const boardSize = APP_CONFIG.boardSizes.includes(size) ? size : APP_CONFIG.boardSize;
  const line = winningLines(boardSize).find((positions) => positions.every((position) => marked.has(position)));
  return {
    won: Boolean(line),
    line: line || [],
  };
}

export async function claimWin(gameId, playerId) {
  requireSupabase();
  const now = new Date().toISOString();
  const data = await runQuery(
    appDb
      .from("games")
      .update({
        status: "completed",
        winner_player_id: playerId,
        completed_at: now,
      })
      .eq("id", gameId)
      .is("winner_player_id", null)
      .select("id, status, winner_player_id, completed_at")
      .maybeSingle(),
    "Could not save the bingo result.",
  );
  return data;
}
