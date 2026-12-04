import { BunSQLQueryResultHKT } from "./session.js";
import { entityKind } from "../../entity.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
import { PgAsyncDatabase } from "../../pg-core/async/db.js";
import { SQL } from "bun";
import { DrizzlePgConfig } from "../../pg-core/utils.js";
//#region src/bun-sql/postgres/driver.d.ts
declare class BunSQLDatabase<TRelations extends AnyRelations = EmptyRelations> extends PgAsyncDatabase<BunSQLQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
}
/**
 * Driver quirks:
 * - `timestamp` in `string` mode loses microseconds
 * - Dates of sessions with a non-ISO `DateStyle` are read as `null`s
 *
 * Unsupported column types (throw on non-null values):
 * - `timestamptz` in `string` mode (offset dropped)
 */
declare function drizzle<TRelations extends AnyRelations = EmptyRelations, TClient extends SQL = SQL>(...params: [string] | [string, DrizzlePgConfig<TRelations>] | [(DrizzlePgConfig<TRelations> & ({
  connection: string | ({
    url?: string;
  } & SQL.Options);
} | {
  client: TClient;
}))]): BunSQLDatabase<TRelations> & {
  $client: TClient;
};
declare namespace drizzle {
  function mock<TRelations extends AnyRelations = EmptyRelations>(config?: DrizzlePgConfig<TRelations>): BunSQLDatabase<TRelations> & {
    $client: '$client is not available on drizzle.mock()';
  };
}
//#endregion
export { BunSQLDatabase, drizzle };