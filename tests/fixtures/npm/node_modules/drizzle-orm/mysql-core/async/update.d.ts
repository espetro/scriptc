import { MySqlAsyncPreparedQuery, MySqlAsyncRuntimeHKT, MySqlAsyncSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { Assume } from "../../utils.js";
import { MySqlTable } from "../table.js";
import { QueryPromise } from "../../query-promise.js";
import { MySqlUpdateBase, MySqlUpdateHKTBase } from "../query-builders/update.js";
import { MySqlPreparedQueryConfig, MySqlQueryResultHKT, MySqlQueryResultKind } from "../session.js";
//#region src/mysql-core/async/update.d.ts
type MySqlAsyncUpdate<TTable extends MySqlTable = MySqlTable, TQueryResult extends MySqlQueryResultHKT = MySqlQueryResultHKT> = MySqlAsyncUpdateBase<TTable, TQueryResult, true, never>;
type MySqlAsyncUpdatePrepare<T extends AnyMySqlAsyncUpdate> = MySqlAsyncPreparedQuery<MySqlPreparedQueryConfig & {
  execute: MySqlQueryResultKind<T['_']['queryResult'], never>;
  iterator: never;
}>;
type AnyMySqlAsyncUpdate = MySqlAsyncUpdateBase<any, any, any, any>;
interface MySqlAsyncUpdateHKT extends MySqlUpdateHKTBase {
  runtime: MySqlAsyncRuntimeHKT;
  _type: MySqlAsyncUpdateBase<Assume<this['table'], MySqlTable>, Assume<this['queryResult'], MySqlQueryResultHKT>, this['dynamic'], this['excludedMethods']>;
}
interface MySqlAsyncUpdateBase<TTable extends MySqlTable, TQueryResult extends MySqlQueryResultHKT, TDynamic extends boolean = false, TExcludedMethods extends string = never> extends QueryPromise<MySqlQueryResultKind<TQueryResult, never>> {
  /**
   * Runs the query and returns an async iterator over it's rows, with values for any `sql.placeholder()` it contains.
   * Streams rows when the driver supports it
   */
  iterator(placeholderValues?: Record<string, unknown>): AsyncGenerator<never>;
}
declare class MySqlAsyncUpdateBase<TTable extends MySqlTable, TQueryResult extends MySqlQueryResultHKT, TDynamic extends boolean = false, TExcludedMethods extends string = never> extends MySqlUpdateBase<MySqlAsyncUpdateHKT, TTable, TQueryResult, TDynamic, TExcludedMethods> {
  static readonly [entityKind]: string;
  protected session: MySqlAsyncSession<TQueryResult, any>;
}
//#endregion
export { AnyMySqlAsyncUpdate, MySqlAsyncUpdate, MySqlAsyncUpdateBase, MySqlAsyncUpdateHKT, MySqlAsyncUpdatePrepare };