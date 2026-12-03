import { TursoDatabaseServerlessRunResult } from "./driver.js";
import { entityKind } from "../entity.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
import { SQLiteAsyncPreparedQuery, SQLiteAsyncPreparedQueryConfig, SQLiteAsyncSession, SQLiteAsyncTransaction } from "../sqlite-core/async/session.js";
import { AnyRelations } from "../relations.js";
import { Connection, Transaction } from "@tursodatabase/serverless";
import { SQLiteExecuteMethod, SQLiteTransactionConfig } from "../sqlite-core/session.js";
//#region src/tursodatabase-serverless/session.d.ts
interface TursoDatabaseServerlessSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
type PreparedQueryConfig$1 = Omit<SQLiteAsyncPreparedQueryConfig, 'statement' | 'run'>;
declare class TursoDatabaseServerlessSession<TRelations extends AnyRelations> extends SQLiteAsyncSession<'async', TursoDatabaseServerlessRunResult, TRelations> {
  private client;
  private relations;
  private options;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: Connection | Transaction, dialect: SQLiteDialect, relations: TRelations, options: TursoDatabaseServerlessSessionOptions);
  prepareQuery<T extends Omit<PreparedQueryConfig$1, 'run'>>(query: Query, mode: 'arrays' | 'objects' | 'raw', prepare: boolean, executeMethod?: SQLiteExecuteMethod, mapper?: (rows: any[]) => any): SQLiteAsyncPreparedQuery<T & {
    run: TursoDatabaseServerlessRunResult;
  }>;
  transaction<T>(transaction: (db: TursoDatabaseServerlessTransaction<TRelations>) => Promise<T>, config?: SQLiteTransactionConfig): Promise<T>;
}
declare class TursoDatabaseServerlessTransaction<TRelations extends AnyRelations> extends SQLiteAsyncTransaction<'async', TursoDatabaseServerlessRunResult, TRelations> {
  static readonly [entityKind]: string;
  transaction<T>(transaction: (tx: TursoDatabaseServerlessTransaction<TRelations>) => Promise<T>): Promise<T>;
}
//#endregion
export { TursoDatabaseServerlessSession, TursoDatabaseServerlessSessionOptions, TursoDatabaseServerlessTransaction };