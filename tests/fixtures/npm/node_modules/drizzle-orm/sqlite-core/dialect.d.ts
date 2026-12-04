import { SQLiteSelectConfig, SelectedFieldsOrdered } from "./query-builders/select.types.js";
import { entityKind } from "../entity.js";
import { RowsMapperGenerator, UpdateSet } from "../utils.js";
import { CodecsCollection } from "../codecs.js";
import { Query, SQL } from "../sql/sql.js";
import { SQLiteCodecs, SQLiteType } from "./codecs.js";
import { BuildRelationalQueryConfig, BuildRelationalQueryResult, DBQueryConfig, RelationalRowsMapperGenerator } from "../relations.js";
import { SQLiteTable } from "./table.js";
import { SQLiteDeleteConfig, SQLiteInsertConfig, SQLiteUpdateConfig } from "./query-builders/index.js";
//#region src/sqlite-core/dialect.d.ts
interface SQLiteDialectConfig {
  codecs?: SQLiteCodecs;
  useJitMappers?: boolean;
}
interface SQLiteBuildRelationalQueryConfig extends Omit<BuildRelationalQueryConfig<DBQueryConfig<'many'>>, 'strategy'> {
  jsonb: SQL;
}
declare class SQLiteDialect {
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  readonly codecs: CodecsCollection<SQLiteType>;
  readonly mapperGenerators: {
    rows: RowsMapperGenerator;
    relationalRows: RelationalRowsMapperGenerator;
  };
  constructor(config?: SQLiteDialectConfig);
  escapeName(name: string): string;
  escapeParam(_num: number): string;
  escapeString(str: string): string;
  private buildWithCTE;
  buildDeleteQuery({ table, where, returning, withList, limit, orderBy }: SQLiteDeleteConfig): SQL;
  buildUpdateSet(table: SQLiteTable, set: UpdateSet): SQL;
  buildUpdateQuery({ table, set, where, returning, withList, joins, from, limit, orderBy }: SQLiteUpdateConfig): SQL;
  /**
   * Builds selection SQL with provided fields/expressions
   *
   * Examples:
   *
   * `select <selection> from`
   *
   * `insert ... returning <selection>`
   *
   * If `isSingleTable` is true, then columns won't be prefixed with table name
   */
  private buildSelection;
  private buildJoins;
  private buildLimit;
  private buildOrderBy;
  private buildFromTable;
  buildSelectQuery({ withList, fields, fieldsFlat, where, having, table, joins, orderBy, groupBy, limit, offset, distinct, setOperators }: SQLiteSelectConfig): SQL;
  buildSetOperations(leftSelect: SQL, outputSelection: SelectedFieldsOrdered, setOperators: SQLiteSelectConfig['setOperators']): SQL;
  buildSetOperationQuery({ leftSelect, setOperator: { type, isAll, rightSelect, limit, orderBy, offset } }: {
    leftSelect: SQL;
    setOperator: SQLiteSelectConfig['setOperators'][number];
  }): SQL;
  buildInsertQuery({ table, values: valuesOrSelect, onConflict, returning, withList, select, columnList }: SQLiteInsertConfig): SQL;
  sqlToQuery(sql: SQL, invokeSource?: 'indexes' | undefined): Query;
  buildRelationalQuery(config: Omit<SQLiteBuildRelationalQueryConfig, 'through'>): BuildRelationalQueryResult;
  private collectRelationalQuery;
}
//#endregion
export { SQLiteBuildRelationalQueryConfig, SQLiteDialect, SQLiteDialectConfig };