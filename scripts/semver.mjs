// A tiny semver range check: exact, x-ranges, ~, ^, >=, >, <=, <, "||" and space-separated "and". No dependencies.
// Prerelease tags are ignored: 1.3.0-beta counts as 1.3.0.

export function parseVersion(text) {
  const m = /^\s*v?(\d+)(?:\.(\d+|x|\*))?(?:\.(\d+|x|\*))?/i.exec(String(text));
  if (!m) return null;
  const part = (s) => (s === undefined || /^[x*]$/i.test(s) ? null : Number(s));
  return [Number(m[1]), part(m[2]), part(m[3])];
}

function cmp(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  return 0;
}

const fill = (p) => [p[0], p[1] ?? 0, p[2] ?? 0];

function comparatorOk(version, token) {
  if (/^[x*]$/i.test(token)) return true;
  const m = /^(\^|~|>=|<=|>|<|=)?\s*(.+)$/.exec(token);
  if (!m) return false;
  const op = m[1] ?? '';
  const p = parseVersion(m[2]);
  if (!p) return false;
  const low = fill(p);
  if (op === '' || op === '=') {
    // exact, or an x-range: 1.3.x, 1.x, 1.3, *
    for (let i = 0; i < 3; i++) if (p[i] !== null && p[i] !== version[i]) return false;
    return true;
  }
  if (op === '>=') return cmp(version, low) >= 0;
  if (op === '>') return cmp(version, low) > 0;
  if (op === '<') return cmp(version, low) < 0;
  if (op === '<=') return cmp(version, low) <= 0;
  if (op === '~') {
    // patch changes only; with no minor given, minor changes too
    const high = p[1] === null ? [p[0] + 1, 0, 0] : [p[0], p[1] + 1, 0];
    return cmp(version, low) >= 0 && cmp(version, high) < 0;
  }
  // ^: nothing left of the first non-zero part changes
  let high;
  if (p[0] > 0 || p[1] === null) high = [p[0] + 1, 0, 0];
  else if (p[1] > 0 || p[2] === null) high = [0, p[1] + 1, 0];
  else high = [0, 0, p[2] + 1];
  return cmp(version, low) >= 0 && cmp(version, high) < 0;
}

export function satisfies(versionText, range) {
  const v = parseVersion(versionText);
  if (!v) return false;
  const version = fill(v);
  return String(range)
    .split('||')
    .some((set) => {
      const tokens = set.trim().replace(/(\^|~|>=|<=|>|<|=)\s+/g, '$1').split(/\s+/).filter(Boolean);
      if (tokens.length === 0) return true;
      return tokens.every((t) => comparatorOk(version, t));
    });
}
