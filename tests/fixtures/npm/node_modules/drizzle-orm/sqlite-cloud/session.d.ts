import { SQLiteCloudRunResult } from "./driver.js";
import { entityKind } from "../entity.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
import { SQLiteAsyncPreparedQuery, SQLiteAsyncPreparedQueryConfig, SQLiteAsyncSession, SQLiteAsyncTransaction } from "../sqlite-core/async/session.js";
import { AnyRelations } from "../relations.js";
import { Database } from "@sqlitecloud/drivers";
import { SQLiteExecuteMethod, SQLiteTransactionConfig } from "../sqlite-core/session.js";
//#region src/sqlite-cloud/session.d.ts
interface SQLiteCloudSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
type PreparedQueryConfig$1 = Omit<SQLiteAsyncPreparedQueryConfig, 'statement' | 'run'>;
declare class SQLiteCloudSession<TRelations extends AnyRelations> extends SQLiteAsyncSession<'async', SQLiteCloudRunResult, TRelations> {
  private client;
  private relations;
  private options;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: Database, dialect: SQLiteDialect, relations: TRelations, options: SQLiteCloudSessionOptions);
  prepareQuery<T extends Omit<PreparedQueryConfig$1, 'run'>>(query: Query, mode: 'arrays' | 'objects' | 'raw', _prepare: boolean, executeMethod?: SQLiteExecuteMethod, mapper?: (rows: any[]) => any): SQLiteAsyncPreparedQuery<T & {
    run: SQLiteCloudRunResult;
  }>;
  transaction<T>(transaction: (tx: SQLiteCloudTransaction<TRelations>) => Promise<T>, config?: SQLiteTransactionConfig): Promise<T>;
}
declare class SQLiteCloudTransaction<TRelations extends AnyRelations> extends SQLiteAsyncTransaction<'async', SQLiteCloudRunResult, TRelations> {
  static readonly [entityKind]: string;
  transaction<T>(transaction: (tx: SQLiteCloudTransaction<TRelations>) => Promise<T>): Promise<T>;
}
//#endregion
export { SQLiteCloudSession, SQLiteCloudSessionOptions, SQLiteCloudTransaction };