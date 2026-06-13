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
    boardSize: "Board size",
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
    roundWonBy: "Round won by",
    winnerLead: "The board is locked for this trip, and the fireworks say the road legend has been decided.",
    close: "Close",
    joinCodeLabel: "Join code",
    passengers: "Passengers",
    noPassengers: "No passengers have joined yet.",
    you: "You",
    host: "Host",
    bingo: "Bingo",
    leftToBingo: "left",
    bingoProgress: "to bingo",
    readyForBingo: "Bingo",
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
    boardSize: "Storlek på spelplan",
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
    roundWonBy: "Omgången vanns av",
    winnerLead: "Brädet är låst för den här resan, och fyrverkerierna säger att väglegendaren är utsedd.",
    close: "Stäng",
    joinCodeLabel: "Join-kod",
    passengers: "Passagerare",
    noPassengers: "Inga passagerare har gått med ännu.",
    you: "Du",
    host: "Värd",
    bingo: "Bingo",
    leftToBingo: "kvar",
    bingoProgress: "till bingo",
    readyForBingo: "Bingo",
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

const BOARD_ICONS = Object.freeze({
  ferry: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M7 15h18l-2 7H9z"/><path d="M10 15v-5h10v5M7 22c3 2 5 2 8 0 3 2 6 2 10 0M12 10h2M17 10h2"/></svg>`,
  marker: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M16 4c5 0 9 4 9 9 0 7-9 15-9 15S7 20 7 13c0-5 4-9 9-9z"/><circle cx="16" cy="13" r="3"/></svg>`,
  plate: `<svg viewBox="0 0 32 32"><rect class="icon-fill plate-body" x="3" y="9" width="26" height="14" rx="3"/><rect class="plate-band" x="5" y="11" width="4" height="10" rx="1"/><path d="M12 13h2M12 19h2M24 13h2M24 19h2"/><text class="plate-letter" x="19" y="18.8" text-anchor="middle">EU</text></svg>`,
  mountain: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M4 25 13 8l5 9 3-5 7 13z"/><path d="m13 8 3 6 2-3M8 25h20"/></svg>`,
  tunnel: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M7 25V15a9 9 0 0 1 18 0v10z"/><path d="M11 25V15a5 5 0 0 1 10 0v10M6 25h20"/></svg>`,
  "tunnel-sign": `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M6 8h20v13H6z"/><path d="M10 21v6m12-6v6M11 16h3m3 0h4M12 12h8"/></svg>`,
  bridge: `<svg viewBox="0 0 32 32"><path d="M5 23h22M8 23V12m16 11V12M8 12c5-5 11-5 16 0M12 23v-6m4 6v-8m4 8v-6"/></svg>`,
  landmark: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M8 14h16v12H8z"/><path d="M8 14V9l3 2 3-2 2 2 3-2 3 2 2-2v5M12 26v-6h8v6"/></svg>`,
  town: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M6 13h7v13H6zM16 8h10v18H16z"/><path d="M9 17h1M9 21h1M19 12h1M23 12h1M19 17h1M23 17h1M19 22h1M23 22h1"/></svg>`,
  wind: `<svg viewBox="0 0 32 32"><circle class="icon-fill" cx="16" cy="13" r="2"/><path d="M16 15v12M16 13 8 8M16 13l9-3M16 13l2 10"/></svg>`,
  solar: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M7 15h18l2 9H5z"/><path d="M11 15l-1 9M16 15v9M21 15l1 9M7 19h19M12 8h8M16 5v6"/></svg>`,
  tree: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M16 5c5 0 8 4 8 8 0 5-4 8-8 8s-8-3-8-8c0-4 3-8 8-8z"/><path d="M16 17v10M11 27h10M16 17l-4-4M16 17l5-5"/></svg>`,
  sign: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M7 8h18l3 4-3 4H7z"/><path d="M16 16v11M11 27h10M11 12h10"/></svg>`,
  roadworks: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M8 25h16L20 8h-8z"/><path d="M11 14h10M10 20h12M6 25h20"/></svg>`,
  camera: `<svg viewBox="0 0 32 32"><rect class="icon-fill" x="7" y="9" width="18" height="14" rx="3"/><circle cx="16" cy="16" r="4"/><path d="M11 9l2-3h6l2 3"/></svg>`,
  camper: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M5 12h16l5 5v6H5z"/><path d="M21 12v5h5M9 23a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm13 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM9 16h5"/></svg>`,
  vehicle: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M7 15h18l3 4v4H4v-4z"/><path d="m10 15 3-5h7l3 5M9 23a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm14 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/></svg>`,
  truck: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M4 12h15v11H4zM19 16h5l4 4v3h-9z"/><path d="M8 23a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm15 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM19 16v7"/></svg>`,
  motorcycle: `<svg viewBox="0 0 32 32"><path d="M8 20a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm16 0a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM8 24h6l5-8h4l3 8M15 16h-4M20 12h4"/></svg>`,
  "bike-car": `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M6 15h16l3 4v4H4v-4z"/><path d="M9 23a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm13 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM11 15l2-4h6l2 4M23 11h5m-3-3v6"/></svg>`,
  coach: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M5 10h22v13H5z"/><path d="M8 14h4m3 0h4m3 0h3M9 23a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm14 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/></svg>`,
  tram: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M8 7h16v17H8z"/><path d="M11 11h10M11 16h10M12 24l-3 4m11-4 3 4M10 5h12"/></svg>`,
  "car-train": `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M6 13h14l4 4v5H4v-5z"/><path d="M22 9h5v16M8 22a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm12 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM6 27h21"/></svg>`,
  shop: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M7 14h18v12H7z"/><path d="M6 14 9 7h14l3 7M11 26v-7h10v7M9 14c1 2 4 2 5 0 1 2 4 2 5 0 1 2 4 2 5 0"/></svg>`,
  bakery: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M7 14h18v12H7z"/><path d="M6 14c2-5 6-7 10-7s8 2 10 7M11 19h10M11 23h10"/></svg>`,
  playground: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M8 24h16l-3-8H11z"/><path d="M10 24V12m12 12V12M8 12h16M13 12l3-5 3 5"/></svg>`,
  picnic: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M8 14h16v4H8z"/><path d="M10 18l-4 8m16-8 4 8M16 18v8M7 26h18"/></svg>`,
  charger: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M9 6h11v20H9z"/><path d="M12 10h5M12 14h5M20 12h3v8c0 2 1 3 3 3h1M25 8v4M28 8v4"/></svg>`,
  roundabout: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M16 9a7 7 0 1 1-7 7"/><path d="M9 16H5l4-4 4 4H9m10-7 3-3m1 13 4 2m-11 4v4"/></svg>`,
  animal: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M8 13h12l5 5v6H8z"/><path d="M10 13l-3-4M18 13l3-4M10 24v4M21 24v4M25 18l3-2"/></svg>`,
  train: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M9 6h14v17H9z"/><path d="M12 10h8M12 15h8M12 23l-3 4M20 23l3 4M9 27h14"/></svg>`,
  language: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M6 7h14v11H6z"/><path d="M12 10v6M9 13h8M20 14h6v11H12v-7M19 25l3-7 3 7M20 23h4"/></svg>`,
  plane: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M5 18 27 6l-6 21-5-8z"/><path d="M16 19 27 6"/></svg>`,
  harbor: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M15 6h3v16h-3z"/><path d="M10 11h13M13 8h7M7 24c3 2 5 2 8 0 3 2 6 2 10 0M16 22l-5-5m5 5 6-6"/></svg>`,
  mailbox: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M7 13h16a5 5 0 0 1 5 5v6H7z"/><path d="M7 24V13a5 5 0 0 1 5-5h2M18 13V8h6M12 24v4"/></svg>`,
  "water-tower": `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M10 8h12l-2 9h-8z"/><path d="M8 8h16M11 17h10M12 17v10m8-10v10M9 27h14"/></svg>`,
  hay: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M8 12h16a6 6 0 0 1 0 12H8a6 6 0 0 1 0-12z"/><path d="M8 18h16M12 12v12M20 12v12"/></svg>`,
  rainbow: `<svg viewBox="0 0 32 32"><path class="icon-fill" d="M6 23a10 10 0 0 1 20 0h-4a6 6 0 0 0-12 0z"/><path d="M10 23a6 6 0 0 1 12 0M14 23a2 2 0 0 1 4 0"/></svg>`,
});

function iconColorClass(label) {
  const text = String(label || "").toLowerCase();
  if (/yellow|gul/.test(text)) return " icon-yellow";
  if (/blue|blå|bla/.test(text)) return " icon-blue";
  if (/red|röd|roda|röda/.test(text)) return " icon-red";
  if (/brown|brun/.test(text)) return " icon-brown";
  if (/olive|oliv/.test(text)) return " icon-olive";
  if (/rainbow|regnbå|regnba/.test(text)) return " icon-rainbow";
  return "";
}

function plateLetter(label) {
  const found = String(label || "").match(/License plate with\s+([A-Z]{1,3})/i);
  return found ? found[1].toUpperCase() : "EU";
}

function boardIcon(iconName, label = "") {
  let svg = BOARD_ICONS[iconName] || BOARD_ICONS.marker;
  if (iconName === "plate") {
    svg = svg.replace(">EU<", `>${escapeHtml(plateLetter(label))}<`);
  }
  const plateClass = iconName === "plate" ? " icon-plate" : "";
  return `<span class="cell-icon custom-board-icon${plateClass}${iconColorClass(label)}" aria-hidden="true">${svg}</span>`;
}

function normalizeBoardSize(value) {
  const size = Number(value);
  return APP_CONFIG.boardSizes.includes(size) ? size : APP_CONFIG.boardSize;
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

function renderGameMenuPanel(state) {
  const game = state.gameState?.game;
  if (!game) return "";
  const joinLink = buildJoinLink(game.join_code);
  return `
    <div class="game-menu-panel">
      <div class="game-menu-code">
        <span>${icon("ticket")} ${escapeHtml(t(state, "joinCodeLabel"))}</span>
        <strong>${escapeHtml(game.join_code)}</strong>
      </div>
      <div class="game-menu-share">
        <div class="game-menu-qr" aria-label="${escapeHtml(t(state, "joinCodeLabel"))}">
          ${renderQr(game.join_code)}
        </div>
        <div class="game-menu-actions">
          <button class="nav-link" type="button" data-action="copy-link" data-copy="${escapeHtml(joinLink)}">
            ${icon("copy")}
            <span>${escapeHtml(t(state, "copyLink"))}</span>
          </button>
          <button class="nav-link" type="button" data-action="share-link" data-copy="${escapeHtml(joinLink)}">
            ${icon("send")}
            <span>${escapeHtml(t(state, "share"))}</span>
          </button>
        </div>
      </div>
      ${renderMessage(state)}
      <button class="nav-link mobile-leave-button" type="button" data-action="leave-game">
        ${icon("log-out")}
        <span>${escapeHtml(t(state, "leave"))}</span>
      </button>
    </div>
  `;
}

function renderHeader(state) {
  const expanded = state.menuOpen ? "true" : "false";
  const languageLabel = state.language === "sv" ? t(state, "swedish") : t(state, "english");
  const activeGame = state.view === "game" && state.gameState && !state.loadingGame;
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
          ${
            activeGame
              ? ""
              : `
                ${navButton("go-start", t(state, "start"), "start", state.view, "home")}
                ${navButton("go-join", t(state, "join"), "join", state.view, "scan-line")}
                ${state.remembered ? navButton("continue-game", t(state, "board"), "game", state.view, "grid-3x3") : ""}
              `
          }
        </nav>
        <div class="header-actions">
          <button class="theme-button" type="button" data-action="toggle-theme" title="${escapeHtml(t(state, "changeTheme"))}">
            ${icon(themeIcon(state.theme))}
            <span>${escapeHtml(t(state, themeLabel(state.theme)))}</span>
          </button>
          <button class="icon-button menu-button" type="button" data-action="toggle-menu" aria-label="${escapeHtml(t(state, "menu"))}" aria-expanded="${expanded}" aria-controls="mobileMenu" title="${escapeHtml(t(state, "menu"))}">
            ${icon(state.menuOpen ? "x" : "menu")}
          </button>
        </div>
      </div>
      <div id="mobileMenu" class="mobile-drawer${state.menuOpen ? " is-open" : ""}">
        <div class="mobile-drawer-inner">
          ${
            activeGame
              ? renderGameMenuPanel(state)
              : `
                ${navButton("go-start", t(state, "start"), "start", state.view, "home")}
                ${navButton("go-join", t(state, "join"), "join", state.view, "scan-line")}
                ${state.remembered ? navButton("continue-game", t(state, "board"), "game", state.view, "grid-3x3") : ""}
              `
          }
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
  const selectedSize = normalizeBoardSize(state.boardSize);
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
          <fieldset class="board-size-field">
            <legend>${escapeHtml(t(state, "boardSize"))}</legend>
            <div class="size-options" role="radiogroup" aria-label="${escapeHtml(t(state, "boardSize"))}">
              ${APP_CONFIG.boardSizes
                .map((size) => `
                  <label class="size-option${size === selectedSize ? " is-selected" : ""}">
                    <input type="radio" name="boardSize" value="${size}" ${size === selectedSize ? "checked" : ""}>
                    <span>${size} x ${size}</span>
                  </label>
                `)
                .join("")}
            </div>
          </fieldset>
          <div class="form-actions">
            <button class="primary-button" type="submit" ${busy}>${state.busy ? renderSpinner() : icon("sparkles")} ${escapeHtml(t(state, "startGame"))}</button>
            <button class="secondary-button" type="button" data-action="go-join">${icon("scan-line")} ${escapeHtml(t(state, "joinByCode"))}</button>
            ${state.remembered ? `<button class="ghost-button" type="button" data-action="continue-game">${icon("rotate-ccw")} ${escapeHtml(t(state, "continueBoard"))}</button>` : ""}
          </div>
        </form>
        <div class="hero-metrics" aria-label="Game details">
          <div class="metric"><strong>${selectedSize} x ${selectedSize}</strong><span>${escapeHtml(t(state, "roadBoard"))}</span></div>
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
            .map((item) => `<span class="road-tile">${boardIcon(getBingoItemIcon(item), item)}<span>${escapeHtml(itemLabel(item, state.language))}</span></span>`)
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
        ${boardIcon(itemIcon, cell.label)}
        <span class="cell-label">${label}</span>
      </span>
    </button>
  `;
}

function renderPlayerProgress(player, state) {
  if (!player.progress) return "";
  const remaining = Number(player.progress.remaining);
  const label = remaining <= 0
    ? t(state, "readyForBingo")
    : `${remaining} ${t(state, "leftToBingo")}`;
  const aria = remaining <= 0
    ? t(state, "readyForBingo")
    : `${remaining} ${t(state, "leftToBingo")} ${t(state, "bingoProgress")}`;
  return `<small class="progress-pill" aria-label="${escapeHtml(aria)}">${escapeHtml(label)}</small>`;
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
              <span class="player-name">${escapeHtml(player.display_name)}</span>
              <span class="player-status">
                ${renderPlayerProgress(player, me)}
                ${tags.length ? `<small class="badge">${escapeHtml(tags.join(" "))}</small>` : ""}
              </span>
            </li>
          `;
        })
        .join("")}
    </ul>
  `;
}

function renderJoinedPlayers(state, players, me, winner) {
  if (!players || !players.length) return "";
  return `
    <section class="joined-players" aria-label="${escapeHtml(t(state, "passengers"))}">
      <h2>${icon("users")} ${escapeHtml(t(state, "passengers"))}</h2>
      ${renderPlayers(players, { ...me, language: state.language }, winner)}
    </section>
  `;
}

function renderWinnerPopup(state, game, winner) {
  if (!game || !winner) return "";
  const winnerKey = `${game.id}:${winner.id}`;
  if (state.dismissedWinnerKey === winnerKey) return "";
  const winnerName = winner.display_name || t(state, "bingoWinner");
  return `
    <div class="winner-overlay" role="dialog" aria-modal="true" aria-labelledby="winnerTitle">
      <div class="winner-box">
        <button class="icon-button winner-close" type="button" data-action="close-winner" aria-label="${escapeHtml(t(state, "close"))}" title="${escapeHtml(t(state, "close"))}">
          ${icon("x")}
        </button>
        <div class="winner-header">
          <span class="winner-badge">${icon("trophy")} ${escapeHtml(t(state, "bingoWinner"))}</span>
        </div>
        <p class="winner-kicker">${escapeHtml(t(state, "roundWonBy"))}</p>
        <h2 id="winnerTitle">${escapeHtml(winnerName)}</h2>
        <p class="mini-note">${escapeHtml(t(state, "winnerLead"))}</p>
        <button class="primary-button winner-leave-button" type="button" data-action="leave-game">
          ${icon("log-out")}
          <span>${escapeHtml(t(state, "leave"))}</span>
        </button>
      </div>
    </div>
  `;
}

function renderGame(state) {
  if (state.loadingGame) return renderLoadingGame(state);
  if (!state.gameState) return renderEmptyGame(state);

  const { game, players, me, cells, winner } = state.gameState;
  const complete = game.status === "completed";
  const boardSize = normalizeBoardSize(game.board_size);

  if (state.isFullscreen) {
    return `
      <section class="game-surface game-surface-fullscreen" aria-labelledby="gameTitle">
        ${winner ? renderWinnerPopup(state, game, winner) : ""}
        <button class="icon-button fullscreen-exit" type="button" data-action="toggle-fullscreen" aria-label="${escapeHtml(t(state, "exitFullscreen"))}" title="${escapeHtml(t(state, "exitFullscreen"))}">
          ${icon("x")}
        </button>
        <h1 id="gameTitle" class="sr-only">${escapeHtml(game.title)}</h1>
        <div class="fullscreen-stage">
          <div class="board-wrap">
            <div class="bingo-board" style="--board-size: ${boardSize}" aria-label="Bingo board">
              ${cells.map((cell) => renderCell({ ...cell, language: state.language }, complete)).join("")}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  return `
    <section class="game-surface board-only-surface" aria-labelledby="gameTitle">
      ${winner ? renderWinnerPopup(state, game, winner) : ""}
      <h1 id="gameTitle" class="sr-only">${escapeHtml(game.title)} ${escapeHtml(me.display_name)}</h1>
      <div class="game-grid-area board-only-area">
        <div class="board-wrap">
          <div class="bingo-board" style="--board-size: ${boardSize}" aria-label="Bingo board">
            ${cells.map((cell) => renderCell({ ...cell, language: state.language }, complete)).join("")}
          </div>
        </div>
      </div>
      ${renderJoinedPlayers(state, players, me, winner)}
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
    <div class="shell${state.view === "game" && state.gameState && !state.loadingGame ? " is-board-only" : ""}">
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
