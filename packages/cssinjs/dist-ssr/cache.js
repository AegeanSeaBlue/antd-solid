import { isServer } from "@solidjs/web";
// src/cache.ts
var cacheSeed = 0;
/** Escape an attribute value in a selector; falls back when CSS.escape is unavailable (SSR/jsdom). */
function escapeCss(value) {
	if (typeof CSS !== "undefined" && typeof CSS.escape === "function") return CSS.escape(value);
	return value.replace(/["\\]/g, "\\$&");
}
function createCache() {
	return {
		id: ++cacheSeed,
		styles: /* @__PURE__ */ new Map(),
		elements: /* @__PURE__ */ new Map()
	};
}
var defaultCache = createCache();
function getDefaultCache() {
	return defaultCache;
}
function resolveContainer(container) {
	if (!container) {
		if (typeof document === "undefined") return void 0;
		return document.head;
	}
	return typeof container === "function" ? container() : container;
}
function registerStyle(options) {
	const { cache, hashId, key, css, container, nonce } = options;
	const styleKey = `${key}:${hashId}`;
	if (cache.styles.has(styleKey)) return;
	cache.styles.set(styleKey, css);
	if (isServer || typeof document === "undefined") return;
	const existing = cache.elements.get(styleKey);
	if (existing && existing.isConnected) return;
	const existingInDom = document.querySelector(`style[data-css-hash="${escapeCss(styleKey)}"]`);
	if (existingInDom) {
		cache.elements.set(styleKey, existingInDom);
		return;
	}
	const styleEl = document.createElement("style");
	styleEl.setAttribute("data-css-hash", styleKey);
	styleEl.setAttribute("data-token-hash", hashId);
	styleEl.setAttribute("data-rc-order", "prepend");
	if (nonce) styleEl.nonce = nonce;
	styleEl.textContent = css;
	const target = resolveContainer(container) ?? document.head;
	target.insertBefore(styleEl, target.firstChild);
	cache.elements.set(styleKey, styleEl);
}
/**
* Extract all registered styles as `<style>` tags (or plain CSS text).
* Call this once per request after rendering when using a per-request cache.
*/
function extractStyle(cache, plain = false) {
	const chunks = [];
	for (const [styleKey, css] of cache.styles) {
		if (!css) continue;
		if (plain) chunks.push(css);
		else chunks.push(`<style data-rc-order="prepend" data-css-hash="${styleKey}" data-token-hash="${styleKey.split(":").pop()}">${css}</style>`);
	}
	return chunks.join(plain ? "\n" : "");
}
export { createCache, extractStyle, getDefaultCache, registerStyle };

//# sourceMappingURL=cache.js.map