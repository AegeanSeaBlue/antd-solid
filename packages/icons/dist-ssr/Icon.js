import { escape, ssr, ssrAttribute, ssrClassName, ssrGroup, ssrHydrationKey, ssrStyle } from "@solidjs/web";
// src/Icon.tsx
var _tmpl$ = [
	"<span",
	"",
	"",
	"",
	"",
	"><svg viewBox=\"0 0 1024 1024\" width=\"1em\" height=\"1em\"",
	"",
	"",
	" style=\"",
	"\">",
	"</svg></span>"
];
function attrsToString(attrs) {
	return Object.entries(attrs).map(([key, value]) => `${key}="${String(value).replace(/"/g, "&quot;")}"`).join(" ");
}
function nodeToString(node) {
	const attrs = node.attrs ? attrsToString(node.attrs) : "";
	const open = attrs ? `<${node.tag} ${attrs}` : `<${node.tag}`;
	if (!node.children || node.children.length === 0) return `${open}/>`;
	return `${open}>${node.children.map(nodeToString).join("")}</${node.tag}>`;
}
function renderDefinition(definition) {
	const node = typeof definition.icon === "function" ? definition.icon("#1677ff", "#e6f4ff") : definition.icon;
	return node.children ? node.children.map(nodeToString).join("") : "";
}
/**
* Create a Solid 2 icon component from an `@ant-design/icons-svg` definition.
* Spin uses SVG SMIL animation so icons have no CSS side effects and work in SSR.
*/
function createIcon(definition) {
	const body = renderDefinition(definition);
	return function Icon(props) {
		var _v$ = ssrHydrationKey(), _g$ = ssrGroup(() => {
			return [
				((_v$2) => _v$2 == null ? "" : ssrAttribute("class", ssrClassName(_v$2)))([
					"anticon",
					`anticon-${definition.name}`,
					props.class
				]),
				((_v$4) => _v$4 == null ? "" : ssrAttribute("style", ssrStyle(_v$4)))(typeof props.style === "string" ? `display:inline-flex;align-items:center;justify-content:center;line-height:0;${props.style}` : {
					display: "inline-flex",
					"align-items": "center",
					"justify-content": "center",
					"line-height": 0,
					...props.style ?? {}
				}),
				ssrAttribute("aria-label", escape(props["aria-label"], true)),
				ssrAttribute("title", escape(props.title, true)),
				ssrAttribute("fill", escape(props.color ?? "currentColor", true)),
				ssrAttribute("aria-hidden", props.title ? escape(void 0, true) : "true"),
				ssrAttribute("role", props.title ? "img" : escape(void 0, true)),
				ssrStyle({
					display: "inline-block",
					...props.rotate ? { transform: `rotate(${props.rotate}deg)` } : {}
				})
			];
		}, 8), _v$12 = () => {
			return props.spin ? `${body}<animateTransform attributeName="transform" type="rotate" from="0 512 512" to="360 512 512" dur="1s" repeatCount="indefinite"/>` : body;
		};
		return ssr(_tmpl$, _v$, _g$, _g$, _g$, _g$, _g$, _g$, _g$, _g$, _v$12);
	};
}
export { createIcon };

//# sourceMappingURL=Icon.js.map