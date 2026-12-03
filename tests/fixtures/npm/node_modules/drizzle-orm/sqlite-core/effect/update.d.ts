import { SQLiteViewBase } from "../view-base.js";
import { SQLiteEffectRunnableMethods } from "../query-builders/runnable.js";
import { SQLiteEffectPreparedQuery, SQLiteEffectSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { Assume, DrizzleTypeError } from "../../utils.js";
import { SQL, SQLWrapper } from "../../sql/sql.js";
import { Subquery } from "../../subquery.js";
import { QueryEffectHKTBase, QueryEffectKind } from "../../effect-core/query-effect.js";
import { SQLiteTable } from "../table.js";
import { PreparedQueryConfig } from "../session.js";
import { SQLiteUpdateBase, SQLiteUpdateBuilder, SQLiteUpdateHKTBase } from "../query-builders/update.js";
import { RunnableQuery } from "../../runnable-query.js";
//#region src/sqlite-core/effect/update.d.ts
interface SQLiteEffectUpdateHKT<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends SQLiteUpdateHKTBase {
  _type: SQLiteEffectUpdateBase<Assume<this['table'], SQLiteTable>, this['runResult'], Assume<this['from'], SQLiteTable | Subquery | SQLiteViewBase | SQL | undefined>, this['returning'], this['dynamic'], this['excludedMethods'], TEffectHKT>;
}
type AnySQLiteEffectUpdate = SQLiteEffectUpdateBase<any, any, any, any, any, any, any>;
type SQLiteEffectUpdate<TTable extends SQLiteTable = SQLiteTable, TRunResult = any, TFrom extends SQLiteTable | Subquery | SQLiteViewBase | SQL | undefined = SQLiteTable | Subquery | SQLiteViewBase | SQL | undefined, TReturning extends Record<string, unknown> | undefined = Record<string, unknown> | undefined, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> = SQLiteEffectUpdateBase<TTable, TRunResult, TFrom, TReturning, true, never, TEffectHKT>;
type SQLiteEffectUpdateBuilder<TTable extends SQLiteTable, TRunResult, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> = SQLiteUpdateBuilder<TTable, TRunResult, SQLiteEffectUpdateHKT<TEffectHKT>>;
type SQLiteEffectUpdateExecute<T extends AnySQLiteEffectUpdate> = T['_']['returning'] extends undefined ? T['_']['runResult'] : T['_']['returning'][];
type SQLiteEffectUpdatePrepare<T extends AnySQLiteEffectUpdate, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> = SQLiteEffectPreparedQuery<PreparedQueryConfig & {
  run: T['_']['runResult'];
  all: T['_']['returning'] extends undefined ? DrizzleTypeError<'.all() cannot be used without .returning()'> : T['_']['returning'][];
  get: T['_']['returning'] extends undefined ? DrizzleTypeError<'.get() cannot be used without .returning()'> : T['_']['returning'] | undefined;
  values: T['_']['returning'] extends undefined ? DrizzleTypeError<'.values() cannot be used without .returning()'> : any[][];
  execute: SQLiteEffectUpdateExecute<T>;
}, TEffectHKT>;
interface SQLiteEffectUpdateBase<TTable extends SQLiteTable = SQLiteTable, TRunResult = unknown, TFrom extends SQLiteTable | Subquery | SQLiteViewBase | SQL | undefined = undefined, TReturning = undefined, TDynamic extends boolean = false, TExcludedMethods extends string = never, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends QueryEffectKind<TEffectHKT, TReturning extends undefined ? TRunResult : TReturning[]>, SQLiteEffectRunnableMethods {
  prepare(): SQLiteEffectUpdatePrepare<this, TEffectHKT>;
}
declare class SQLiteEffectUpdateBase<TTable extends SQLiteTable = SQLiteTable, TRunResult = unknown, TFrom extends SQLiteTable | Subquery | SQLiteViewBase | SQL | undefined = undefined, TReturning = undefined, TDynamic extends boolean = false, TExcludedMethods extends string = never, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends SQLiteUpdateBase<SQLiteEffectUpdateHKT<TEffectHKT>, TTable, TRunResult, TFrom, TReturning, TDynamic, TExcludedMethods> implements RunnableQuery<TReturning extends undefined ? TRunResult : TReturning[], 'sqlite'>, SQLWrapper {
  static readonly [entityKind]: string;
  protected session: SQLiteEffectSession<TRunResult, TEffectHKT, any>;
}
//#endregion
export { AnySQLiteEffectUpdate, SQLiteEffectUpdate, SQLiteEffectUpdateBase, SQLiteEffectUpdateBuilder, SQLiteEffectUpdateExecute, SQLiteEffectUpdateHKT, SQLiteEffectUpdatePrepare };