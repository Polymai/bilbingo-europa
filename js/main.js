import { getRememberedPlayerName } from "./auth.js";
import { APP_CONFIG, getStoredLanguage, getStoredTheme, setStoredLanguage, setStoredTheme } from "./config.js";
import {
  checkForWin,
  claimWin,
  clearRememberedGame,
  createGame,
  getRememberedGame,
  joinGameByCode,
  loadGameState,
  normalizeJoinCode,
  toggleCell,
} from "./gameApi.js";
import { renderApp } from "./ui.js";

const root = document.getElementById("app");
let refreshTimer = null;

const state = {
  view: "start",
  theme: getStoredTheme(),
  language: getStoredLanguage(),
  isFullscreen: false,
  menuOpen: false,
  busy: false,
  loadingGame: false,
  message: "",
  error: "",
  playerName: getRememberedPlayerName(),
  tripTitle: "",
  boardSize: 5,
  joinCode: "",
  remembered: getRememberedGame(),
  gameState: null,
  lastCelebrationKey: "",
  dismissedWinnerKey: "",
};

function applyTheme() {
  document.body.dataset.theme = state.theme;
}

const COPY = {
  en: {
    couldNotLoad: "Could not load the game.",
    gameCreated: "Game created. Share the code with the car.",
    couldNotCreate: "Could not create the game.",
    joinedReady: "Joined. Your board is ready.",
    couldNotJoin: "Could not join the game.",
    bingoSaved: "Bingo saved for this road trip.",
    couldNotUpdateBoard: "Could not update the board.",
    joinLinkCopied: "Join link copied.",
    joinLinkShared: "Join link shared.",
    shareTitle: "Bilbingo Europa",
    shareText: "Join my road bingo game",
    actionFailed: "That action could not be completed.",
  },
  sv: {
    couldNotLoad: "Kunde inte ladda spelet.",
    gameCreated: "Spelet skapades. Dela koden med bilen.",
    couldNotCreate: "Kunde inte skapa spelet.",
    joinedReady: "Du gick med. Din spelplan är klar.",
    couldNotJoin: "Kunde inte gå med i spelet.",
    bingoSaved: "Bingo sparat för den här bilresan.",
    couldNotUpdateBoard: "Kunde inte uppdatera spelplanen.",
    joinLinkCopied: "Join-länken kopierades.",
    joinLinkShared: "Join-länken delades.",
    shareTitle: "Bilbingo Europa",
    shareText: "Gå med i mitt bilbingo",
    actionFailed: "Den åtgärden kunde inte slutföras.",
  },
};

function copyTextFor(key) {
  const language = COPY[state.language] ? state.language : "en";
  return COPY[language][key] || COPY.en[key] || "";
}

function syncFullscreenState() {
  state.isFullscreen = document.fullscreenElement === root;
}

function render() {
  syncFullscreenState();
  applyTheme();
  state.remembered = getRememberedGame();
  renderApp(root, state);
  maybeCelebrateWinner();
  schedulePolling();
}

function runWinnerConfetti() {
  if (typeof window.confetti !== "function") return;

  const defaults = {
    zIndex: 3000,
    ticks: 260,
    gravity: 0.9,
    scalar: 1.05,
    startVelocity: 38,
    colors: ["#2f6f5e", "#6bb7cf", "#f2b84b", "#d84e38", "#ffffff"],
  };

  window.confetti({
    ...defaults,
    particleCount: 120,
    spread: 80,
    origin: { x: 0.2, y: 0.28 },
  });

  window.confetti({
    ...defaults,
    particleCount: 120,
    spread: 80,
    origin: { x: 0.8, y: 0.28 },
  });

  window.setTimeout(() => {
    window.confetti({
      ...defaults,
      particleCount: 90,
      spread: 110,
      startVelocity: 28,
      scalar: 0.9,
      origin: { x: 0.5, y: 0.2 },
    });
  }, 220);
}

function maybeCelebrateWinner() {
  const game = state.gameState?.game;
  const winner = state.gameState?.winner;
  if (!game || !winner || !game.winner_player_id) return;

  const celebrationKey = `${game.id}:${winner.id}`;
  if (state.lastCelebrationKey === celebrationKey) return;

  state.lastCelebrationKey = celebrationKey;
  state.dismissedWinnerKey = "";
  runWinnerConfetti();
}

function setNotice({ message = "", error = "" } = {}) {
  state.message = message;
  state.error = error;
}

function setView(view) {
  state.view = view;
  state.menuOpen = false;
  setNotice();
  render();
}

function parseHash() {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash === "join") {
    state.view = "join";
  } else if (hash.startsWith("join=")) {
    state.joinCode = normalizeJoinCode(decodeURIComponent(hash.slice(5)));
    state.view = "join";
  } else if (hash.startsWith("game=")) {
    const remembered = getRememberedGame();
    if (remembered && remembered.gameId === hash.slice(5)) {
      state.view = "game";
    }
  }
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.className = "sr-only";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  area.remove();
}

async function refreshGame({ silent = false, throwOnError = false } = {}) {
  const remembered = getRememberedGame();
  if (!remembered || !remembered.gameId) {
    state.gameState = null;
    state.view = "start";
    render();
    return;
  }

  if (!silent) {
    state.loadingGame = true;
    state.busy = true;
    setNotice();
    render();
  }

  try {
    state.gameState = await loadGameState(remembered.gameId);
    state.playerName = remembered.playerName || state.playerName;
    state.view = "game";
    if (!silent) setNotice();
    window.history.replaceState(null, "", `#game=${remembered.gameId}`);
  } catch (error) {
    if (throwOnError) {
      throw error;
    }
    if (!silent) {
      state.gameState = null;
      setNotice({ error: error.message || copyTextFor("couldNotLoad") });
    }
  } finally {
    state.loadingGame = false;
    state.busy = false;
    render();
  }
}

function schedulePolling() {
  window.clearInterval(refreshTimer);
  refreshTimer = null;
  if (state.view === "game" && state.gameState) {
    refreshTimer = window.setInterval(() => {
      if (!state.busy) refreshGame({ silent: true });
    }, 12000);
  }
}

async function handleCreate(form) {
  if (state.busy) return;
  const data = new FormData(form);
  state.playerName = String(data.get("playerName") || "").trim();
  state.tripTitle = String(data.get("tripTitle") || "").trim();
  state.boardSize = Number(data.get("boardSize")) === 4 ? 4 : 5;
  state.busy = true;
  setNotice();
  render();

  try {
    const created = await createGame({
      title: state.tripTitle,
      playerName: state.playerName,
      boardSize: state.boardSize,
    });
    state.playerName = created.playerName;
    await refreshGame({ silent: true, throwOnError: true });
    setNotice({ message: copyTextFor("gameCreated") });
  } catch (error) {
    setNotice({ error: error.message || copyTextFor("couldNotCreate") });
  } finally {
    state.busy = false;
    render();
  }
}

async function handleJoin(form) {
  if (state.busy) return;
  const data = new FormData(form);
  state.playerName = String(data.get("playerName") || "").trim();
  state.joinCode = normalizeJoinCode(data.get("joinCode"));
  state.busy = true;
  setNotice();
  render();

  try {
    const joined = await joinGameByCode({
      joinCode: state.joinCode,
      playerName: state.playerName,
    });
    state.playerName = joined.playerName;
    state.joinCode = joined.joinCode;
    await refreshGame({ silent: true, throwOnError: true });
    setNotice({ message: copyTextFor("joinedReady") });
  } catch (error) {
    setNotice({ error: error.message || copyTextFor("couldNotJoin") });
  } finally {
    state.busy = false;
    render();
  }
}

async function handleToggleCell(button) {
  if (state.busy || !state.gameState) return;
  const cell = state.gameState.cells.find((item) => item.id === button.dataset.cellId);
  if (!cell) return;

  state.busy = true;
  setNotice();
  render();

  try {
    const updated = await toggleCell(cell);
    state.gameState.cells = state.gameState.cells.map((item) => (item.id === updated.id ? updated : item));
    const result = checkForWin(state.gameState.cells);
    if (result.won && !state.gameState.game.winner_player_id) {
      await claimWin(state.gameState.game.id, state.gameState.me.id);
      setNotice({ message: copyTextFor("bingoSaved") });
    }
    await refreshGame({ silent: true });
  } catch (error) {
    setNotice({ error: error.message || copyTextFor("couldNotUpdateBoard") });
  } finally {
    state.busy = false;
    render();
  }
}

async function handleAction(action, element) {
  if (action === "toggle-theme") {
    const index = APP_CONFIG.themes.indexOf(state.theme);
    state.theme = setStoredTheme(APP_CONFIG.themes[(index + 1) % APP_CONFIG.themes.length]);
    render();
    return;
  }

  if (action === "toggle-language") {
    const index = APP_CONFIG.languages.indexOf(state.language);
    state.language = setStoredLanguage(APP_CONFIG.languages[(index + 1) % APP_CONFIG.languages.length]);
    render();
    return;
  }

  if (action === "toggle-menu") {
    state.menuOpen = !state.menuOpen;
    render();
    return;
  }

  if (action === "close-winner") {
    const game = state.gameState?.game;
    const winner = state.gameState?.winner;
    if (game && winner) {
      state.dismissedWinnerKey = `${game.id}:${winner.id}`;
    }
    render();
    return;
  }

  if (action === "go-start") {
    window.history.replaceState(null, "", "#start");
    setView("start");
    return;
  }

  if (action === "go-join") {
    window.history.replaceState(null, "", state.joinCode ? `#join=${state.joinCode}` : "#join");
    setView("join");
    return;
  }

  if (action === "continue-game" || action === "refresh-game") {
    state.view = "game";
    await refreshGame();
    return;
  }

  if (action === "toggle-cell") {
    await handleToggleCell(element);
    return;
  }

  if (action === "toggle-fullscreen") {
    if (document.fullscreenElement === root) {
      await document.exitFullscreen();
    } else if (root.requestFullscreen) {
      await root.requestFullscreen();
    }
    return;
  }

  if (action === "copy-link") {
    await copyText(element.dataset.copy || "");
    setNotice({ message: copyTextFor("joinLinkCopied") });
    render();
    return;
  }

  if (action === "share-link") {
    const url = element.dataset.copy || "";
    if (navigator.share) {
      await navigator.share({ title: copyTextFor("shareTitle"), text: copyTextFor("shareText"), url });
      setNotice({ message: copyTextFor("joinLinkShared") });
    } else {
      await copyText(url);
      setNotice({ message: copyTextFor("joinLinkCopied") });
    }
    render();
    return;
  }

  if (action === "leave-game") {
    clearRememberedGame();
    state.gameState = null;
    state.lastCelebrationKey = "";
    state.dismissedWinnerKey = "";
    window.history.replaceState(null, "", "#start");
    setView("start");
  }
}

root.addEventListener("submit", (event) => {
  const form = event.target.closest("form[data-action]");
  if (!form) return;
  event.preventDefault();
  const action = form.dataset.action;
  if (action === "create-game") handleCreate(form);
  if (action === "join-game") handleJoin(form);
});

root.addEventListener("change", (event) => {
  const input = event.target.closest('input[name="boardSize"]');
  if (!input) return;
  state.boardSize = Number(input.value) === 4 ? 4 : 5;
  render();
});

root.addEventListener("click", (event) => {
  const element = event.target.closest("[data-action]");
  if (!element) return;
  if (element.tagName === "FORM") return;
  event.preventDefault();
  handleAction(element.dataset.action, element).catch((error) => {
    setNotice({ error: error.message || copyTextFor("actionFailed") });
    state.busy = false;
    render();
  });
});

window.addEventListener("hashchange", () => {
  parseHash();
  render();
});

document.addEventListener("fullscreenchange", () => {
  syncFullscreenState();
  render();
});

parseHash();
render();

if (state.view === "game" && state.remembered) {
  refreshGame();
}
