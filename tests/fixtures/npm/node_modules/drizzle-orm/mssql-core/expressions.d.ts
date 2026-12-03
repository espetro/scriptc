import { MsSqlColumn } from "./columns/common.js";
import "./columns/index.js";
import { Placeholder, SQL, SQLWrapper } from "../sql/sql.js";
export * from "../sql/expressions/index.js";
//#region src/mssql-core/expressions.d.ts
type ConcatValue = string | number | bigint | Placeholder | SQLWrapper;
declare function concat(...values: [ConcatValue, ConcatValue, ...ConcatValue[]]): SQL;
declare function substring(column: MsSqlColumn | SQL.Aliased, start: number | Placeholder | SQLWrapper, length: number | Placeholder | SQLWrapper): SQL;
//#endregion
export { ConcatValue, concat, substring };