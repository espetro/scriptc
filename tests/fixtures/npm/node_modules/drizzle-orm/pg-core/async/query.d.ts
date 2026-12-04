import { PgRelationalQuery, PgRelationalQueryHKTBase } from "../query-builders/query.js";
import { PgAsyncRuntimeHKT, PgAsyncSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { QueryPromise } from "../../query-promise.js";
import { RunnableQuery } from "../../runnable-query.js";
//#region src/pg-core/async/query.d.ts
type AnyPgAsyncRelationalQuery = PgAsyncRelationalQuery<any>;
interface PgAsyncRelationalQueryHKT extends PgRelationalQueryHKTBase {
  runtime: PgAsyncRuntimeHKT;
  _type: PgAsyncRelationalQuery<this['result']>;
}
interface PgAsyncRelationalQuery<TResult> extends QueryPromise<TResult> {}
declare class PgAsyncRelationalQuery<TResult> extends PgRelationalQuery<PgAsyncRelationalQueryHKT, TResult> implements RunnableQuery<TResult, 'pg'> {
  static readonly [entityKind]: string;
  protected session: PgAsyncSession;
}
//#endregion
export { AnyPgAsyncRelationalQuery, PgAsyncRelationalQuery, PgAsyncRelationalQueryHKT };