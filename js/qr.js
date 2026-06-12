import { buildJoinLink } from "./gameApi.js";

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fallbackPattern(text) {
  let seed = 0;
  for (const char of String(text)) {
    seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
  }
  const rects = [];
  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      const finder =
        (row < 3 && col < 3) ||
        (row < 3 && col > 5) ||
        (row > 5 && col < 3);
      const filled = finder || ((seed >> ((row + col) % 24)) & 1);
      if (filled) {
        rects.push(`<rect x="${col * 10 + 3}" y="${row * 10 + 3}" width="7" height="7" rx="1"/>`);
      }
    }
  }
  return rects.join("");
}

export function renderQr(joinCode) {
  const link = buildJoinLink(joinCode);
  if (window.qrcode) {
    try {
      const qr = window.qrcode(0, "M");
      qr.addData(link);
      qr.make();
      return qr.createSvgTag(4, 2);
    } catch {
      // Fall through to the deterministic visual fallback.
    }
  }

  return `
    <div class="qr-fallback">
      <svg viewBox="0 0 96 96" role="img" aria-label="Join code ${escapeHtml(joinCode)}">
        <rect width="96" height="96" fill="currentColor" opacity="0.07"/>
        <g fill="currentColor">${fallbackPattern(link)}</g>
      </svg>
      <strong>${escapeHtml(joinCode)}</strong>
    </div>
  `;
}
