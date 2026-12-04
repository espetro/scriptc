import { CockroachColumnBuilder } from "./common.js";
import { entityKind } from "../../entity.js";
import { sql } from "../../sql/sql.js";
//#region src/cockroach-core/columns/date.common.ts
var CockroachDateColumnBaseBuilder = class extends CockroachColumnBuilder {
	static [entityKind] = "CockroachDateColumnBaseBuilder";
	defaultNow() {
		return this.default(sql`now()`);
	}
};
const dateToTimestampText = (value) => {
	const iso = value.toISOString();
	const first = iso.charCodeAt(0);
	if (first === 43) return iso.replace(/^\+0*/, "");
	if (first === 45 || iso.startsWith("0000")) return `${String(1 - value.getUTCFullYear()).padStart(4, "0")}${iso.slice(iso.indexOf("-", 1))} BC`;
	return iso;
};
//#endregion
export { CockroachDateColumnBaseBuilder, dateToTimestampText };
