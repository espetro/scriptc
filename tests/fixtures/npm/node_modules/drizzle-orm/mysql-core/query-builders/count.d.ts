import { MySqlViewBase } from "../view-base.js";
import { MySqlTable } from "../table.js";
import { MySqlDialect } from "../dialect.js";
import { MySqlRuntimeHKT, MySqlRuntimeKind, MySqlSession } from "../session.js";
import { entityKind } from "../../entity.js";
import { Query, SQL, SQLWrapper } from "../../sql/sql.js";
//#region src/mysql-core/query-builders/count.d.ts
declare class MySqlCountBuilder<TRuntime extends MySqlRuntimeHKT = MySqlRuntimeHKT> extends SQL<number> implements SQLWrapper<number> {
  protected countConfig: {
    source: MySqlTable | MySqlViewBase | SQL | SQLWrapper;
    filters?: SQL<unknown>;
    dialect: MySqlDialect;
    session: MySqlSession;
  };
  static readonly [entityKind]: string;
  private dialect;
  protected session: MySqlSession;
  private static buildCount;
  constructor(countConfig: {
    source: MySqlTable | MySqlViewBase | SQL | SQLWrapper;
    filters?: SQL<unknown>;
    dialect: MySqlDialect;
    session: MySqlSession;
  });
  private executableSql;
  protected build(): Query;
  /**
   * Runs the query and returns a Promise of the result, with values for any `sql.placeholder()` it contains.
   *
   * Eager: the query is sent as soon as `execute` is called, whether or not the Promise is awaited. The builder
   * itself is lazy: awaiting it runs it the same way.
   */
  execute(placeholderValues?: Record<string, unknown>): MySqlRuntimeKind<TRuntime, number>['execute'];
}
//#endregion
export { MySqlCountBuilder };