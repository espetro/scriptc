import { SQLiteAsyncPreparedQuery, SQLiteAsyncPreparedQueryConfig, SQLiteAsyncSession } from "./session.js";
import { SQLiteRunnableMethods } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { Assume, DrizzleTypeError } from "../../utils.js";
import { SQLWrapper } from "../../sql/sql.js";
import { QueryPromise } from "../../query-promise.js";
import { SQLiteTable } from "../table.js";
import { SQLiteDeleteBase, SQLiteDeleteHKTBase } from "../query-builders/delete.js";
import { RunnableQuery } from "../../runnable-query.js";
//#region src/sqlite-core/async/delete.d.ts
interface SQLiteAsyncDeleteHKT extends SQLiteDeleteHKTBase {
  _type: SQLiteAsyncDeleteBase<Assume<this['table'], SQLiteTable>, Assume<this['resultType'], 'sync' | 'async'>, this['runResult'], Assume<this['returning'], Record<string, unknown> | undefined>, this['dynamic'], this['excludedMethods']>;
}
type AnySQLiteAsyncDelete = SQLiteAsyncDeleteBase<any, any, any, any, any, any>;
type SQLiteAsyncDelete<TTable extends SQLiteTable = SQLiteTable, TResultType extends 'sync' | 'async' = 'sync' | 'async', TRunResult = unknown, TReturning extends Record<string, unknown> | undefined = Record<string, unknown> | undefined> = SQLiteAsyncDeleteBase<TTable, TResultType, TRunResult, TReturning, true, never>;
type SQLiteAsyncDeleteExecute<T extends AnySQLiteAsyncDelete> = T['_']['returning'] extends undefined ? T['_']['runResult'] : T['_']['returning'][];
type SQLiteAsyncDeletePrepare<T extends AnySQLiteAsyncDelete> = SQLiteAsyncPreparedQuery<SQLiteAsyncPreparedQueryConfig & {
  type: T['_']['resultType'];
  run: T['_']['runResult'];
  all: T['_']['returning'] extends undefined ? DrizzleTypeError<'.all() cannot be used without .returning()'> : T['_']['returning'][];
  get: T['_']['returning'] extends undefined ? DrizzleTypeError<'.get() cannot be used without .returning()'> : T['_']['returning'] | undefined;
  values: T['_']['returning'] extends undefined ? DrizzleTypeError<'.values() cannot be used without .returning()'> : any[][];
  execute: SQLiteAsyncDeleteExecute<T>;
}>;
interface SQLiteAsyncDeleteBase<TTable extends SQLiteTable, TResultType extends 'sync' | 'async', TRunResult, TReturning extends Record<string, unknown> | undefined = undefined, TDynamic extends boolean = false, TExcludedMethods extends string = never> extends SQLiteDeleteBase<SQLiteAsyncDeleteHKT & {
  resultType: TResultType;
}, TTable, TRunResult, TReturning, TDynamic, TExcludedMethods>, QueryPromise<TReturning extends undefined ? TRunResult : TReturning[]>, SQLiteRunnableMethods {
  readonly _: SQLiteDeleteBase<SQLiteAsyncDeleteHKT & {
    resultType: TResultType;
  }, TTable, TRunResult, TReturning, TDynamic, TExcludedMethods>['_'] & {
    readonly resultType: TResultType;
  };
  prepare(): SQLiteAsyncDeletePrepare<this>;
}
declare class SQLiteAsyncDeleteBase<TTable extends SQLiteTable, TResultType extends 'sync' | 'async', TRunResult, TReturning extends Record<string, unknown> | undefined = undefined, TDynamic extends boolean = false, TExcludedMethods extends string = never> extends SQLiteDeleteBase<SQLiteAsyncDeleteHKT & {
  resultType: TResultType;
}, TTable, TRunResult, TReturning, TDynamic, TExcludedMethods> implements RunnableQuery<TReturning extends undefined ? TRunResult : TReturning[], 'sqlite'>, SQLWrapper {
  static readonly [entityKind]: string;
  protected session: SQLiteAsyncSession<TResultType, TRunResult, any>;
}
//#endregion
export { AnySQLiteAsyncDelete, SQLiteAsyncDelete, SQLiteAsyncDeleteBase, SQLiteAsyncDeleteExecute, SQLiteAsyncDeleteHKT, SQLiteAsyncDeletePrepare };