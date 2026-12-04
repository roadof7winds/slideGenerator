const TYPE_TAGS = { 'обложка': 'cover', 'тезис': 'thesis', 'финал': 'finale' };
const TAG_RE = /^#(обложка|тезис|финал)(?=\s|$)\s*(.*)$/i;
const ACCENT_RE = /\*([^*\n]+)\*/g;

// Слайды разделяются пустой строкой
export function splitBlocks(text) {
  return text
    .replace(/\r\n?/g, '\n')
    .split(/\n[ \t]*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
}

export const joinBlocks = (blocks) => blocks.join('\n\n');

export function parseLine(line) {
  const segments = [];
  let last = 0;
  for (const match of line.matchAll(ACCENT_RE)) {
    if (match.index > last) segments.push({ text: line.slice(last, match.index), accent: false });
    segments.push({ text: match[1], accent: true });
    last = match.index + match[0].length;
  }
  if (last < line.length) segments.push({ text: line.slice(last), accent: false });
  return segments;
}

export const isAccentLine = (segments) => segments.length === 1 && segments[0].accent;

export function parseBlock(raw) {
  let lines = raw.split('\n').map((l) => l.trim());
  let type = 'thesis';

  const tag = lines[0].match(TAG_RE);
  if (tag) {
    type = TYPE_TAGS[tag[1].toLowerCase()];
    lines[0] = tag[2];
  }

  lines = lines.filter(Boolean);
  return { type, lines: lines.map(parseLine) };
}
