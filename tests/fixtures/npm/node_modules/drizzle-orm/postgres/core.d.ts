import { PostgresClient } from "./session.js";
import { PostgresDatabase } from "./driver-core.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import { DrizzlePgConfig } from "../pg-core/utils.js";
//#region src/postgres/core.d.ts
declare function drizzle<TRelations extends AnyRelations = EmptyRelations, TClient extends PostgresClient = PostgresClient>(config: DrizzlePgConfig<TRelations> & {
  client: TClient;
}): PostgresDatabase<TRelations> & {
  $client: TClient;
};
//#endregion
export { type PostgresClient, PostgresDatabase, drizzle };