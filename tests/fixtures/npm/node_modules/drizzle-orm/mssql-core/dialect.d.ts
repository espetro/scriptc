import { MsSqlCodecs, MsSqlType } from "./codecs.js";
import { MsSqlDeleteConfig } from "./query-builders/delete.js";
import { MsSqlInsertConfig } from "./query-builders/insert.js";
import { MsSqlUpdateConfig } from "./query-builders/update.js";
import { MsSqlTable } from "./table.js";
import { MsSqlSession } from "./session.js";
import { MsSqlSelectConfig } from "./query-builders/select.types.js";
import { entityKind } from "../entity.js";
import { RowsMapperGenerator, UpdateSet } from "../utils.js";
import { CodecsCollection } from "../codecs.js";
import { Query, SQL } from "../sql/sql.js";
import { MigrationConfig, MigrationMeta, MigratorInitFailResponse } from "../migrator.js";
import { BuildRelationalQueryConfig, BuildRelationalQueryResult, RelationalRowsMapperGenerator } from "../relations.js";
//#region src/mssql-core/dialect.d.ts
interface MsSqlDialectConfig {
  useJitMappers?: boolean;
  codecs?: MsSqlCodecs;
}
declare class MsSqlDialect {
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  readonly codecs: CodecsCollection<MsSqlType>;
  readonly mapperGenerators: {
    rows: RowsMapperGenerator;
    relationalRows: RelationalRowsMapperGenerator;
  };
  constructor(config?: MsSqlDialectConfig);
  migrate(migrations: MigrationMeta[], session: MsSqlSession, config: MigrationConfig): Promise<void | MigratorInitFailResponse>;
  escapeName(name: string): string;
  escapeParam(_num: number): string;
  escapeString(str: string): string;
  private buildWithCTE;
  buildDeleteQuery({ table, where, output }: MsSqlDeleteConfig): SQL;
  buildUpdateSet(table: MsSqlTable, set: UpdateSet): SQL;
  buildUpdateQuery({ table, set, where, output }: MsSqlUpdateConfig): SQL;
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
  private buildSelectionOutput;
  buildSelectQuery({ withList, fieldsFlat, where, having, table, joins, orderBy, groupBy, fetch, for: _for, top, offset, distinct, setOperators }: MsSqlSelectConfig): SQL;
  buildSetOperations(leftSelect: SQL, setOperators: MsSqlSelectConfig['setOperators']): SQL;
  buildSetOperationTail({ orderBy, offset, fetch }: MsSqlSelectConfig['setOperators'][number]): SQL | undefined;
  buildSetOperationQuery({ leftSelect, setOperator }: {
    leftSelect: SQL;
    setOperator: MsSqlSelectConfig['setOperators'][number];
  }): SQL;
  buildInsertQuery({ table, values: valuesOrSelect, output, columnList, select }: MsSqlInsertConfig): SQL;
  sqlToQuery(sql: SQL, invokeSource?: 'indexes' | 'mssql-check' | 'mssql-view-with-schemabinding'): Query;
  buildRelationalQuery(config: Omit<BuildRelationalQueryConfig, 'through'>): BuildRelationalQueryResult;
  private collectRelationalQuery;
}
//#endregion
export { MsSqlDialect, MsSqlDialectConfig };