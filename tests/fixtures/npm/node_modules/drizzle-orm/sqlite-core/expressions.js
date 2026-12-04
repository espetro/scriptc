import { sql } from "../sql/sql.js";
export * from "../sql/expressions/index.js";
//#region src/sqlite-core/expressions.ts
function concat(column, value) {
	return sql`${column} || ${value}`;
}
function substring(column, start, length) {
	return length === void 0 ? sql`substr(${column}, ${start})` : sql`substr(${column}, ${start}, ${length})`;
}
/**
* The `rowid` of a row, as a `number`
*
* A row id above `Number.MAX_SAFE_INTEGER` does not fit a `number`: use `rowId.big()` for tables that have them
*/
function rowId() {
	return sql`rowid`.mapWith(Number);
}
/**
* The `rowid` of a row, as a `bigint`
*
* Exact for every row id on the drivers that read integers as `bigint` (`better-sqlite3`, `bun:sqlite`, Turso
* Database). The other drivers give the row id as a `number`, so there it is exact only up to
* `Number.MAX_SAFE_INTEGER`
*/
rowId.big = () => sql`rowid`.mapWith(BigInt);
//#endregion
export { concat, rowId, substring };
