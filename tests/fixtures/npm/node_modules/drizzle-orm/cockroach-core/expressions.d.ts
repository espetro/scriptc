import { Placeholder, SQL, SQLWrapper } from "../sql/sql.js";
import { CockroachColumn } from "./columns/index.js";
export * from "../sql/expressions/index.js";
//#region src/cockroach-core/expressions.d.ts
declare function concat(column: CockroachColumn | SQL.Aliased, value: string | Placeholder | SQLWrapper): SQL;
type SubstringPosition = number | bigint | Placeholder | SQLWrapper;
type SubstringPattern = string | Placeholder | SQLWrapper;
/** `substring(string from start for count)` */
declare function substring(column: CockroachColumn | SQL.Aliased, options: {
  from: SubstringPosition;
  for?: SubstringPosition;
} | {
  from?: SubstringPosition;
  for: SubstringPosition;
}): SQL;
/** `substring(string from pattern)` - POSIX regular expression */
declare function substring(column: CockroachColumn | SQL.Aliased, options: {
  fromPattern: SubstringPattern;
}): SQL;
/** `substring(input, regex, escape_char)` - POSIX regular expression with `escape_char` in place of `\\` */
declare function substring(column: CockroachColumn | SQL.Aliased, options: {
  fromPattern: SubstringPattern;
  escape: SubstringPattern;
}): SQL;
//#endregion
export { SubstringPattern, SubstringPosition, concat, substring };