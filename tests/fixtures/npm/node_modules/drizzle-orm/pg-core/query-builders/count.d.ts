import { PgTable } from "../table.js";
import { PgViewBase } from "../view-base.js";
import { PgDialect } from "../dialect.js";
import { PgSession } from "../session.js";
import { entityKind } from "../../entity.js";
import { Query, SQL, SQLWrapper } from "../../sql/sql.js";
import { QueryRuntimeHKT, QueryRuntimeKind } from "../../query-builders/runtime.js";
//#region src/pg-core/query-builders/count.d.ts
declare class PgCountBuilder<TRuntime extends QueryRuntimeHKT = QueryRuntimeHKT> extends SQL<number> implements SQLWrapper<number> {
  protected countConfig: {
    source: PgTable | PgViewBase | SQL | SQLWrapper;
    filters?: SQL<unknown>;
    dialect: PgDialect;
    session: PgSession;
  };
  static readonly [entityKind]: string;
  _: {
    brand: 'SQL';
    type: number;
    /** A runnable query: it runs on it's own, and as an item of a driver's `batch` */
    readonly dialect: 'pg';
    readonly result: number;
  };
  private dialect;
  protected session: PgSession;
  private static buildCount;
  constructor(countConfig: {
    source: PgTable | PgViewBase | SQL | SQLWrapper;
    filters?: SQL<unknown>;
    dialect: PgDialect;
    session: PgSession;
  });
  private executableSql;
  protected build(): Query;
  /**
   * Runs the query and returns a Promise of the result, with values for any `sql.placeholder()` it contains.
   *
   * Eager: the query is sent as soon as `execute` is called, whether or not the Promise is awaited. The builder
   * itself is lazy: awaiting it runs it the same way, and passing it to a batch runs it there instead.
   */
  execute(placeholderValues?: Record<string, unknown>): QueryRuntimeKind<TRuntime, number>['execute'];
}
//#endregion
export { PgCountBuilder };