// Fully static, client-rendered app: every route is prerendered as a shell that
// hydrates in the browser, so it can be cached by the service worker and served
// from Cloudflare Pages without a server.
export const prerender = true;
export const ssr = false;
