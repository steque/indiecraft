/**
 * Resolve BASE_PATH for build scripts.
 *
 * Git Bash (MSYS) rewrites environment values that start with "/" into Windows
 * paths under the Git installation, e.g. BASE_PATH=/repo/ becomes
 * "C:/Program Files/Git/repo/". When the value points inside the MSYS root
 * reported by EXEPATH, map it back to the intended POSIX base path.
 */
export function baseFromEnv(value = process.env.BASE_PATH, fallback = '/indiecraft/') {
  let raw = String(value ?? '').trim();
  if (!raw) raw = fallback;

  if (/^[A-Za-z]:[\\/]/.test(raw) && process.env.EXEPATH) {
    const exe = process.env.EXEPATH.replace(/\\/g, '/').replace(/\/+$/, '');
    const parent = exe.replace(/\/[^/]+$/, '');
    const roots = [parent, parent.replace(/\/usr$/, '')];
    const norm = raw.replace(/\\/g, '/').replace(/\/+$/, '');
    for (const root of roots) {
      const r = root.replace(/\/+$/, '');
      if (!r) continue;
      const lowNorm = norm.toLowerCase();
      const lowRoot = r.toLowerCase();
      if (lowNorm === lowRoot) {
        raw = '/';
        break;
      }
      if (lowNorm.startsWith(`${lowRoot}/`)) {
        raw = `/${norm.slice(r.length + 1)}`;
        break;
      }
    }
  }

  const trimmed = raw.replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}
