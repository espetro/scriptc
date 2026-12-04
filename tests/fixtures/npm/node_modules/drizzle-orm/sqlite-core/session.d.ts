import { entityKind } from "../entity.js";
import { Query, SQL } from "../sql/sql.js";
import { SQLiteDialect } from "./dialect.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import { PreparedQueryLogger } from "../runtime/core.js";
import { PreparedQuery } from "../session.js";
//#region src/sqlite-core/session.d.ts
interface PreparedQueryConfig {
  run: unknown;
  all: unknown;
  get: unknown;
  values: unknown;
  execute: unknown;
}
interface SQLiteTransactionConfig {
  behavior?: 'deferred' | 'immediate' | 'exclusive' | 'concurrent';
}
type SQLiteExecuteMethod = 'run' | 'all' | 'get' | 'values';
/** The driver calls a prepared query runs: each returns what the runtime runs (a value, a Promise or an Effect) */
type SQLiteQueryExecutorsBase = Record<Exclude<SQLiteExecuteMethod, 'values'>, (params: unknown[]) => unknown>;
/**
 * A prepared query of every runtime. `run`, `all`, `get`, `values` are written once, over the runtime's
 * {@link QueryRuntime}: sync drivers' prepared queries return values, async ones Promises, Effect ones Effects
 */
declare abstract class SQLitePreparedQuery implements PreparedQuery {
  protected executors: SQLiteQueryExecutorsBase;
  protected query: Query;
  readonly mode: 'arrays' | 'objects' | 'raw';
  protected logger: PreparedQueryLogger;
  protected paramsInErrors: boolean | undefined;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  constructor(executeMethod: SQLiteExecuteMethod, executors: SQLiteQueryExecutorsBase, query: Query, mapper: ((rows: any[]) => any) | undefined, mode: 'arrays' | 'objects' | 'raw', logger: PreparedQueryLogger, paramsInErrors: boolean | undefined);
  getQuery(): Query;
  run(placeholderValues?: Record<string, unknown>): unknown;
  all(placeholderValues?: Record<string, unknown>): unknown;
  get(placeholderValues?: Record<string, unknown>): unknown;
  values(placeholderValues?: Record<string, unknown>): unknown;
  execute(placeholderValues?: Record<string, unknown>): unknown;
}
declare abstract class SQLiteSession<TRunResult = unknown, TRelations extends AnyRelations = EmptyRelations> {
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  readonly _: {
    readonly runResult: TRunResult;
    readonly relations: TRelations;
  };
  constructor(
  /** @internal */
  dialect: SQLiteDialect);
  abstract prepareQuery(query: Query, mode: 'arrays' | 'objects' | 'raw', prepare: boolean, executeMethod?: SQLiteExecuteMethod, mapper?: (rows: any[]) => any): SQLitePreparedQuery;
  run(query: SQL): unknown;
  objects(query: SQL): unknown;
  object(query: SQL): unknown;
  arrays(query: SQL): unknown;
  array(query: SQL): unknown;
}
//#endregion
export { PreparedQueryConfig, SQLiteExecuteMethod, SQLitePreparedQuery, SQLiteQueryExecutorsBase, SQLiteSession, SQLiteTransactionConfig };