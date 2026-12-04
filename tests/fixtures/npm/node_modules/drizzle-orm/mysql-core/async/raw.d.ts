import { MySqlRaw } from "../query-builders/raw.js";
import { MySqlAsyncRuntimeHKT } from "./session.js";
import { entityKind } from "../../entity.js";
import { SQLWrapper } from "../../sql/sql.js";
import { QueryPromise } from "../../query-promise.js";
import { RunnableQuery } from "../../runnable-query.js";
//#region src/mysql-core/async/raw.d.ts
interface MySqlAsyncRaw<TResult> extends QueryPromise<TResult>, SQLWrapper {}
declare class MySqlAsyncRaw<TResult> extends MySqlRaw<TResult, MySqlAsyncRuntimeHKT> implements RunnableQuery<TResult, 'mysql'> {
  static readonly [entityKind]: string;
  readonly _: {
    readonly dialect: 'mysql';
    readonly result: TResult;
  };
}
//#endregion
export { MySqlAsyncRaw };