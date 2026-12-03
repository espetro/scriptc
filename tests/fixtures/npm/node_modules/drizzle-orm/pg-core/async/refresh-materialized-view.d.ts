import { PgRefreshMaterializedView } from "../query-builders/refresh-materialized-view.js";
import { PgAsyncRuntimeHKT, PgAsyncSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { QueryPromise } from "../../query-promise.js";
import { PgQueryResultHKT, PgQueryResultKind } from "../session.js";
import { RunnableQuery } from "../../runnable-query.js";
//#region src/pg-core/async/refresh-materialized-view.d.ts
interface PgAsyncRefreshMaterializedView<TQueryResult extends PgQueryResultHKT> extends QueryPromise<PgQueryResultKind<TQueryResult, never>> {}
declare class PgAsyncRefreshMaterializedView<TQueryResult extends PgQueryResultHKT> extends PgRefreshMaterializedView<TQueryResult, PgAsyncRuntimeHKT> implements RunnableQuery<PgQueryResultKind<TQueryResult, never>, 'pg'> {
  static readonly [entityKind]: string;
  protected session: PgAsyncSession;
}
//#endregion
export { PgAsyncRefreshMaterializedView };