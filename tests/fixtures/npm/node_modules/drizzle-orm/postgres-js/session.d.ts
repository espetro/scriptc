import { entityKind } from "../entity.js";
import { Assume } from "../utils.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { AnyRelations } from "../relations.js";
import { PgDialect } from "../pg-core/dialect.js";
import { PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../pg-core/async/session.js";
import { PgQueryResultHKT, PgTransactionConfig, PreparedQueryConfig } from "../pg-core/session.js";
import { Row, RowList, Sql, TransactionSql } from "postgres";
//#region src/postgres-js/session.d.ts
/**
 * `postgres.js` has no per-query parser options, so queries decoded by codecs (queries with a mapper, but not `call`
 * ones) are executed in `raw` mode and decoded here: `pgRawTextOids` stay text for codecs to decode, other columns go
 * through the client's own parsers and value transform exactly as `postgres.js` applies them in non-raw modes. Proxy
 * servers apply it to such queries as well
 * @param mode - `objects` keys rows by column names
 */
declare function decodePostgresJsRawRows(client: Sql | TransactionSql, rows: ArrayLike<ArrayLike<Uint8Array | null>>, mode?: 'arrays' | 'objects'): unknown[][] | Record<string, unknown>[];
interface PostgresJsSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
declare class PostgresJsSession<TSQL extends Sql | TransactionSql, TRelations extends AnyRelations> extends PgAsyncSession<PostgresJsQueryResultHKT, TRelations> {
  client: TSQL;
  private relations;
  static readonly [entityKind]: string;
  logger: Logger;
  constructor(client: TSQL, dialect: PgDialect, relations: TRelations,
  /** @internal */
  options?: PostgresJsSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', name: string | boolean, mapper: ((rows: any[]) => any) | undefined): PgAsyncPreparedQuery<T>;
  transaction<T>(transaction: (tx: PostgresJsTransaction<TRelations>) => Promise<T>, config?: PgTransactionConfig): Promise<T>;
}
declare class PostgresJsTransaction<TRelations extends AnyRelations> extends PgAsyncTransaction<PostgresJsQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  constructor(dialect: PgDialect,
  /** @internal */
  session: PostgresJsSession<TransactionSql, TRelations>, relations: TRelations, nestedIndex?: number);
  transaction<T>(transaction: (tx: PostgresJsTransaction<TRelations>) => Promise<T>): Promise<T>;
}
type PostgresJsRawExecuteResult = RowList<Record<string, unknown>[]> | RowList<Record<string, unknown>[]>[];
interface PostgresJsQueryResultHKT extends PgQueryResultHKT {
  type: [this['row']] extends [never] ? RowList<never[]> : [this['row']] extends ['unknown'] ? PostgresJsRawExecuteResult : RowList<Assume<this['row'], Row>[]>;
}
//#endregion
export { PostgresJsQueryResultHKT, PostgresJsRawExecuteResult, PostgresJsSession, PostgresJsSessionOptions, PostgresJsTransaction, decodePostgresJsRawRows };