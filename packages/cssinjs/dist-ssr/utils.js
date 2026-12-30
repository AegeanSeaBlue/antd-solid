import hash from "@emotion/hash";
// src/utils.ts
function hashString(value) {
	return hash(value);
}
/** Format a numeric value to a CSS length, matching antd's `unit()` helper. */
function unit(value) {
	if (value === void 0 || value === null) return "";
	if (typeof value === "number") return `${value}px`;
	return value;
}
export { hashString, unit };

//# sourceMappingURL=utils.js.map