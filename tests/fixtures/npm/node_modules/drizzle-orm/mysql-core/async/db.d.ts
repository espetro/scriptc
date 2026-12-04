import { MySqlViewBase } from "../view-base.js";
import { MySqlTable } from "../table.js";
import { SelectedFields } from "../query-builders/select.types.js";
import { MySqlUpdateBuilder } from "../query-builders/update.js";
import { MySqlInsertBuilder, NoDuplicateColumns } from "../query-builders/insert.js";
import { MySqlDialect } from "../dialect.js";
import { MySqlQueryResultHKT, MySqlQueryResultKind, MySqlTransactionConfig } from "../session.js";
import { MySqlDatabase } from "../db.js";
import "../query-builders/index.js";
import { RelationalQueryBuilder } from "../query-builders/query.js";
import { MySqlAsyncDeleteBase } from "./delete.js";
import { MySqlAsyncInsertHKT } from "./insert.js";
import { MySqlAsyncRelationalQueryHKT } from "./query.js";
import { MySqlAsyncRaw } from "./raw.js";
import { MySqlAsyncSelectBuilder } from "./select.js";
import { MySqlAsyncUpdateHKT } from "./update.js";
import { MySqlAsyncSession, MySqlAsyncTransaction } from "./session.js";
import { MySqlAsyncCountBuilder } from "./count.js";
import { InferInsertModel, RequiredInsertKeys } from "../../table.js";
import { entityKind } from "../../entity.js";
import { DrizzleTypeError, IsNever, JoinUnion } from "../../utils.js";
import { SQL, SQLWrapper } from "../../sql/sql.js";
import { WithSubquery } from "../../subquery.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
//#region src/mysql-core/async/db.d.ts
/** The query builders of {@link MySqlAsyncDatabase.with}: they run with it's CTEs */
type MySqlAsyncWithBuilders<TQueryResult extends MySqlQueryResultHKT> = Pick<MySqlAsyncDatabase<TQueryResult, any>, 'select' | 'selectDistinct' | 'update' | 'delete'>;
interface MySqlAsyncDatabase<TQueryResult extends MySqlQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> {
  query: { [K in keyof TRelations]: RelationalQueryBuilder<TRelations, TRelations[K], MySqlAsyncRelationalQueryHKT>; };
  $count(source: MySqlTable | MySqlViewBase | SQL | SQLWrapper, filters?: SQL<unknown>): MySqlAsyncCountBuilder;
  /**
   * Incorporates a previously defined CTE (using `$with`) into the main query.
   *
   * This method allows the main query to reference a temporary named result set.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#with-clause}
   *
   * @param queries The CTEs to incorporate into the main query.
   *
   * @example
   *
   * ```ts
   * // Define a subquery 'sq' as a CTE using $with
   * const sq = db.$with('sq').as(db.select().from(users).where(eq(users.id, 42)));
   *
   * // Incorporate the CTE 'sq' into the main query and select from it
   * const result = await db.with(sq).select().from(sq);
   * ```
   */
  with(...queries: WithSubquery[]): MySqlAsyncWithBuilders<TQueryResult>;
  /**
   * Creates a select query.
   *
   * Calling this method with no arguments will select all columns from the table. Pass a selection object to specify the columns you want to select.
   *
   * Use `.from()` method to specify which table to select from.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select}
   *
   * @param fields The selection object.
   *
   * @example
   *
   * ```ts
   * // Select all columns and all rows from the 'cars' table
   * const allCars: Car[] = await db.select().from(cars);
   *
   * // Select specific columns and all rows from the 'cars' table
   * const carsIdsAndBrands: { id: number; brand: string }[] = await db.select({
   *   id: cars.id,
   *   brand: cars.brand
   * })
   *   .from(cars);
   * ```
   *
   * Like in SQL, you can use arbitrary expressions as selection fields, not just table columns:
   *
   * ```ts
   * // Select specific columns along with expression and all rows from the 'cars' table
   * const carsIdsAndLowerNames: { id: number; lowerBrand: string }[] = await db.select({
   *   id: cars.id,
   *   lowerBrand: sql<string>`lower(${cars.brand})`,
   * })
   *   .from(cars);
   * ```
   */
  select(): MySqlAsyncSelectBuilder<undefined>;
  select<TSelection extends SelectedFields>(fields: TSelection): MySqlAsyncSelectBuilder<TSelection>;
  /**
   * Adds `distinct` expression to the select query.
   *
   * Calling this method will return only unique values. When multiple columns are selected, it returns rows with unique combinations of values in these columns.
   *
   * Use `.from()` method to specify which table to select from.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#distinct}
   *
   * @param fields The selection object.
   *
   * @example
   * ```ts
   * // Select all unique rows from the 'cars' table
   * await db.selectDistinct()
   *   .from(cars)
   *   .orderBy(cars.id, cars.brand, cars.color);
   *
   * // Select all unique brands from the 'cars' table
   * await db.selectDistinct({ brand: cars.brand })
   *   .from(cars)
   *   .orderBy(cars.brand);
   * ```
   */
  selectDistinct(): MySqlAsyncSelectBuilder<undefined>;
  selectDistinct<TSelection extends SelectedFields>(fields: TSelection): MySqlAsyncSelectBuilder<TSelection>;
  /**
   * Creates an update query.
   *
   * Calling this method without `.where()` clause will update all rows in a table. The `.where()` clause specifies which rows should be updated.
   *
   * Use `.set()` method to specify which values to update.
   *
   * See docs: {@link https://orm.drizzle.team/docs/update}
   *
   * @param table The table to update.
   *
   * @example
   *
   * ```ts
   * // Update all rows in the 'cars' table
   * await db.update(cars).set({ color: 'red' });
   *
   * // Update rows with filters and conditions
   * await db.update(cars).set({ color: 'red' }).where(eq(cars.brand, 'BMW'));
   * ```
   */
  update<TTable extends MySqlTable>(table: TTable): MySqlUpdateBuilder<TTable, TQueryResult, MySqlAsyncUpdateHKT>;
  /**
   * Creates an insert query.
   *
   * Calling this method will create new rows in a table. Use `.values()` method to specify which values to insert.
   *
   * See docs: {@link https://orm.drizzle.team/docs/insert}
   *
   * @param table The table to insert into.
   *
   * @example
   *
   * ```ts
   * // Insert one row
   * await db.insert(cars).values({ brand: 'BMW' });
   *
   * // Insert multiple rows
   * await db.insert(cars).values([{ brand: 'BMW' }, { brand: 'Porsche' }]);
   *
   * // Insert only selected columns
   * await db.insert(cars, 'brand', 'productionYear').values([{ brand: 'BMW', productionYear: 1995 }, { brand: 'Porsche', productionYear: 1989 }]);
   * ```
   */
  insert<TTable extends MySqlTable, TColumnList extends (keyof InferInsertModel<TTable>)[] = [], TRequiredKeys extends string = RequiredInsertKeys<TTable>>(table: TTable, ...columns: TColumnList extends [] ? [] : IsNever<TRequiredKeys> extends true ? TColumnList & NoDuplicateColumns<TColumnList> : [TRequiredKeys] extends [TColumnList[number]] ? TColumnList & NoDuplicateColumns<TColumnList> : DrizzleTypeError<`Column selection is missing following required columns: ${JoinUnion<`"${Exclude<TRequiredKeys, TColumnList[number]>}"`, ', '>}`>[]): MySqlInsertBuilder<TTable, TQueryResult, TColumnList extends [] ? 'all' : TColumnList, MySqlAsyncInsertHKT>;
  /**
   * Creates a delete query.
   *
   * Calling this method without `.where()` clause will delete all rows in a table. The `.where()` clause specifies which rows should be deleted.
   *
   * See docs: {@link https://orm.drizzle.team/docs/delete}
   *
   * @param table The table to delete from.
   *
   * @example
   *
   * ```ts
   * // Delete all rows in the 'cars' table
   * await db.delete(cars);
   *
   * // Delete rows with filters and conditions
   * await db.delete(cars).where(eq(cars.color, 'green'));
   * ```
   */
  delete<TTable extends MySqlTable>(table: TTable): MySqlAsyncDeleteBase<TTable, TQueryResult>;
  /**
   * Executes raw SQL query, responding with rows as arrays of values
   *
   * Types assume single statement is executed per query
   *
   * @param query - SQL query to execute
   * @param mode - `'arrays'`
   *
   * @example
   * ```ts
   * // [number, string][]
   * const rows = await db.execute<[number, string]>(sql`select ${users.id}, ${users.name} from ${users}`, 'arrays');
   * ```
   */
  execute<TRow extends unknown[] = unknown[]>(query: SQLWrapper | string, mode: 'arrays'): MySqlAsyncRaw<TRow[]>;
  /**
   * Executes raw SQL query, responding with rows as objects
   *
   * Types assume single statement is executed per query
   *
   * @param query - SQL query to execute
   * @param mode - `'objects'`
   *
   * @example
   * ```ts
   * // { id: number; name: string }[]
   * const rows = await db.execute<{ id: number; name: string }>(sql`select ${users.id}, ${users.name} from ${users}`, 'objects');
   * ```
   */
  execute<TRow extends Record<string, any> = Record<string, unknown>>(query: SQLWrapper | string, mode: 'objects'): MySqlAsyncRaw<TRow[]>;
  /**
   * Executes raw SQL query, returning driver's raw response
   *
   * Row type argument defines the type of the response:
   * - `'unknown'` (default) - any response of the driver
   * - `never` - response of a statement that returns no rows
   * - object shape - response with rows of given shape
   *
   * Typed call assumes single statement is executed per query
   *
   * @param query - SQL query to execute
   * @param mode - `'raw'` (default)
   *
   * @example
   * ```ts
   * // Any response of the driver
   * const response = await db.execute(sql`select * from ${users}`);
   *
   * // Response of a statement that returns no rows
   * const updated = await db.execute<never>(sql`update ${users} set ${users.name} = ${'John'}`);
   *
   * // Response with rows of given shape
   * const selected = await db.execute<{ id: number; name: string }>(sql`select ${users.id}, ${users.name} from ${users}`);
   * ```
   */
  execute<TRow extends Record<string, any> | 'unknown' = 'unknown'>(query: SQLWrapper | string, mode?: 'raw' | undefined): MySqlAsyncRaw<MySqlQueryResultKind<TQueryResult, TRow>>;
}
declare class MySqlAsyncDatabase<TQueryResult extends MySqlQueryResultHKT, TRelations extends AnyRelations = EmptyRelations> extends MySqlDatabase<TQueryResult, TRelations> {
  static readonly [entityKind]: string;
  readonly _: {
    readonly relations: TRelations;
    readonly session: MySqlAsyncSession<TQueryResult, TRelations>;
  };
  constructor(
  /** @internal */
  dialect: MySqlDialect,
  /** @internal */
  session: MySqlAsyncSession<any, any>, relations: TRelations);
  transaction<T>(transaction: (tx: MySqlAsyncTransaction<TQueryResult, TRelations>, config?: MySqlTransactionConfig) => Promise<T>, config?: MySqlTransactionConfig): Promise<T>;
}
type MySQLWithReplicas<Q> = Q & {
  $replica: Q;
  /**
   * @deprecated `withReplicas` db now defaults to using primary
   *
   * Use `db.$replica` to redirect query to replica
   */
  $primary: Q;
  $replicas: Q[];
};
declare const withReplicas: <HKT extends MySqlQueryResultHKT, TRelations extends AnyRelations, Q extends MySqlAsyncDatabase<HKT, TRelations>>(primary: Q, replicas: [Q, ...Q[]], getReplica?: (replicas: Q[]) => Q) => MySQLWithReplicas<Q>;
//#endregion
export { MySQLWithReplicas, MySqlAsyncDatabase, MySqlAsyncWithBuilders, withReplicas };