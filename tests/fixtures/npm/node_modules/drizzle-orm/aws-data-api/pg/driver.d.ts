import { AwsDataApiClient, AwsDataApiPgQueryResultHKT } from "./session.js";
import { entityKind } from "../../entity.js";
import { DrizzleConfig } from "../../utils.js";
import { Logger } from "../../logger.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
import { PgAsyncDatabase } from "../../pg-core/async/db.js";
import { PgDialect } from "../../pg-core/dialect.js";
import { RDSDataClient, RDSDataClientConfig } from "@aws-sdk/client-rds-data";
import { DrizzlePgConfig } from "../../pg-core/utils.js";
//#region src/aws-data-api/pg/driver.d.ts
interface PgDriverOptions {
  logger?: Logger;
  database: string;
  resourceArn: string;
  secretArn: string;
}
interface DrizzleAwsDataApiPgConfig<TRelations extends AnyRelations = EmptyRelations> extends DrizzlePgConfig<TRelations> {
  database: string;
  resourceArn: string;
  secretArn: string;
}
declare class AwsDataApiPgDatabase<TRelations extends AnyRelations = EmptyRelations> extends PgAsyncDatabase<AwsDataApiPgQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
}
declare class AwsPgDialect extends PgDialect {
  static readonly [entityKind]: string;
  escapeParam(num: number): string;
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
declare function drizzle<TRelations extends AnyRelations = EmptyRelations, TClient extends AwsDataApiClient = RDSDataClient>(...params: [((DrizzlePgConfig<TRelations> & {
  connection: RDSDataClientConfig & Omit<DrizzleAwsDataApiPgConfig, keyof DrizzleConfig>;
}) | (DrizzleAwsDataApiPgConfig<TRelations> & {
  client: TClient;
}))]): AwsDataApiPgDatabase<TRelations> & {
  $client: TClient;
};
declare namespace drizzle {
  function mock<TRelations extends AnyRelations = EmptyRelations>(config: DrizzleAwsDataApiPgConfig<TRelations>): AwsDataApiPgDatabase<TRelations> & {
    $client: '$client is not available on drizzle.mock()';
  };
}
//#endregion
export { AwsDataApiPgDatabase, AwsPgDialect, DrizzleAwsDataApiPgConfig, PgDriverOptions, drizzle };