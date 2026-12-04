import { MySqlAsyncPreparedQuery, MySqlAsyncRuntimeHKT, MySqlAsyncSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { Assume } from "../../utils.js";
import { MySqlTable } from "../table.js";
import { QueryPromise } from "../../query-promise.js";
import { MySqlInsertBase, MySqlInsertHKTBase } from "../query-builders/insert.js";
import { RunnableQuery } from "../../runnable-query.js";
import { MySqlPreparedQueryConfig, MySqlQueryResultHKT, MySqlQueryResultKind } from "../session.js";
//#region src/mysql-core/async/insert.d.ts
interface MySqlAsyncInsertHKT extends MySqlInsertHKTBase {
  runtime: MySqlAsyncRuntimeHKT;
  _type: MySqlAsyncInsertBase<Assume<this['table'], MySqlTable>, Assume<this['queryResult'], MySqlQueryResultHKT>, Assume<this['returning'], Record<string, unknown> | undefined>, this['dynamic'], this['excludedMethods']>;
}
type AnyMySqlAsyncInsert = MySqlAsyncInsertBase<any, any, any, any, any>;
type MySqlAsyncInsertPrepare<T extends AnyMySqlAsyncInsert, TReturning extends Record<string, unknown> | undefined = undefined> = MySqlAsyncPreparedQuery<MySqlPreparedQueryConfig & {
  execute: TReturning extends undefined ? MySqlQueryResultKind<T['_']['queryResult'], never> : TReturning[];
  iterator: never;
}>;
type MySqlAsyncInsert<TTable extends MySqlTable = MySqlTable, TQueryResult extends MySqlQueryResultHKT = MySqlQueryResultHKT, TReturning extends Record<string, unknown> | undefined = Record<string, unknown> | undefined> = MySqlAsyncInsertBase<TTable, TQueryResult, TReturning, true, never>;
interface MySqlAsyncInsertBase<TTable extends MySqlTable, TQueryResult extends MySqlQueryResultHKT, TReturning extends Record<string, unknown> | undefined = undefined, TDynamic extends boolean = false, TExcludedMethods extends string = never> extends QueryPromise<TReturning extends undefined ? MySqlQueryResultKind<TQueryResult, never> : TReturning[]> {
  /**
   * Runs the query and returns an async iterator over it's rows, with values for any `sql.placeholder()` it contains.
   * Streams rows when the driver supports it
   */
  iterator(placeholderValues?: Record<string, unknown>): AsyncGenerator<never>;
}
declare class MySqlAsyncInsertBase<TTable extends MySqlTable, TQueryResult extends MySqlQueryResultHKT, TReturning extends Record<string, unknown> | undefined = undefined, TDynamic extends boolean = false, TExcludedMethods extends string = never> extends MySqlInsertBase<MySqlAsyncInsertHKT, TTable, TQueryResult, TReturning, TDynamic, TExcludedMethods> implements RunnableQuery<TReturning extends undefined ? MySqlQueryResultKind<TQueryResult, never> : TReturning[], 'mysql'> {
  static readonly [entityKind]: string;
  protected session: MySqlAsyncSession<TQueryResult, any>;
}
//#endregion
export { AnyMySqlAsyncInsert, MySqlAsyncInsert, MySqlAsyncInsertBase, MySqlAsyncInsertHKT, MySqlAsyncInsertPrepare };