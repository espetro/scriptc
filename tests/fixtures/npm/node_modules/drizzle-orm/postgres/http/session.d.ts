import { entityKind } from "../../entity.js";
import { Simplify } from "../../utils.js";
import { Query } from "../../sql/sql.js";
import { Logger } from "../../logger.js";
import { AnyRelations } from "../../relations.js";
import { PgDialect } from "../../pg-core/dialect.js";
import { PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../../pg-core/async/session.js";
import { PgBasePreparedQuery, PgQueryResultHKT, PgRawRow, PgTransactionConfig, PreparedQueryConfig } from "../../pg-core/session.js";
import { QueryResult, ShapeSpec } from "#postgres";
import { HttpClient } from "#postgres/http";
import { BatchItem, SettledQueryResult } from "../../batch.js";
//#region src/postgres/http/session.d.ts
interface PostgresHttpRequestOptions {
  /**
   * Aborts a request that takes longer than this many milliseconds,
   * rejecting it with a `QUERY_TIMEOUT` error
   *
   * Applies to each request on it's own: when queries are sent as separate requests, every one gets the full timeout
   */
  timeout?: number;
  /** Aborts the in-flight request(s) when signalled */
  signal?: AbortSignal;
}
type PostgresHttpBatchOptions = PostgresHttpRequestOptions & ({
  /** `snapshot` cannot be used with `isolation: 'read uncommitted' | 'read committed'` */
  isolation?: 'serializable' | 'repeatable read' | 'read committed' | 'read uncommitted';
  readOnly?: boolean;
  deferrable?: boolean;
  snapshot?: undefined;
} | {
  /** `snapshot` needs `isolation: 'repeatable read' | 'serializable'` */
  isolation: 'serializable' | 'repeatable read';
  readOnly?: boolean;
  deferrable?: boolean;
  /** Run the transaction on a snapshot exported by another transaction (`pg_export_snapshot()`) */
  snapshot: string;
});
interface PostgresHttpSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
declare class PostgresHttpSession<TRelations extends AnyRelations> extends PgAsyncSession<PostgresHttpQueryResultHKT, TRelations> {
  private client;
  private options;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: HttpClient, dialect: PgDialect, _relations: TRelations, options?: PostgresHttpSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', _name: string | boolean, mapper: ((rows: any[]) => any) | undefined, shape?: ShapeSpec): PostgresHttpPreparedQuery<T>;
  /** Atomic: runs all queries in one transaction, in a single request */
  batch<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(queries: T, options?: PostgresHttpBatchOptions): Promise<any[]>;
  /**
   * Non-atomic: pipelines all queries in a single request, each in it's own autocommit
   *
   * Never throws on a query failure: resolves with one `PromiseSettledResult` per query, in input order
   */
  pipeline<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(queries: T, options?: PostgresHttpRequestOptions): Promise<SettledQueryResult<any>[]>;
  /**
   * Non-atomic: sends every query as it's own concurrent request
   *
   * Never throws on a query failure: resolves with one `PromiseSettledResult` per query, in input order
   */
  parallel<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(queries: T, options?: PostgresHttpRequestOptions): Promise<SettledQueryResult<any>[]>;
  transaction<T>(_transaction: (tx: PgAsyncTransaction<PostgresHttpQueryResultHKT, TRelations>) => Promise<T>, _config?: PgTransactionConfig): Promise<T>;
}
/** A prepared query of either runtime of the `drizzle-orm/postgres` HTTP drivers, with what the client needs from it */
interface PostgresHttpMultiPrepared extends PgBasePreparedQuery {
  readonly shape?: ShapeSpec;
}
type PostgresHttpQueryResult<T> = Omit<QueryResult<T>, 'metrics' | 'debug'>;
interface PostgresHttpQueryResultHKT extends PgQueryResultHKT {
  type: Simplify<Omit<QueryResult<PgRawRow<this['row']>>, 'metrics' | 'debug'>>;
}
declare class PostgresHttpPreparedQuery<T extends PreparedQueryConfig> extends PgAsyncPreparedQuery<T> {
  readonly shape?: ShapeSpec | undefined;
  static readonly [entityKind]: string;
  constructor(executor: (params?: unknown[]) => Promise<any>, query: Query, mapper: ((rows: any[]) => any) | undefined, mode: 'arrays' | 'objects' | 'raw' | 'call', logger: Logger, shape?: ShapeSpec | undefined, paramsInErrors?: boolean);
}
//#endregion
export { PostgresHttpBatchOptions, PostgresHttpMultiPrepared, PostgresHttpPreparedQuery, PostgresHttpQueryResult, PostgresHttpQueryResultHKT, PostgresHttpRequestOptions, PostgresHttpSession, PostgresHttpSessionOptions };