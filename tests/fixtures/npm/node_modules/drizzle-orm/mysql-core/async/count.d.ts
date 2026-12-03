import { MySqlCountBuilder } from "../query-builders/count.js";
import { MySqlAsyncRuntimeHKT, MySqlAsyncSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/mysql-core/async/count.d.ts
interface MySqlAsyncCountBuilder extends MySqlCountBuilder<MySqlAsyncRuntimeHKT>, QueryPromise<number> {}
declare class MySqlAsyncCountBuilder extends MySqlCountBuilder<MySqlAsyncRuntimeHKT> {
  static readonly [entityKind]: string;
  protected session: MySqlAsyncSession;
}
//#endregion
export { MySqlAsyncCountBuilder };