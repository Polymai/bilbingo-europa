import { getBingoItemIcon, translateBingoItem } from "./bingoItems.js";
import { APP_CONFIG } from "./config.js";
import { buildJoinLink } from "./gameApi.js";
import { renderQr } from "./qr.js";

const COPY = {
  en: {
    start: "Start",
    join: "Join",
    board: "Board",
    themeLight: "Light",
    themeDark: "Dark",
    themeCrazy: "Crazy",
    changeTheme: "Change theme",
    menu: "Menu",
    language: "Language",
    english: "English",
    swedish: "Swedish",
    roadTripGame: "Road trip game",
    openStart: "Open Bilbingo Europa start",
    liveBoard: "Live board for every passenger",
    startLead: "A shared bingo board for long drives, ferry queues, mountain tunnels, and the small roadside details that keep the trip moving.",
    playerName: "Player name",
    tripTitle: "Trip title",
    playerPlaceholder: "Road scout",
    tripPlaceholder: "Summer route south",
    startGame: "Start game",
    joinByCode: "Join by code",
    continueBoard: "Continue board",
    roadBoard: "road board",
    europeSightings: "Europe sightings",
    wholeCar: "whole car",
    alpineMode: "Alpine mode",
    nextSightingWins: "Next sighting wins the row.",
    createOneTripBoard: "Create one trip board",
    shareJoinCode: "Share the join code",
    markFinds: "Mark finds from any phone",
    passengerEntry: "Passenger entry",
    joinRoadBoard: "Join a road board",
    joinLead: "Enter the code from the host screen and get your own 5 x 5 board for the same trip.",
    joinCode: "Join code",
    joinPlaceholder: "A1B2C3",
    joinGame: "Join game",
    backToStart: "Back to start",
    loadingBoard: "Loading road board",
    noActiveBoard: "No active board",
    startOrJoin: "Start or join a game",
    noBoardYet: "This browser does not have an active Bilbingo board yet.",
    completedBoardFor: "Completed board for",
    activeBoardFor: "Active road board for",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit fullscreen",
    refresh: "Refresh",
    copyLink: "Copy link",
    share: "Share",
    leave: "Leave",
    bingoWinner: "Bingo winner",
    calledBingo: "called bingo",
    winnerLead: "The board is locked for this trip, and the fireworks say the road legend has been decided.",
    joinCodeLabel: "Join code",
    passengers: "Passengers",
    noPassengers: "No passengers have joined yet.",
    you: "You",
    host: "Host",
    bingo: "Bingo",
  },
  sv: {
    start: "Start",
    join: "Gå med",
    board: "Bräde",
    themeLight: "Ljus",
    themeDark: "Mörk",
    themeCrazy: "Galet",
    changeTheme: "Byt tema",
    menu: "Meny",
    language: "Språk",
    english: "Engelska",
    swedish: "Svenska",
    roadTripGame: "Bilresespel",
    openStart: "Öppna Bilbingo Europa start",
    liveBoard: "Livebräde för varje passagerare",
    startLead: "Ett delat bingobräde för långa bilresor, färjeköer, bergstunnlar och små detaljer längs vägen som håller resan igång.",
    playerName: "Spelarnamn",
    tripTitle: "Resans namn",
    playerPlaceholder: "Vägspanare",
    tripPlaceholder: "Sommarresa söderut",
    startGame: "Starta spel",
    joinByCode: "Gå med via kod",
    continueBoard: "Fortsätt bräde",
    roadBoard: "spelplan",
    europeSightings: "Europa-fynd",
    wholeCar: "hela bilen",
    alpineMode: "Alpläge",
    nextSightingWins: "Nästa fynd vinner raden.",
    createOneTripBoard: "Skapa ett resbräde",
    shareJoinCode: "Dela join-koden",
    markFinds: "Markera fynd från valfri mobil",
    passengerEntry: "Passagerare",
    joinRoadBoard: "Gå med i ett bräde",
    joinLead: "Skriv in koden från värdskärmen och få ditt eget 5 x 5-bräde för samma resa.",
    joinCode: "Join-kod",
    joinPlaceholder: "A1B2C3",
    joinGame: "Gå med",
    backToStart: "Tillbaka till start",
    loadingBoard: "Laddar spelplan",
    noActiveBoard: "Inget aktivt bräde",
    startOrJoin: "Starta eller gå med",
    noBoardYet: "Den här webbläsaren har inget aktivt Bilbingo-bräde ännu.",
    completedBoardFor: "Färdigt bräde för",
    activeBoardFor: "Aktivt bräde för",
    fullscreen: "Fullskärm",
    exitFullscreen: "Lämna fullskärm",
    refresh: "Uppdatera",
    copyLink: "Kopiera länk",
    share: "Dela",
    leave: "Lämna",
    bingoWinner: "Bingovinnare",
    calledBingo: "ropade bingo",
    winnerLead: "Brädet är låst för den här resan, och fyrverkerierna säger att väglegendaren är utsedd.",
    joinCodeLabel: "Join-kod",
    passengers: "Passagerare",
    noPassengers: "Inga passagerare har gått med ännu.",
    you: "Du",
    host: "Värd",
    bingo: "Bingo",
  },
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function icon(name) {
  return `<i class="button-icon" data-lucide="${name}" aria-hidden="true"></i>`;
}

function t(state, key) {
  const language = COPY[state.language] ? state.language : "en";
  return COPY[language][key] || COPY.en[key] || key;
}

function boardIcon(iconClass) {
  return `<i class="cell-icon uil ${escapeHtml(iconClass)}" aria-hidden="true"></i>`;
}

function itemLabel(label, language) {
  return translateBingoItem(label, language);
}

function themeIcon(theme) {
  if (theme === "dark") return "moon";
  if (theme === "crazy") return "party-popper";
  return "sun";
}

function themeLabel(theme) {
  if (theme === "dark") return "themeDark";
  if (theme === "crazy") return "themeCrazy";
  return "themeLight";
}

function navButton(action, label, view, activeView, iconName) {
  const active = view === activeView ? " is-active" : "";
  return `
    <button class="nav-link${active}" type="button" data-action="${action}">
      ${icon(iconName)}
      <span>${label}</span>
    </button>
  `;
}

function renderHeader(state) {
  const expanded = state.menuOpen ? "true" : "false";
  const languageLabel = state.language === "sv" ? t(state, "swedish") : t(state, "english");
  return `
    <header class="site-header">
      <div class="header-inner">
        <button class="brand" type="button" data-action="go-start" aria-label="${escapeHtml(t(state, "openStart"))}">
          <span class="brand-mark" aria-hidden="true">BE</span>
          <span class="brand-copy">
            <span class="brand-name">Bilbingo Europa</span>
            <span class="brand-tag">${escapeHtml(t(state, "roadTripGame"))}</span>
          </span>
        </button>
        <nav class="nav-actions" aria-label="Main navigation">
          ${navButton("go-start", t(state, "start"), "start", state.view, "home")}
          ${navButton("go-join", t(state, "join"), "join", state.view, "scan-line")}
          ${state.remembered ? navButton("continue-game", t(state, "board"), "game", state.view, "grid-3x3") : ""}
        </nav>
        <div class="header-actions">
          <button class="theme-button" type="button" data-action="toggle-theme" title="${escapeHtml(t(state, "changeTheme"))}">
            ${icon(themeIcon(state.theme))}
            <span>${escapeHtml(t(state, themeLabel(state.theme)))}</span>
          </button>
          <button class="icon-button menu-button" type="button" data-action="toggle-menu" aria-expanded="${expanded}" aria-controls="mobileMenu" title="${escapeHtml(t(state, "menu"))}">
            ${icon(state.menuOpen ? "x" : "menu")}
          </button>
        </div>
      </div>
      <div id="mobileMenu" class="mobile-drawer${state.menuOpen ? " is-open" : ""}">
        <div class="mobile-drawer-inner">
          ${navButton("go-start", t(state, "start"), "start", state.view, "home")}
          ${navButton("go-join", t(state, "join"), "join", state.view, "scan-line")}
          ${state.remembered ? navButton("continue-game", t(state, "board"), "game", state.view, "grid-3x3") : ""}
          <button class="nav-link mobile-language-button" type="button" data-action="toggle-language">
            ${icon("languages")}
            <span>${escapeHtml(t(state, "language"))}: ${escapeHtml(languageLabel)}</span>
          </button>
        </div>
      </div>
    </header>
  `;
}

function renderMessage(state) {
  if (state.error) {
    return `<div class="alert" role="alert">${icon("circle-alert")}<span>${escapeHtml(state.error)}</span></div>`;
  }
  if (state.message) {
    return `<div class="alert success" role="status">${icon("circle-check")}<span>${escapeHtml(state.message)}</span></div>`;
  }
  return "";
}

function renderStart(state) {
  const busy = state.busy ? "disabled" : "";
  const playerName = escapeHtml(state.playerName);
  const previewItems = [
    "Ferry sign",
    "Mountain tunnel",
    "Castle on a hill",
    "Road toll booth",
    "Car with bikes",
    "Bridge over a river",
    "Vineyard rows",
    "Wildlife warning sign",
    "Border marker",
    "City tram",
    "Electric car charger",
    "Harbor cranes",
    "Cows near the road",
    "Blue motorway sign",
    "Long-distance coach",
  ];
  return `
    <section class="hero" aria-labelledby="startTitle">
      <div class="hero-copy">
        <span class="eyebrow">${icon("car-front")} ${escapeHtml(t(state, "liveBoard"))}</span>
        <h1 id="startTitle">Bilbingo Europa</h1>
        <p class="lead">${escapeHtml(t(state, "startLead"))}</p>
        ${renderMessage(state)}
        <form class="panel-form" data-action="create-game">
          <div class="form-grid">
            <label class="field">
              <span>${escapeHtml(t(state, "playerName"))}</span>
              <input class="input" name="playerName" type="text" autocomplete="nickname" maxlength="42" value="${playerName}" placeholder="${escapeHtml(t(state, "playerPlaceholder"))}" aria-label="${escapeHtml(t(state, "playerName"))}">
            </label>
            <label class="field">
              <span>${escapeHtml(t(state, "tripTitle"))}</span>
              <input class="input" name="tripTitle" type="text" maxlength="72" value="${escapeHtml(state.tripTitle || "")}" placeholder="${escapeHtml(t(state, "tripPlaceholder"))}" aria-label="${escapeHtml(t(state, "tripTitle"))}">
            </label>
          </div>
          <div class="form-actions">
            <button class="primary-button" type="submit" ${busy}>${state.busy ? renderSpinner() : icon("sparkles")} ${escapeHtml(t(state, "startGame"))}</button>
            <button class="secondary-button" type="button" data-action="go-join">${icon("scan-line")} ${escapeHtml(t(state, "joinByCode"))}</button>
            ${state.remembered ? `<button class="ghost-button" type="button" data-action="continue-game">${icon("rotate-ccw")} ${escapeHtml(t(state, "continueBoard"))}</button>` : ""}
          </div>
        </form>
        <div class="hero-metrics" aria-label="Game details">
          <div class="metric"><strong>5 x 5</strong><span>${escapeHtml(t(state, "roadBoard"))}</span></div>
          <div class="metric"><strong>65</strong><span>${escapeHtml(t(state, "europeSightings"))}</span></div>
          <div class="metric"><strong>1 code</strong><span>${escapeHtml(t(state, "wholeCar"))}</span></div>
        </div>
      </div>
      <aside class="route-board" aria-label="Bilbingo board preview">
        <div class="route-top">
          <span class="plate">EU 689</span>
          <span class="eyebrow">${icon("map")} ${escapeHtml(t(state, "alpineMode"))}</span>
        </div>
        <div class="road-card" aria-hidden="true">
          ${previewItems
            .map((item) => `<span class="road-tile">${boardIcon(getBingoItemIcon(item))}<span>${escapeHtml(itemLabel(item, state.language))}</span></span>`)
            .join("")}
        </div>
        <div class="route-bottom">
          <h2>${escapeHtml(t(state, "nextSightingWins"))}</h2>
          <ul class="route-list">
            <li>${icon("route")} ${escapeHtml(t(state, "createOneTripBoard"))}</li>
            <li>${icon("qr-code")} ${escapeHtml(t(state, "shareJoinCode"))}</li>
            <li>${icon("badge-check")} ${escapeHtml(t(state, "markFinds"))}</li>
          </ul>
        </div>
      </aside>
    </section>
  `;
}

function renderJoin(state) {
  const busy = state.busy ? "disabled" : "";
  return `
    <section class="join-panel" aria-labelledby="joinTitle">
      <span class="eyebrow">${icon("scan-line")} ${escapeHtml(t(state, "passengerEntry"))}</span>
      <h1 id="joinTitle">${escapeHtml(t(state, "joinRoadBoard"))}</h1>
      <p class="lead">${escapeHtml(t(state, "joinLead"))}</p>
      ${renderMessage(state)}
      <form class="panel-form" data-action="join-game">
        <div class="form-grid">
          <label class="field">
            <span>${escapeHtml(t(state, "playerName"))}</span>
            <input class="input" name="playerName" type="text" autocomplete="nickname" maxlength="42" value="${escapeHtml(state.playerName)}" placeholder="${escapeHtml(t(state, "playerPlaceholder"))}" aria-label="${escapeHtml(t(state, "playerName"))}">
          </label>
          <label class="field">
            <span>${escapeHtml(t(state, "joinCode"))}</span>
            <input class="input" name="joinCode" type="text" inputmode="latin" maxlength="8" value="${escapeHtml(state.joinCode || "")}" placeholder="${escapeHtml(t(state, "joinPlaceholder"))}" aria-label="${escapeHtml(t(state, "joinCode"))}">
          </label>
        </div>
        <div class="form-actions">
          <button class="primary-button" type="submit" ${busy}>${state.busy ? renderSpinner() : icon("log-in")} ${escapeHtml(t(state, "joinGame"))}</button>
          <button class="ghost-button" type="button" data-action="go-start">${icon("arrow-left")} ${escapeHtml(t(state, "backToStart"))}</button>
        </div>
      </form>
    </section>
  `;
}

function renderSpinner() {
  return `<span class="spinner" aria-hidden="true"></span>`;
}

function renderLoadingGame(state) {
  return `
    <section class="game-surface" aria-busy="true">
      <div class="loading-row" role="status">${renderSpinner()} ${escapeHtml(t(state, "loadingBoard"))}</div>
      <div class="skeleton-board" aria-hidden="true">
        ${Array.from({ length: 25 }, () => `<span class="skeleton-cell"></span>`).join("")}
      </div>
    </section>
  `;
}

function renderEmptyGame(state) {
  return `
    <section class="status-panel">
      <span class="eyebrow">${icon("map-pin-off")} ${escapeHtml(t(state, "noActiveBoard"))}</span>
      <h1>${escapeHtml(t(state, "startOrJoin"))}</h1>
      <p class="lead">${escapeHtml(t(state, "noBoardYet"))}</p>
      ${renderMessage(state)}
      <div class="form-actions">
        <button class="primary-button" type="button" data-action="go-start">${icon("sparkles")} ${escapeHtml(t(state, "startGame"))}</button>
        <button class="secondary-button" type="button" data-action="go-join">${icon("scan-line")} ${escapeHtml(t(state, "joinByCode"))}</button>
      </div>
    </section>
  `;
}

function renderCell(cell, gameComplete) {
  const marked = cell.marked_at ? " is-marked" : "";
  const disabled = gameComplete ? "disabled" : "";
  const label = escapeHtml(itemLabel(cell.label, cell.language || "en"));
  const itemIcon = getBingoItemIcon(cell.label);
  return `
    <button class="cell-button${marked}" type="button" data-action="toggle-cell" data-cell-id="${escapeHtml(cell.id)}" ${disabled} aria-pressed="${cell.marked_at ? "true" : "false"}">
      <span class="cell-button-inner">
        ${boardIcon(itemIcon)}
        <span class="cell-label">${label}</span>
      </span>
    </button>
  `;
}

function renderPlayers(players, me, winner) {
  if (!players.length) {
    return `<p class="mini-note">${escapeHtml(t(me, "noPassengers"))}</p>`;
  }
  return `
    <ul class="players-list">
      ${players
        .map((player) => {
          const tags = [];
          if (player.id === me.id) tags.push(t(me, "you"));
          if (player.is_host) tags.push(t(me, "host"));
          if (winner && player.id === winner.id) tags.push(t(me, "bingo"));
          return `
            <li class="player-row">
              <span>${escapeHtml(player.display_name)}</span>
              ${tags.length ? `<small class="badge">${escapeHtml(tags.join(" "))}</small>` : ""}
            </li>
          `;
        })
        .join("")}
    </ul>
  `;
}

function renderWinnerCelebration(state, winnerName) {
  return `
    <div class="winner-box" role="status">
      <div class="winner-header">
        <span class="winner-badge">${icon("trophy")} ${escapeHtml(t(state, "bingoWinner"))}</span>
      </div>
      <h2>${escapeHtml(winnerName)} ${escapeHtml(t(state, "calledBingo"))}</h2>
      <p class="mini-note">${escapeHtml(t(state, "winnerLead"))}</p>
    </div>
  `;
}

function renderGame(state) {
  if (state.loadingGame) return renderLoadingGame(state);
  if (!state.gameState) return renderEmptyGame(state);

  const { game, players, me, cells, winner } = state.gameState;
  const complete = game.status === "completed";
  const joinLink = buildJoinLink(game.join_code);

  if (state.isFullscreen) {
    return `
      <section class="game-surface game-surface-fullscreen" aria-labelledby="gameTitle">
        <button class="icon-button fullscreen-exit" type="button" data-action="toggle-fullscreen" aria-label="${escapeHtml(t(state, "exitFullscreen"))}" title="${escapeHtml(t(state, "exitFullscreen"))}">
          ${icon("x")}
        </button>
        <h1 id="gameTitle" class="sr-only">${escapeHtml(game.title)}</h1>
        <div class="fullscreen-stage">
          <div class="board-wrap">
            <div class="bingo-board" aria-label="Bingo board">
              ${cells.map((cell) => renderCell({ ...cell, language: state.language }, complete)).join("")}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  return `
    <section class="game-surface" aria-labelledby="gameTitle">
      <div class="game-toolbar">
        <div class="game-title-block">
          <span class="code-pill">${icon("ticket")} Code ${escapeHtml(game.join_code)}</span>
          <h1 id="gameTitle">${escapeHtml(game.title)}</h1>
          <p class="mini-note">${escapeHtml(complete ? t(state, "completedBoardFor") : t(state, "activeBoardFor"))} ${escapeHtml(me.display_name)}</p>
        </div>
        <div class="toolbar-actions">
          <button class="secondary-button" type="button" data-action="toggle-fullscreen">${icon(state.isFullscreen ? "minimize" : "maximize")} ${escapeHtml(state.isFullscreen ? t(state, "exitFullscreen") : t(state, "fullscreen"))}</button>
          <button class="secondary-button" type="button" data-action="refresh-game" ${state.busy ? "disabled" : ""}>${icon("refresh-cw")} ${escapeHtml(t(state, "refresh"))}</button>
          <button class="secondary-button" type="button" data-action="copy-link" data-copy="${escapeHtml(joinLink)}">${icon("copy")} ${escapeHtml(t(state, "copyLink"))}</button>
          <button class="secondary-button" type="button" data-action="share-link" data-copy="${escapeHtml(joinLink)}">${icon("send")} ${escapeHtml(t(state, "share"))}</button>
          <button class="ghost-button" type="button" data-action="leave-game">${icon("log-out")} ${escapeHtml(t(state, "leave"))}</button>
        </div>
      </div>
      ${renderMessage(state)}
      ${winner ? renderWinnerCelebration(state, winner.display_name) : ""}
      <div class="game-grid-area${state.isFullscreen ? " is-fullscreen" : ""}">
        <div class="board-wrap">
          <div class="bingo-board" aria-label="Bingo board">
            ${cells.map((cell) => renderCell({ ...cell, language: state.language }, complete)).join("")}
          </div>
        </div>
        <aside class="side-panel" aria-label="Share and players">
          <div class="qr-box">
            <h3>${icon("qr-code")} ${escapeHtml(t(state, "joinCodeLabel"))}</h3>
            <div class="qr-art">${renderQr(game.join_code)}</div>
            <p class="mini-note">${escapeHtml(joinLink)}</p>
          </div>
          <div class="players-box">
            <h3>${icon("users")} ${escapeHtml(t(state, "passengers"))}</h3>
            ${renderPlayers(players, { ...me, language: state.language }, winner)}
          </div>
        </aside>
      </div>
    </section>
  `;
}

function renderBody(state) {
  if (state.view === "join") return renderJoin(state);
  if (state.view === "game") return renderGame(state);
  return renderStart(state);
}

export function renderApp(root, state) {
  root.innerHTML = `
    <div class="shell">
      ${renderHeader(state)}
      <main class="main-content">
        ${renderBody(state)}
      </main>
    </div>
  `;
  if (window.lucide) {
    window.lucide.createIcons();
  }
}
