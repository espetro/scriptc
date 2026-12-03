import { NeonClient, NeonQueryResultHKT } from "./session.js";
import { entityKind } from "../entity.js";
import { Logger } from "../logger.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import { PgAsyncDatabase } from "../pg-core/async/db.js";
import { Pool, PoolConfig } from "@neondatabase/serverless";
import { DrizzlePgConfig } from "../pg-core/utils.js";
//#region src/neon-serverless/driver.d.ts
interface NeonDriverOptions {
  logger?: Logger;
  useJitMappers?: boolean;
}
declare class NeonDatabase<TRelations extends AnyRelations = EmptyRelations> extends PgAsyncDatabase<NeonQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
}
/**
 * Requirements:
 * - Sessions must use the ISO `DateStyle` (the default): temporal values of other `DateStyle`s throw
 */
declare function drizzle<TRelations extends AnyRelations = EmptyRelations, TClient extends NeonClient = Pool>(...params: [string] | [string, DrizzlePgConfig<TRelations>] | [(DrizzlePgConfig<TRelations> & ({
  connection: string | PoolConfig;
} | {
  client: TClient;
}) & {
  ws?: any;
})]): NeonDatabase<TRelations> & {
  $client: NeonClient extends TClient ? Pool : TClient;
};
declare namespace drizzle {
  function mock<TRelations extends AnyRelations = EmptyRelations>(config?: DrizzlePgConfig<TRelations>): NeonDatabase<TRelations> & {
    $client: '$client is not available on drizzle.mock()';
  };
}
//#endregion
export { NeonDatabase, NeonDriverOptions, drizzle };