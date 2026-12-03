import { MySqlRelationalQuery, MySqlRelationalQueryHKTBase } from "../query-builders/query.js";
import { MySqlAsyncRuntimeHKT, MySqlAsyncSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/mysql-core/async/query.d.ts
type AnyMySqlAsyncRelationalQuery = MySqlAsyncRelationalQuery<any>;
interface MySqlAsyncRelationalQueryHKT extends MySqlRelationalQueryHKTBase {
  runtime: MySqlAsyncRuntimeHKT;
  _type: MySqlAsyncRelationalQuery<this['result']>;
}
interface MySqlAsyncRelationalQuery<TResult> extends QueryPromise<TResult> {}
declare class MySqlAsyncRelationalQuery<TResult> extends MySqlRelationalQuery<MySqlAsyncRelationalQueryHKT, TResult> {
  static readonly [entityKind]: string;
  protected session: MySqlAsyncSession;
}
//#endregion
export { AnyMySqlAsyncRelationalQuery, MySqlAsyncRelationalQuery, MySqlAsyncRelationalQueryHKT };