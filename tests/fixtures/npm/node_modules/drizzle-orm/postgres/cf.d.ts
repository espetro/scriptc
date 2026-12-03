import { PostgresClient } from "./session.js";
import { PostgresDatabase } from "./driver-core.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import { Pool, PoolConfig } from "#postgres/cf";
import { DrizzlePgConfig } from "../pg-core/utils.js";
export * from "#postgres/cf";
//#region src/postgres/cf.d.ts
declare function drizzle<TRelations extends AnyRelations = EmptyRelations, TClient extends PostgresClient = Pool>(...params: [string] | [string, DrizzlePgConfig<TRelations>] | [DrizzlePgConfig<TRelations> & ({
  client: TClient;
} | {
  connection: string | PoolConfig;
})]): PostgresDatabase<TRelations> & {
  $client: PostgresClient extends TClient ? Pool : TClient;
};
declare namespace drizzle {
  function mock<TRelations extends AnyRelations = EmptyRelations>(config?: DrizzlePgConfig<TRelations>): PostgresDatabase<TRelations> & {
    $client: '$client is not available on drizzle.mock()';
  };
}
//#endregion
export { drizzle };