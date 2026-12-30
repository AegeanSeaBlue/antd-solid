import { createContext, createMemo, useContext } from "solid-js";
import { getDefaultCache, registerStyle } from "./cache.js";
import { serializeStyle } from "./serialize.js";
// src/context.tsx
var _m$ = Symbol();
var _d$ = {
	get() {
		return this[_m$].children;
	},
	enumerable: true,
	configurable: true
};
function _P$(_p, _p2) {
	this[_m$] = _p;
	this.value = _p2;
	Object.defineProperty(this, "children", _d$);
}
_P$.prototype = Object.prototype;
var StyleContext = createContext({ cache: getDefaultCache() });
function StyleProvider(props) {
	return StyleContext(new _P$(props, {
		get cache() {
			return props.cache ?? getDefaultCache();
		},
		get container() {
			return props.container;
		},
		get nonce() {
			return props.nonce;
		}
	}));
}
function useStyleContext() {
	const ctx = useContext(StyleContext);
	return () => ctx;
}
/**
* Register CSS-in-JS style reactively.
*
* The style computation and registration run inside `createMemo` so that:
* - it is reactive to token/theme/props changes on the client;
* - it executes synchronously during SSR render (no effects on the server),
*   making styles available to `extractStyle(cache)`.
*
* Returns an accessor for the generated hash class. Read it in JSX (e.g.
* `class={[hash(), 'ant-btn']}`) so the memo is computed during render.
*/
function useStyleRegister(info, styleFn) {
	const ctx = useContext(StyleContext);
	return createMemo(() => {
		const { key, hashId } = info();
		const style = styleFn();
		const css = serializeStyle(style, hashId);
		registerStyle({
			cache: ctx.cache,
			hashId,
			key,
			css,
			container: ctx.container,
			nonce: ctx.nonce
		});
		return hashId;
	});
}
export { StyleProvider, useStyleContext, useStyleRegister };

//# sourceMappingURL=context.js.map