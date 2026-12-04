import { DrizzleError } from "./errors.js";
//#region src/temporal-text.ts
const temporalTextRe = /^(\d{4,})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d):(\d\d)(?:\.(\d+))?)?(?:([+-])(\d\d)(?::(\d\d))?(?::(\d\d))?)?( BC)?$/;
const parseTemporalText = (v) => {
	const m = temporalTextRe.exec(v);
	if (m === null) {
		if (v === "infinity" || v === "-infinity") return /* @__PURE__ */ new Date(NaN);
		throw new DrizzleError({ message: `Unable to decode date/time value "${v}": only ISO output is supported, set the session's \`DateStyle\` to \`ISO\`` });
	}
	const year = m[12] === void 0 ? +m[1] : 1 - +m[1];
	const fraction = m[7];
	const ms = fraction === void 0 ? 0 : +(fraction.length >= 3 ? fraction.slice(0, 3) : fraction.padEnd(3, "0"));
	const timeless = m[4] === void 0;
	const sign = m[8] === "-" ? -1 : 1;
	const offsetH = m[8] === void 0 ? 0 : sign * +m[9];
	const offsetM = m[10] === void 0 ? 0 : sign * +m[10];
	const offsetS = m[11] === void 0 ? 0 : sign * +m[11];
	const shift = year >= 0 && year <= 99 ? 400 : 0;
	const time = Date.UTC(year + shift, +m[2] - 1, +m[3], (timeless ? 0 : +m[4]) - offsetH, (timeless ? 0 : +m[5]) - offsetM, (timeless ? 0 : +m[6]) - offsetS, ms);
	return new Date(shift === 0 ? time : time - 146097 * 864e5);
};
const isEngineParsable = (v) => {
	const first = v.charCodeAt(0);
	if (first < 49 || first > 57 || v.charCodeAt(4) !== 45) return false;
	if (v.charCodeAt(v.length - 1) === 67) return false;
	const offsetSign = v.charCodeAt(v.length - 9);
	return offsetSign !== 43 && offsetSign !== 45;
};
const textToDate = (v) => isEngineParsable(v) ? new Date(v) : parseTemporalText(v);
const textToDateWithTz = (v) => isEngineParsable(v) ? /* @__PURE__ */ new Date(v + "+0000") : parseTemporalText(v);
//#endregion
export { textToDate, textToDateWithTz };
