import { IS_LOCAL } from "./mode";

/** Full-page navigation that works with both browser and hash routing. */
export function hardNavigate(path: string) {
  if (IS_LOCAL) window.location.hash = path;
  else window.location.href = path;
}

/** Current app path, regardless of routing mode. */
export function currentPath() {
  return IS_LOCAL ? window.location.hash.replace(/^#/, "").split("?")[0] || "/" : window.location.pathname;
}
