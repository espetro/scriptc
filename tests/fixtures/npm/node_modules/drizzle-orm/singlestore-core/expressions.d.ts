import { SingleStoreColumn } from "./columns/common.js";
import "./columns/index.js";
import { Placeholder, SQL, SQLWrapper } from "../sql/sql.js";
export * from "../sql/expressions/index.js";
//#region src/singlestore-core/expressions.d.ts
type ConcatValue = string | number | bigint | Placeholder | SQLWrapper;
declare function concat(...values: [ConcatValue, ConcatValue, ...ConcatValue[]]): SQL;
declare function substring(column: SingleStoreColumn | SQL.Aliased, { from, for: _for }: {
  from: number | bigint | Placeholder | SQLWrapper;
  for?: number | bigint | Placeholder | SQLWrapper;
}): SQL;
declare function dotProduct(column: SingleStoreColumn | SQL.Aliased, value: Array<number>): SQL;
declare function euclideanDistance(column: SingleStoreColumn | SQL.Aliased, value: Array<number>): SQL;
//#endregion
export { ConcatValue, concat, dotProduct, euclideanDistance, substring };