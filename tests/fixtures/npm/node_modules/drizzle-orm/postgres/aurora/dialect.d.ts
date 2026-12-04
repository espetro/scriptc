import { entityKind } from "../../entity.js";
import { PgDialect } from "../../pg-core/dialect.js";
//#region src/postgres/aurora/dialect.d.ts
/** Postgres dialect of AWS Data API, which takes named `:pN` parameters */
declare class PostgresAuroraDialect extends PgDialect {
  static readonly [entityKind]: string;
  escapeParam(num: number): string;
}
//#endregion
export { PostgresAuroraDialect };