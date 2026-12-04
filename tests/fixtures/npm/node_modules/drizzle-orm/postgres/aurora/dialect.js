import { entityKind } from "../../entity.js";
import { PgDialect } from "../../pg-core/dialect.js";
//#region src/postgres/aurora/dialect.ts
/** Postgres dialect of AWS Data API, which takes named `:pN` parameters */
var PostgresAuroraDialect = class extends PgDialect {
	static [entityKind] = "PostgresAuroraDialect";
	escapeParam(num) {
		return `:p${num + 1}`;
	}
};
//#endregion
export { PostgresAuroraDialect };
