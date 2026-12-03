import { SQL, SQLWrapper } from "../sql/sql.js";
import { SQLiteColumn } from "./columns/index.js";
export * from "../sql/expressions/index.js";
//#region src/sqlite-core/expressions.d.ts
declare function concat(column: SQLiteColumn | SQL.Aliased, value: string | SQLWrapper): SQL;
declare function substring(column: SQLiteColumn | SQL.Aliased, start: number | bigint | SQLWrapper, length?: number | bigint | SQLWrapper): SQL;
/**
 * The `rowid` of a row, as a `number`
 *
 * A row id above `Number.MAX_SAFE_INTEGER` does not fit a `number`: use `rowId.big()` for tables that have them
 */
declare function rowId(): SQL<number>;
declare namespace rowId {
  var big: () => SQL<bigint>;
}
//#endregion
export { concat, rowId, substring };