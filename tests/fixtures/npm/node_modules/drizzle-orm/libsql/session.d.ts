import { entityKind } from "../entity.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
import { SQLiteAsyncPreparedQuery, SQLiteAsyncPreparedQueryConfig, SQLiteAsyncSession, SQLiteAsyncTransaction } from "../sqlite-core/async/session.js";
import { AnyRelations } from "../relations.js";
import { SQLiteExecuteMethod, SQLiteTransactionConfig } from "../sqlite-core/session.js";
import { Client, ResultSet, Transaction } from "@libsql/client";
import { BatchItem, BatchResponse } from "../batch.js";
//#region src/libsql/session.d.ts
interface LibSQLSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
type PreparedQueryConfig$1 = Omit<SQLiteAsyncPreparedQueryConfig, 'statement' | 'run'>;
type LibSQLRunResult = ResultSet;
declare class LibSQLSession<TRelations extends AnyRelations> extends SQLiteAsyncSession<'async', ResultSet, TRelations> {
  private client;
  private relations;
  private options;
  private tx;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: Client, dialect: SQLiteDialect, relations: TRelations, options: LibSQLSessionOptions, tx: Transaction | undefined);
  prepareQuery<T extends Omit<PreparedQueryConfig$1, 'run'>>(query: Query, mode: 'arrays' | 'objects' | 'raw', _prepare: boolean, executeMethod?: SQLiteExecuteMethod, mapper?: (rows: any[]) => any): SQLiteAsyncPreparedQuery<T & {
    run: LibSQLRunResult;
  }>;
  batch<T extends BatchItem<'sqlite'>[] | readonly BatchItem<'sqlite'>[]>(queries: T): Promise<BatchResponse<T>>;
  migrate<T extends BatchItem<'sqlite'>[] | readonly BatchItem<'sqlite'>[]>(queries: T): Promise<BatchResponse<T>>;
  transaction<T>(transaction: (db: LibSQLTransaction<TRelations>) => T | Promise<T>, config?: SQLiteTransactionConfig): Promise<T>;
}
declare class LibSQLTransaction<TRelations extends AnyRelations> extends SQLiteAsyncTransaction<'async', LibSQLRunResult, TRelations> {
  static readonly [entityKind]: string;
  transaction<T>(transaction: (tx: LibSQLTransaction<TRelations>) => Promise<T>): Promise<T>;
}
//#endregion
export { LibSQLRunResult, LibSQLSession, LibSQLSessionOptions, LibSQLTransaction };