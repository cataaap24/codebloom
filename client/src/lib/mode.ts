/**
 * "local" = static build (GitHub Pages): no server, data lives in this
 * browser's localStorage. "server" = Express + MySQL with real accounts.
 */
export const IS_LOCAL = import.meta.env.VITE_LOCAL === "1";
