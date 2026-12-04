import { PostgresAuroraClient, PostgresAuroraQueryResultHKT } from "./session.js";
import { entityKind } from "../../entity.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
import { PgAsyncDatabase } from "../../pg-core/async/db.js";
import { AuroraClient, AuroraConfig } from "#postgres/aurora";
import { DrizzlePgConfig } from "../../pg-core/utils.js";
//#region src/postgres/aurora/driver.d.ts
declare class PostgresAuroraDatabase<TRelations extends AnyRelations = EmptyRelations> extends PgAsyncDatabase<PostgresAuroraQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
}
/**
 * Driver quirks:
 * - `time` values are cut to milliseconds
 * - `timestamp` values with fractional seconds lose `BC`
 * - `null` elements of arrays are dropped (`[1, null, 3]` is returned as `[1, 3]`)
 *
 * Unsupported column types (throw on non-null values):
 * - `timetz`, `timestamptz` in `string` mode (converted to UTC, offset dropped)
 * - `bytea[]` (returned empty)
 */
declare function drizzle<TRelations extends AnyRelations = EmptyRelations, TClient extends PostgresAuroraClient = AuroraClient>(...params: [DrizzlePgConfig<TRelations> & ({
  client: TClient;
} | {
  connection: AuroraConfig;
})]): PostgresAuroraDatabase<TRelations> & {
  $client: PostgresAuroraClient extends TClient ? AuroraClient : TClient;
};
declare namespace drizzle {
  function mock<TRelations extends AnyRelations = EmptyRelations>(config?: DrizzlePgConfig<TRelations>): PostgresAuroraDatabase<TRelations> & {
    $client: '$client is not available on drizzle.mock()';
  };
}
//#endregion
export { PostgresAuroraDatabase, drizzle };