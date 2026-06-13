import { APP_CONFIG } from "./config.js";

export const BINGO_ITEMS = Object.freeze([
  "Ferry sign",
  "Border marker",
  "Mountain tunnel",
  "Castle on a hill",
  "Red roof village",
  "Wind turbines",
  "Vineyard rows",
  "Road toll booth",
  "Camping van",
  "Blue motorway sign",
  "Service station bakery",
  "Electric car charger",
  "Bridge over a river",
  "Roundabout sculpture",
  "Cows near the road",
  "Train crossing",
  "Truck from another country",
  "Historic town sign",
  "Language changes on signs",
  "Snow poles",
  "Rest stop playground",
  "Motorcycle group",
  "Tunnel countdown signs",
  "Roadworks convoy",
  "Solar panel field",
  "Airport direction sign",
  "Harbor cranes",
  "Long-distance coach",
  "Yellow mailbox",
  "Alpine chalet",
  "Olive trees",
  "City tram",
  "Speed camera sign",
  "Wildlife warning sign",
  "Water tower",
  "Car with bikes",
  "Panorama viewpoint",
  "Bus lane sign",
  "Stone church tower",
  "License plate with D",
  "License plate with F",
  "License plate with NL",
  "License plate with PL",
  "License plate with I",
  "License plate with E",
  "License plate with DK",
  "License plate with CZ",
  "License plate with A",
  "License plate with CH",
  "License plate with B",
  "Hotel sign",
  "Tunnel radio notice",
  "Roadside fruit stand",
  "Large round hay bales",
  "Ferry queue",
  "Tourist brown sign",
  "City skyline",
  "Border shop",
  "Roadside chapel",
  "Viaduct",
  "Car train sign",
  "Rainbow road spray",
  "Overhead gantry",
  "Rest area picnic tables",
  "Different alphabet on sign",
]);

const ITEM_TRANSLATIONS = Object.freeze({
  sv: {
    "Ferry sign": "Färjeskylt",
    "Border marker": "Gränsmarkering",
    "Mountain tunnel": "Bergtunnel",
    "Castle on a hill": "Slott på en kulle",
    "Red roof village": "By med röda tak",
    "Wind turbines": "Vindkraftverk",
    "Vineyard rows": "Vinrader",
    "Road toll booth": "Tullstation",
    "Camping van": "Campingbil",
    "Blue motorway sign": "Blå motorvägsskylt",
    "Service station bakery": "Bageri vid rastplats",
    "Electric car charger": "Elbilsladdare",
    "Bridge over a river": "Bro över en flod",
    "Roundabout sculpture": "Rondellskulptur",
    "Cows near the road": "Kor vid vägen",
    "Train crossing": "Tågrövergång",
    "Truck from another country": "Lastbil från annat land",
    "Historic town sign": "Skylt mot historisk stad",
    "Language changes on signs": "Språkbyte på skyltar",
    "Snow poles": "Snöpinnar",
    "Rest stop playground": "Lekplats vid rastplats",
    "Motorcycle group": "Motorcykelgäng",
    "Tunnel countdown signs": "Nedräkningsskyltar till tunnel",
    "Roadworks convoy": "Vägverkskonvoj",
    "Solar panel field": "Solpanelsfält",
    "Airport direction sign": "Flygplatsskylt",
    "Harbor cranes": "Hamkranar",
    "Long-distance coach": "Långfärdsbuss",
    "Yellow mailbox": "Gul brevlåda",
    "Alpine chalet": "Alpstuga",
    "Olive trees": "Olivträd",
    "City tram": "Stadsspårvagn",
    "Speed camera sign": "Skylt för fartkamera",
    "Wildlife warning sign": "Varningsskylt för djur",
    "Water tower": "Vattentorn",
    "Car with bikes": "Bil med cyklar",
    "Panorama viewpoint": "Panoramautsikt",
    "Bus lane sign": "Bussfältskylt",
    "Stone church tower": "Stentorn på kyrka",
    "License plate with D": "Registreringsskylt med D",
    "License plate with F": "Registreringsskylt med F",
    "License plate with NL": "Registreringsskylt med NL",
    "License plate with PL": "Registreringsskylt med PL",
    "License plate with I": "Registreringsskylt med I",
    "License plate with E": "Registreringsskylt med E",
    "License plate with DK": "Registreringsskylt med DK",
    "License plate with CZ": "Registreringsskylt med CZ",
    "License plate with A": "Registreringsskylt med A",
    "License plate with CH": "Registreringsskylt med CH",
    "License plate with B": "Registreringsskylt med B",
    "Hotel sign": "Hotelskylt",
    "Tunnel radio notice": "Radioskylt vid tunnel",
    "Roadside fruit stand": "Fruktstånd vid vägen",
    "Large round hay bales": "Stora runda höbalar",
    "Ferry queue": "Färjekö",
    "Tourist brown sign": "Brun turistvägsskylt",
    "City skyline": "Stadssiluett",
    "Border shop": "Gränsbutik",
    "Roadside chapel": "Vägkapell",
    "Viaduct": "Viadukt",
    "Car train sign": "Biltågsskylt",
    "Rainbow road spray": "Regnbågsspray från vägen",
    "Overhead gantry": "Portalskylt över vägen",
    "Rest area picnic tables": "Picknickbord vid rastplats",
    "Different alphabet on sign": "Annat alfabet på skylt",
  },
});

const ITEM_ICON_RULES = Object.freeze([
  { match: /ferry/i, icon: "ferry" },
  { match: /license plate/i, icon: "plate" },
  { match: /border/i, icon: "marker" },
  { match: /mountain|alpine|snow|panorama/i, icon: "mountain" },
  { match: /tunnel countdown|tunnel radio/i, icon: "tunnel-sign" },
  { match: /mountain tunnel/i, icon: "tunnel" },
  { match: /bridge|viaduct|gantry/i, icon: "bridge" },
  { match: /water tower/i, icon: "water-tower" },
  { match: /castle|church|chapel|historic|tower/i, icon: "landmark" },
  { match: /village|skyline|city/i, icon: "town" },
  { match: /wind turbines/i, icon: "wind" },
  { match: /solar/i, icon: "solar" },
  { match: /vineyard|olive|fruit/i, icon: "tree" },
  { match: /roadworks/i, icon: "roadworks" },
  { match: /speed camera/i, icon: "camera" },
  { match: /toll|motorway|bus lane|roadside|tourist brown sign/i, icon: "sign" },
  { match: /camping van/i, icon: "camper" },
  { match: /truck/i, icon: "truck" },
  { match: /motorcycle/i, icon: "motorcycle" },
  { match: /car with bikes/i, icon: "bike-car" },
  { match: /coach/i, icon: "coach" },
  { match: /tram/i, icon: "tram" },
  { match: /car train/i, icon: "car-train" },
  { match: /playground/i, icon: "playground" },
  { match: /picnic tables/i, icon: "picnic" },
  { match: /bakery/i, icon: "bakery" },
  { match: /hotel|shop/i, icon: "shop" },
  { match: /electric car charger/i, icon: "charger" },
  { match: /roundabout sculpture/i, icon: "roundabout" },
  { match: /cows|wildlife/i, icon: "animal" },
  { match: /train/i, icon: "train" },
  { match: /language|alphabet/i, icon: "language" },
  { match: /airport/i, icon: "plane" },
  { match: /harbor/i, icon: "harbor" },
  { match: /mailbox/i, icon: "mailbox" },
  { match: /hay bales/i, icon: "hay" },
  { match: /rainbow/i, icon: "rainbow" },
]);

function hashString(seed) {
  let value = 2166136261;
  const text = String(seed || "bilbingo");
  for (let index = 0; index < text.length; index += 1) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

function randomFromSeed(seed) {
  let value = hashString(seed);
  return () => {
    value += 0x6d2b79f5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildBoardItems(seed, boardSize = APP_CONFIG.boardSize) {
  const random = randomFromSeed(seed);
  const items = [...BINGO_ITEMS];
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }
  const size = APP_CONFIG.boardSizes.includes(Number(boardSize)) ? Number(boardSize) : APP_CONFIG.boardSize;
  return items.slice(0, size * size);
}

export function getBingoItemIcon(label) {
  const text = String(label || "");
  const found = ITEM_ICON_RULES.find((rule) => rule.match.test(text));
  return found ? found.icon : "marker";
}

export function translateBingoItem(label, language = "en") {
  const text = String(label || "");
  if (language === "sv") {
    return ITEM_TRANSLATIONS.sv[text] || text;
  }
  return text;
}

export function winningLines(boardSize = APP_CONFIG.boardSize) {
  const lines = [];
  const size = APP_CONFIG.boardSizes.includes(Number(boardSize)) ? Number(boardSize) : APP_CONFIG.boardSize;
  for (let row = 0; row < size; row += 1) {
    lines.push(Array.from({ length: size }, (_, col) => row * size + col));
  }
  for (let col = 0; col < size; col += 1) {
    lines.push(Array.from({ length: size }, (_, row) => row * size + col));
  }
  lines.push([0, 6, 12, 18, 24]);
  lines.push([4, 8, 12, 16, 20]);
  return lines;
}
