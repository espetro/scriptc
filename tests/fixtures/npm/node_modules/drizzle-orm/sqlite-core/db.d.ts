import { SQLiteViewBase } from "./view-base.js";
import { SelectedFields } from "./query-builders/select.types.js";
import { SQLiteTable } from "./table.js";
import { SQLiteDialect } from "./dialect.js";
import { SQLiteSession } from "./session.js";
import { WithBuilder } from "./subquery.js";
import { entityKind } from "../entity.js";
import { SQL, SQLWrapper } from "../sql/sql.js";
import { WithSubquery } from "../subquery.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
//#region src/sqlite-core/db.d.ts
/**
 * A database of every runtime. it's methods are written once, over the runtime's {@link SQLiteDatabaseBuilders}: each
 * runtime's database narrows their types to it's own builders (`SQLiteAsyncDatabase`, `SQLiteEffectDatabase`)
 */
declare abstract class SQLiteDatabase<TRunResult, TRelations extends AnyRelations = EmptyRelations> {
  readonly forbidJsonb?: boolean | undefined;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  readonly _: {
    readonly relations: TRelations;
    readonly session: SQLiteSession<any, any>;
  };
  query: unknown;
  constructor(
  /** @internal The runtime's builders */
  builders: SQLiteDatabaseBuilders,
  /** What the relational queries run as: `'sync'`, `'async'`, or `undefined` for Effects */
  resultKind: 'sync' | 'async' | undefined,
  /** @internal */
  dialect: SQLiteDialect,
  /** @internal */
  session: SQLiteSession<any, any>, relations: TRelations, forbidJsonb?: boolean | undefined);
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
  $count(source: SQLiteTable | SQLiteViewBase | SQL | SQLWrapper, filters?: SQL<unknown>): unknown;
  with(...queries: WithSubquery[]): unknown;
  select(fields?: SelectedFields): unknown;
  selectDistinct(fields?: SelectedFields): unknown;
  update(table: SQLiteTable): unknown;
  insert(into: SQLiteTable, ...columns: string[]): unknown;
  delete(from: SQLiteTable): unknown;
  run(query: SQLWrapper | string): unknown;
  all(query: SQLWrapper | string, mode?: 'arrays' | 'objects' | undefined): unknown;
  get(query: SQLWrapper | string, mode?: 'arrays' | 'objects' | undefined): unknown;
  values(query: SQLWrapper | string): unknown;
  private rawQuery;
  private buildSelect;
  private buildUpdate;
  private buildInsert;
  private buildDelete;
}
//#endregion
export { SQLiteDatabase };