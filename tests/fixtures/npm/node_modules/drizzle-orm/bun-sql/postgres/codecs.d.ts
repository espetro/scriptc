import { entityKind } from "../../entity.js";
import { SQL } from "bun";
//#region src/bun-sql/postgres/codecs.d.ts
/** `sql.json(value)` for bun < v1.4.4 */
declare class BunSqlJsonParam {
  readonly value: unknown;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  constructor(value: unknown);
  toJSON(key: string): unknown;
}
/** JSON param marker exists only on client and isn't importable outside of it */
declare const bunSqlPgCodecs: (client: SQL) => import("../../pg-core/codecs.js").PgCodecs;
//#endregion
export { BunSqlJsonParam, bunSqlPgCodecs };