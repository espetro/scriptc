import { sql } from "../sql/sql.js";
export * from "../sql/expressions/index.js";
//#region src/mssql-core/expressions.ts
function concat(...values) {
	return sql`concat(${sql.join(values.map((value) => sql`${value}`), sql`, `)})`;
}
function substring(column, start, length) {
	return sql`substring(${column}, ${start}, ${length})`;
}
//#endregion
export { concat, substring };
