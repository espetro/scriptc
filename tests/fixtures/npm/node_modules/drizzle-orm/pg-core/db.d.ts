import { SelectedFields } from "./query-builders/select.types.js";
import { PgColumn } from "./columns/common.js";
import { PgTable } from "./table.js";
import { PgViewBase } from "./view-base.js";
import { WithBuilder } from "./subquery.js";
import { PgMaterializedView } from "./view.js";
import { PgDialect } from "./dialect.js";
import { PgQueryResultHKT, PgSession } from "./session.js";
import { PgProcedure } from "./procedure.js";
import { NoDuplicateColumns } from "./query-builders/insert.js";
import { entityKind } from "../entity.js";
import { DrizzleTypeError, IsNever, JoinUnion } from "../utils.js";
import { SQL, SQLWrapper } from "../sql/sql.js";
import { WithSubquery } from "../subquery.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
//#region src/pg-core/db.d.ts
/** The column list of `insert(table, ...columns)`: it must name every required column */
type PgInsertColumns<TColumnList extends unknown[], TRequiredKeys extends string> = TColumnList extends [] ? [] : IsNever<TRequiredKeys> extends true ? TColumnList & NoDuplicateColumns<TColumnList> : [TRequiredKeys] extends [TColumnList[number]] ? TColumnList & NoDuplicateColumns<TColumnList> : DrizzleTypeError<`Column selection is missing following required columns: ${JoinUnion<`"${Exclude<TRequiredKeys, TColumnList[number]>}"`, ', '>}`>[];
/**
 * A database of either runtime. it's methods are written once, over the runtime's {@link PgDatabaseBuilders}: each
 * runtime's database narrows their types to it's own builders (`PgAsyncDatabase`, `PgEffectDatabase`)
 */
declare abstract class PgDatabase<TQueryResult extends PgQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> {
  readonly tagged: boolean;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  readonly _: {
    readonly relations: TRelations;
    readonly session: PgSession;
  };
  query: unknown;
  constructor(
  /** @internal The runtime's builders */
  builders: PgDatabaseBuilders,
  /** @internal */
  dialect: PgDialect,
  /** @internal */
  session: PgSession, relations: TRelations, parseRqbJson?: boolean, tagged?: boolean);
  /**
   * Creates a subquery that defines a temporary named result set as a CTE.
   *
   * It is useful for breaking down complex queries into simpler parts and for reusing the result set in subsequent parts of the query.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#with-clause}
   *
   * @param alias The alias for the subquery.
   *
   * Failure to provide an alias will result in a DrizzleTypeError, preventing the subquery from being referenced in other queries.
   *
   * @example
   *
   * ```ts
   * // Create a subquery with alias 'sq' and use it in the select query
   * const sq = db.$with('sq').as(db.select().from(users).where(eq(users.id, 42)));
   *
   * const result = await db.with(sq).select().from(sq);
   * ```
   *
   * To select arbitrary SQL values as fields in a CTE and reference them in other CTEs or in the main query, you need to add aliases to them:
   *
   * ```ts
   * // Select an arbitrary SQL value as a field in a CTE and reference it in the main query
   * const sq = db.$with('sq').as(db.select({
   *   name: sql<string>`upper(${users.name})`.as('name'),
   * })
   * .from(users));
   *
   * const result = await db.with(sq).select({ name: sq.name }).from(sq);
   * ```
   */
  $with: WithBuilder;
  $count(source: PgTable | PgViewBase | SQL | SQLWrapper, filters?: SQL<unknown>): unknown;
  with(...queries: WithSubquery[]): unknown;
  select(fields?: SelectedFields): unknown;
  selectDistinct(fields?: SelectedFields): unknown;
  selectDistinctOn(on: (PgColumn | SQLWrapper)[], fields?: SelectedFields): unknown;
  update(table: PgTable): unknown;
  insert(table: PgTable, ...columns: string[]): unknown;
  delete(table: PgTable): unknown;
  refreshMaterializedView(view: PgMaterializedView): unknown;
  execute(query: SQLWrapper | string, mode?: 'raw' | 'objects' | 'arrays' | undefined): unknown;
  call(procedure: PgProcedure<any, any>, ...args: unknown[]): unknown;
  private buildSelect;
  private buildUpdate;
  private buildInsert;
  private buildDelete;
}
//#endregion
export { PgDatabase, PgInsertColumns };