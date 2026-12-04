import { PgCountBuilder } from "../query-builders/count.js";
import { BasePgAsyncSession, PgAsyncRuntimeHKT } from "./session.js";
import { entityKind } from "../../entity.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/pg-core/async/count.d.ts
interface PgAsyncCountBuilder extends PgCountBuilder<PgAsyncRuntimeHKT>, QueryPromise<number> {}
declare class PgAsyncCountBuilder extends PgCountBuilder<PgAsyncRuntimeHKT> {
  static readonly [entityKind]: string;
  protected session: BasePgAsyncSession;
}
//#endregion
export { PgAsyncCountBuilder };