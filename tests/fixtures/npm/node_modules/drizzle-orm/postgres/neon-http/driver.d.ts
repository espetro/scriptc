import { PostgresHttpBatchOptions, PostgresHttpQueryResultHKT, PostgresHttpRequestOptions } from "../http/session.js";
import { entityKind } from "../../entity.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
import { PgAsyncDatabase } from "../../pg-core/async/db.js";
import { NeonHttpClient, NeonHttpConfig } from "#postgres/neon-http";
import { DrizzlePgConfig } from "../../pg-core/utils.js";
import { BatchItem, BatchResponse, SettledBatchResponse } from "../../batch.js";
//#region src/postgres/neon-http/driver.d.ts
declare class PostgresNeonHttpDatabase<TRelations extends AnyRelations = EmptyRelations> extends PgAsyncDatabase<PostgresHttpQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  /**
   * Runs multiple queries at once in transaction
   *
   * Failing query will throw, stop remaining queries and roll back entire batch
   */
  batch<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(batch: T, options?: PostgresHttpBatchOptions): Promise<BatchResponse<T>>;
  /**
   * Runs queries concurrently, each as it's own request, without a transaction
   *
   * Never throws because of a failing query
   *
   * Failing query does not stop or roll back the others
   */
  parallel<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(batch: T, options?: PostgresHttpRequestOptions): Promise<SettledBatchResponse<T>>;
}
declare function drizzle<TRelations extends AnyRelations = EmptyRelations, TClient extends NeonHttpClient = NeonHttpClient>(...params: [string] | [string, DrizzlePgConfig<TRelations>] | [DrizzlePgConfig<TRelations> & ({
  client: TClient;
} | {
  connection: string | NeonHttpConfig;
})]): PostgresNeonHttpDatabase<TRelations> & {
  $client: TClient;
};
declare namespace drizzle {
  function mock<TRelations extends AnyRelations = EmptyRelations>(config?: DrizzlePgConfig<TRelations>): PostgresNeonHttpDatabase<TRelations> & {
    $client: '$client is not available on drizzle.mock()';
  };
}
//#endregion
export { PostgresNeonHttpDatabase, drizzle };