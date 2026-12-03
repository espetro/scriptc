import { PostgresHttpBatchOptions, PostgresHttpQueryResultHKT, PostgresHttpRequestOptions } from "./session.js";
import { entityKind } from "../../entity.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
import { PgAsyncDatabase } from "../../pg-core/async/db.js";
import { HttpClient, HttpConfig } from "#postgres/http";
import { DrizzlePgConfig } from "../../pg-core/utils.js";
import { BatchItem, BatchResponse, SettledBatchResponse } from "../../batch.js";
//#region src/postgres/http/driver.d.ts
declare class PostgresHttpDatabase<TRelations extends AnyRelations = EmptyRelations> extends PgAsyncDatabase<PostgresHttpQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  /**
   * Runs multiple queries at once in transaction
   *
   * Failing query will throw, stop remaining queries and roll back entire batch
   */
  batch<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(batch: T, options?: PostgresHttpBatchOptions): Promise<BatchResponse<T>>;
  /**
   * Pipelines queries back-to-back on a single connection, without a transaction
   *
   * Never throws because of a failing query
   *
   * Failing query does not stop or roll back the others
   */
  pipeline<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(batch: T, options?: PostgresHttpRequestOptions): Promise<SettledBatchResponse<T>>;
  /**
   * Runs queries concurrently, each as it's own request, without a transaction
   *
   * Never throws because of a failing query
   *
   * Failing query does not stop or roll back the others
   */
  parallel<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(batch: T, options?: PostgresHttpRequestOptions): Promise<SettledBatchResponse<T>>;
}
declare function drizzle<TRelations extends AnyRelations = EmptyRelations, TClient extends HttpClient = HttpClient>(...params: [string] | [string, DrizzlePgConfig<TRelations>] | [DrizzlePgConfig<TRelations> & ({
  client: TClient;
} | {
  connection: string | HttpConfig;
})]): PostgresHttpDatabase<TRelations> & {
  $client: TClient;
};
declare namespace drizzle {
  function mock<TRelations extends AnyRelations = EmptyRelations>(config?: DrizzlePgConfig<TRelations>): PostgresHttpDatabase<TRelations> & {
    $client: '$client is not available on drizzle.mock()';
  };
}
//#endregion
export { PostgresHttpDatabase, drizzle };