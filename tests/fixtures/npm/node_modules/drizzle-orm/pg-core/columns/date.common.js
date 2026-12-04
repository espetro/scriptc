import { PgColumnBuilder } from "./common.js";
import { entityKind } from "../../entity.js";
import { sql } from "../../sql/sql.js";
//#region src/pg-core/columns/date.common.ts
var PgDateColumnBuilder = class extends PgColumnBuilder {
	static [entityKind] = "PgDateColumnBaseBuilder";
	/**
	* Adds a `default now()` clause to the column definition.
	* Available for date/time column types.
	*/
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
export { PgDateColumnBuilder, dateToTimestampText };
