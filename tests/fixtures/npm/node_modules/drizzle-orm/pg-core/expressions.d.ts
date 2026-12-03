import { Placeholder, SQL, SQLWrapper } from "../sql/sql.js";
import { PgColumn } from "./columns/index.js";
export * from "../sql/expressions/index.js";
//#region src/pg-core/expressions.d.ts
declare function concat(column: PgColumn | SQL.Aliased, value: string | Placeholder | SQLWrapper): SQL;
type SubstringPosition = number | Placeholder | SQLWrapper;
type SubstringPattern = string | Placeholder | SQLWrapper;
/** `substring(string from start for count)` */
declare function substring(column: PgColumn | SQL.Aliased, options: {
  from: SubstringPosition;
  for?: SubstringPosition;
} | {
  from?: SubstringPosition;
  for: SubstringPosition;
}): SQL;
/** `substring(string from pattern)` - POSIX regular expression */
declare function substring(column: PgColumn | SQL.Aliased, options: {
  fromPattern: SubstringPattern;
}): SQL;
/** `substring(string similar pattern escape escape)` - SQL regular expression */
declare function substring(column: PgColumn | SQL.Aliased, options: {
  similar: SubstringPattern;
  escape: SubstringPattern;
}): SQL;
//#endregion
export { SubstringPattern, SubstringPosition, concat, substring };