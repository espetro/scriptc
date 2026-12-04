import { entityKind } from "../../entity.js";
import { Query } from "../../sql/sql.js";
import { Logger } from "../../logger.js";
import { SQLiteDialect } from "../../sqlite-core/dialect.js";
import { SQLiteAsyncPreparedQuery, SQLiteAsyncPreparedQueryConfig, SQLiteAsyncSession, SQLiteAsyncTransaction } from "../../sqlite-core/async/session.js";
import { AnyRelations } from "../../relations.js";
import { SQLiteExecuteMethod, SQLiteTransactionConfig } from "../../sqlite-core/session.js";
import { SQL as SQL$1 } from "bun";
//#region src/bun-sql/sqlite/session.d.ts
interface BunSQLiteSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
type BunSQLiteRunResult = Record<string, unknown>[] & Record<string, unknown>;
type PreparedQueryConfig$1 = Omit<SQLiteAsyncPreparedQueryConfig, 'statement' | 'run'>;
declare class BunSQLiteSession<TSQL extends SQL$1, TRelations extends AnyRelations> extends SQLiteAsyncSession<'async', BunSQLiteRunResult, TRelations> {
  readonly client: TSQL;
  private relations;
  readonly options: BunSQLiteSessionOptions;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: TSQL, dialect: SQLiteDialect, relations: TRelations, options: BunSQLiteSessionOptions);
  prepareQuery<T extends Omit<PreparedQueryConfig$1, 'run'>>(query: Query, mode: 'arrays' | 'objects' | 'raw', _prepare: boolean, executeMethod?: SQLiteExecuteMethod, mapper?: (rows: any[]) => any): SQLiteAsyncPreparedQuery<T & {
    run: BunSQLiteRunResult;
  }>;
  transaction<T>(transaction: (db: BunSQLiteTransaction<TRelations>) => T | Promise<T>, config?: SQLiteTransactionConfig): Promise<T>;
}
declare class BunSQLiteTransaction<TRelations extends AnyRelations> extends SQLiteAsyncTransaction<'async', BunSQLiteRunResult, TRelations> {
  static readonly [entityKind]: string;
  transaction<T>(transaction: (tx: BunSQLiteTransaction<TRelations>) => Promise<T>): Promise<T>;
}
//#endregion
export { BunSQLiteRunResult, BunSQLiteSession, BunSQLiteSessionOptions, BunSQLiteTransaction };