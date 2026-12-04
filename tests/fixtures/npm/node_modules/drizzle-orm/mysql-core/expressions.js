import { sql } from "../sql/sql.js";
export * from "../sql/expressions/index.js";
//#region src/mysql-core/expressions.ts
function concat(...values) {
	return sql`concat(${sql.join(values.map((value) => sql`${value}`), sql`, `)})`;
}
function substring(column, { from, for: _for }) {
	return _for === void 0 ? sql`substring(${column} from ${from})` : sql`substring(${column} from ${from} for ${_for})`;
}
//#endregion
export { concat, substring };
