import { MySqlAsyncPreparedQuery, MySqlAsyncRuntimeHKT, MySqlAsyncSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { Assume } from "../../utils.js";
import { MySqlTable } from "../table.js";
import { QueryPromise } from "../../query-promise.js";
import { MySqlDeleteBase, MySqlDeleteHKTBase } from "../query-builders/delete.js";
import { MySqlPreparedQueryConfig, MySqlQueryResultHKT, MySqlQueryResultKind } from "../session.js";
//#region src/mysql-core/async/delete.d.ts
type MySqlAsyncDelete<TTable extends MySqlTable = MySqlTable, TQueryResult extends MySqlQueryResultHKT = MySqlQueryResultHKT> = MySqlAsyncDeleteBase<TTable, TQueryResult, true, never>;
type MySqlAsyncDeletePrepare<T extends AnyMySqlAsyncDelete> = MySqlAsyncPreparedQuery<MySqlPreparedQueryConfig & {
  execute: MySqlQueryResultKind<T['_']['queryResult'], never>;
  iterator: never;
}>;
type AnyMySqlAsyncDelete = MySqlAsyncDeleteBase<any, any, any, any>;
interface MySqlAsyncDeleteHKT extends MySqlDeleteHKTBase {
  runtime: MySqlAsyncRuntimeHKT;
  _type: MySqlAsyncDeleteBase<Assume<this['table'], MySqlTable>, Assume<this['queryResult'], MySqlQueryResultHKT>, this['dynamic'], this['excludedMethods']>;
}
interface MySqlAsyncDeleteBase<TTable extends MySqlTable, TQueryResult extends MySqlQueryResultHKT, TDynamic extends boolean = false, TExcludedMethods extends string = never> extends QueryPromise<MySqlQueryResultKind<TQueryResult, never>> {
  /**
   * Runs the query and returns an async iterator over it's rows, with values for any `sql.placeholder()` it contains.
   * Streams rows when the driver supports it
   */
  iterator(placeholderValues?: Record<string, unknown>): AsyncGenerator<never>;
}
declare class MySqlAsyncDeleteBase<TTable extends MySqlTable, TQueryResult extends MySqlQueryResultHKT, TDynamic extends boolean = false, TExcludedMethods extends string = never> extends MySqlDeleteBase<MySqlAsyncDeleteHKT, TTable, TQueryResult, TDynamic, TExcludedMethods> {
  static readonly [entityKind]: string;
  protected session: MySqlAsyncSession<TQueryResult, any>;
}
//#endregion
export { AnyMySqlAsyncDelete, MySqlAsyncDelete, MySqlAsyncDeleteBase, MySqlAsyncDeleteHKT, MySqlAsyncDeletePrepare };