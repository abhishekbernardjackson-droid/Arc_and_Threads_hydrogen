/**
 * Safely parses Shopify product metafields (custom.fabric, custom.care,
 * custom.fit, custom.highlights, custom.size_chart) without ever throwing
 * on missing or unexpected formats.
 */

/**
 * Extracts plain text from Shopify rich_text_field JSON if applicable.
 * @param {string | null | undefined} raw
 * @returns {string}
 */
function parseTextValue(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && parsed.type === 'root' && Array.isArray(parsed.children)) {
        return extractRichText(parsed).trim();
      }
    } catch {
      // fall through to plain string
    }
  }

  return trimmed;
}

function extractRichText(node) {
  if (!node) return '';
  if (typeof node.value === 'string') return node.value;
  if (Array.isArray(node.children)) {
    const joiner = node.type === 'root' ? '\n' : '';
    return node.children.map(extractRichText).join(joiner);
  }
  return '';
}

/**
 * Parses custom.highlights from JSON array, newline-separated text, or bullet list.
 * @param {string | null | undefined} raw
 * @returns {string[]}
 */
function parseHighlights(raw) {
  if (!raw || typeof raw !== 'string') return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[')) {
    try {
      const arr = JSON.parse(trimmed);
      if (Array.isArray(arr)) {
        return arr
          .map((item) => String(item ?? '').trim())
          .filter(Boolean)
          .slice(0, 6);
      }
    } catch {
      // fall through
    }
  }

  const text = parseTextValue(trimmed);
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 6);
}

/**
 * Parses custom.size_chart into { headers: string[], rows: string[][] } or null.
 * Supports:
 * 1) JSON object: { "headers": ["Size", "Chest"], "rows": [["S", "38"]] }
 * 2) JSON array of objects: [{ "Size": "S", "Chest": "38" }]
 * 3) Pipe- or comma-separated lines with header row
 * @param {string | null | undefined} raw
 * @returns {{headers: string[], rows: string[][]} | null}
 */
function parseSizeChart(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (
        parsed &&
        !Array.isArray(parsed) &&
        Array.isArray(parsed.headers) &&
        Array.isArray(parsed.rows)
      ) {
        return {
          headers: parsed.headers.map(String),
          rows: parsed.rows.map((r) => (Array.isArray(r) ? r.map(String) : [])),
        };
      }
      if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object') {
        const headers = Object.keys(parsed[0]);
        const rows = parsed.map((row) => headers.map((h) => String(row?.[h] ?? '')));
        return {headers, rows};
      }
    } catch {
      // fall through
    }
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;

  const delimiter = lines[0].includes('|') ? '|' : ',';
  const splitRow = (line) =>
    line
      .split(delimiter)
      .map((cell) => cell.trim())
      .filter((cell, idx, arr) => !(delimiter === '|' && (idx === 0 || idx === arr.length - 1) && cell === ''));

  const headers = splitRow(lines[0]);
  const rows = lines
    .slice(1)
    .filter((l) => !/^[-|:\s]+$/.test(l))
    .map(splitRow)
    .filter((r) => r.length > 0);

  if (headers.length === 0 || rows.length === 0) return null;
  return {headers, rows};
}

/**
 * @param {Array<{key?: string; value?: string} | null> | null | undefined} metafields
 * @returns {{
 *   fabric: string;
 *   care: string;
 *   fit: string;
 *   highlights: string[];
 *   sizeChart: {headers: string[], rows: string[][]} | null;
 * }}
 */
export function parseProductMetafields(metafields) {
  const map = new Map();
  for (const field of metafields || []) {
    if (field && field.key && field.value) {
      map.set(field.key, field.value);
    }
  }

  return {
    fabric: parseTextValue(map.get('fabric')),
    care: parseTextValue(map.get('care')),
    fit: parseTextValue(map.get('fit')),
    highlights: parseHighlights(map.get('highlights')),
    sizeChart: parseSizeChart(map.get('size_chart')),
  };
}
