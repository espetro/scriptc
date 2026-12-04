import { entityKind } from "../../entity.js";
import { Query, SQL, SQLWrapper } from "../../sql/sql.js";
import { PgDialect } from "../dialect.js";
import { PgQueryResultHKT, PgQueryResultKind, PgRunnableQueryMethods, PgSession } from "../session.js";
import { QueryRuntimeHKT } from "../../query-builders/runtime.js";
import { PgMaterializedView } from "../view.js";
//#region src/pg-core/query-builders/refresh-materialized-view.d.ts
interface PgRefreshMaterializedView<TQueryResult extends PgQueryResultHKT, TRuntime extends QueryRuntimeHKT = QueryRuntimeHKT> extends PgRunnableQueryMethods<TRuntime, PgQueryResultKind<TQueryResult, never>> {}
declare class PgRefreshMaterializedView<TQueryResult extends PgQueryResultHKT, TRuntime extends QueryRuntimeHKT = QueryRuntimeHKT> implements SQLWrapper {
  protected session: PgSession;
  protected dialect: PgDialect;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  readonly _: {
    readonly dialect: 'pg';
    readonly result: PgQueryResultKind<TQueryResult, never>;
  };
  protected config: {
    view: PgMaterializedView;
    concurrently?: boolean;
    withNoData?: boolean;
  };
  constructor(view: PgMaterializedView, session: PgSession, dialect: PgDialect);
  concurrently(): this;
  withNoData(): this;
  getSQL(): SQL;
  toSQL(): Query;
}
//#endregion
export { PgRefreshMaterializedView };