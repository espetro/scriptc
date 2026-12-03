import { TursoDatabaseSyncRunResult } from "./driver.js";
import { entityKind } from "../entity.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
import { SQLiteAsyncPreparedQuery, SQLiteAsyncPreparedQueryConfig, SQLiteAsyncSession, SQLiteAsyncTransaction } from "../sqlite-core/async/session.js";
import { AnyRelations } from "../relations.js";
import { SQLiteExecuteMethod, SQLiteTransactionConfig } from "../sqlite-core/session.js";
import { Database, Transaction } from "@tursodatabase/sync";
//#region src/tursodatabase-sync/session.d.ts
interface TursoDatabaseSyncSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
type PreparedQueryConfig$1 = Omit<SQLiteAsyncPreparedQueryConfig, 'statement' | 'run'>;
declare class TursoDatabaseSyncSession<TRelations extends AnyRelations> extends SQLiteAsyncSession<'async', TursoDatabaseSyncRunResult, TRelations> {
  private client;
  private relations;
  private options;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: Database | Transaction, dialect: SQLiteDialect, relations: TRelations, options: TursoDatabaseSyncSessionOptions);
  prepareQuery<T extends Omit<PreparedQueryConfig$1, 'run'>>(query: Query, mode: 'arrays' | 'objects' | 'raw', prepare: boolean, executeMethod?: SQLiteExecuteMethod, mapper?: (rows: any[]) => any): SQLiteAsyncPreparedQuery<T & {
    run: TursoDatabaseSyncRunResult;
  }>;
  transaction<T>(transaction: (db: TursoDatabaseSyncTransaction<TRelations>) => Promise<T>, config?: SQLiteTransactionConfig): Promise<T>;
}
declare class TursoDatabaseSyncTransaction<TRelations extends AnyRelations> extends SQLiteAsyncTransaction<'async', TursoDatabaseSyncRunResult, TRelations> {
  static readonly [entityKind]: string;
  transaction<T>(transaction: (tx: TursoDatabaseSyncTransaction<TRelations>) => Promise<T>): Promise<T>;
}
//#endregion
export { TursoDatabaseSyncSession, TursoDatabaseSyncSessionOptions, TursoDatabaseSyncTransaction };