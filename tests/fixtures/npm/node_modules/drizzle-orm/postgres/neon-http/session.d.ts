import { PostgresHttpBatchOptions, PostgresHttpPreparedQuery, PostgresHttpQueryResultHKT, PostgresHttpRequestOptions, PostgresHttpSessionOptions } from "../http/session.js";
import { entityKind } from "../../entity.js";
import { Query } from "../../sql/sql.js";
import { AnyRelations } from "../../relations.js";
import { PgDialect } from "../../pg-core/dialect.js";
import { PgAsyncSession, PgAsyncTransaction } from "../../pg-core/async/session.js";
import { PgTransactionConfig, PreparedQueryConfig } from "../../pg-core/session.js";
import { ShapeSpec } from "#postgres";
import { NeonHttpClient } from "#postgres/neon-http";
import { BatchItem, SettledQueryResult } from "../../batch.js";
//#region src/postgres/neon-http/session.d.ts
declare class PostgresNeonHttpSession<TRelations extends AnyRelations> extends PgAsyncSession<PostgresHttpQueryResultHKT, TRelations> {
  private client;
  private options;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: NeonHttpClient, dialect: PgDialect, _relations: TRelations, options?: PostgresHttpSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', _name: string | boolean, mapper: ((rows: any[]) => any) | undefined, shape?: ShapeSpec): PostgresHttpPreparedQuery<T>;
  /** Atomic: runs all queries in one transaction, in a single request */
  batch<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(queries: T, options?: PostgresHttpBatchOptions): Promise<any[]>;
  /**
   * Non-atomic: sends every query as it's own concurrent request
   *
   * Never throws on a query failure: resolves with one `PromiseSettledResult` per query, in input order
   */
  parallel<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(queries: T, options?: PostgresHttpRequestOptions): Promise<SettledQueryResult<any>[]>;
  transaction<T>(_transaction: (tx: PgAsyncTransaction<PostgresHttpQueryResultHKT, TRelations>) => Promise<T>, _config?: PgTransactionConfig): Promise<T>;
}
//#endregion
export { PostgresNeonHttpSession };