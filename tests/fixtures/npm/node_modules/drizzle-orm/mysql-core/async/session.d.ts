import { MySqlDialect } from "../dialect.js";
import { AnyMySqlMapper, MySqlBasePreparedQuery, MySqlPreparedQueryConfig, MySqlQueryResultHKT, MySqlRuntimeHKT, MySqlSession, MySqlTransactionConfig } from "../session.js";
import { MySqlAsyncDatabase } from "./db.js";
import { entityKind } from "../../entity.js";
import { Query, SQL } from "../../sql/sql.js";
import { Logger } from "../../logger.js";
import { MigrationConfig, MigrationMeta, MigratorInitFailResponse } from "../../migrator.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
//#region src/mysql-core/async/session.d.ts
type MySqlAsyncPreparedQueryOf<TResult, TRow> = MySqlAsyncPreparedQuery<MySqlPreparedQueryConfig & {
  execute: TResult;
  iterator: TRow;
}>;
/** Builders of the async runtime run as Promises */
interface MySqlAsyncRuntimeHKT extends MySqlRuntimeHKT {
  readonly execute: Promise<this['result']>;
  readonly prepared: MySqlAsyncPreparedQueryOf<this['result'], this['row']>;
}
interface MySqlAsyncPreparedQuery<T extends MySqlPreparedQueryConfig> {
  /** Runs the query with values for it's placeholders and returns a Promise of the result */
  execute(placeholderValues?: Record<string, unknown>): Promise<T['execute']>;
}
declare class MySqlAsyncPreparedQuery<T extends MySqlPreparedQueryConfig> extends MySqlBasePreparedQuery {
  protected _iterator: ((params?: unknown[]) => AsyncGenerator<any[]>) | undefined;
  static readonly [entityKind]: string;
  constructor(executor: (params?: unknown[]) => Promise<any>, _iterator: ((params?: unknown[]) => AsyncGenerator<any[]>) | undefined, query: Query, mapper: AnyMySqlMapper | undefined, mode: 'arrays' | 'objects' | 'raw', logger: Logger, paramsInErrors?: boolean | undefined);
  iterator(placeholderValues?: Record<string, unknown>): AsyncGenerator<T['iterator']>;
}
interface MySqlAsyncSession<TQueryResult extends MySqlQueryResultHKT = MySqlQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> {
  execute<T>(query: SQL): Promise<T>;
  arrays<T>(query: SQL): Promise<T[]>;
  objects<T>(query: SQL): Promise<T[]>;
}
declare abstract class MySqlAsyncSession<TQueryResult extends MySqlQueryResultHKT = MySqlQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> extends MySqlSession {
  static readonly [entityKind]: string;
  abstract prepareQuery<T extends MySqlPreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw', mapper?: (rows: any) => any): MySqlAsyncPreparedQuery<T>;
  abstract transaction<T>(transaction: (tx: MySqlAsyncTransaction<TQueryResult, TRelations>) => Promise<T>, config?: MySqlTransactionConfig): Promise<T>;
}
declare abstract class MySqlAsyncTransaction<TQueryResult extends MySqlQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> extends MySqlAsyncDatabase<TQueryResult, TRelations> {
  protected relations: TRelations;
  protected readonly nestedIndex: number;
  static readonly [entityKind]: string;
  constructor(dialect: MySqlDialect, session: MySqlAsyncSession, relations: TRelations, nestedIndex: number);
  rollback(): never;
  /** Nested transactions (aka savepoints) only work with InnoDB engine. */
  abstract transaction<T>(transaction: (tx: MySqlAsyncTransaction<TQueryResult, TRelations>) => Promise<T>): Promise<T>;
}
/** Applies the migrations that the database doesn't have yet, in a transaction */
declare function migrate(migrations: MigrationMeta[], db: MySqlAsyncDatabase<MySqlQueryResultHKT, any>, config: Omit<MigrationConfig, 'migrationsSchema'>): Promise<void | MigratorInitFailResponse>;
//#endregion
export { MySqlAsyncPreparedQuery, MySqlAsyncRuntimeHKT, MySqlAsyncSession, MySqlAsyncTransaction, migrate };