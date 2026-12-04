import { entityKind } from "../../entity.js";
import { Simplify } from "../../utils.js";
import { Query } from "../../sql/sql.js";
import { Logger } from "../../logger.js";
import { AnyRelations } from "../../relations.js";
import { PgDialect } from "../../pg-core/dialect.js";
import { PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../../pg-core/async/session.js";
import { PgQueryResultHKT, PgRawRow, PgTransactionConfig, PreparedQueryConfig } from "../../pg-core/session.js";
import { QueryResult, ShapeSpec } from "#postgres";
import { AuroraClient } from "#postgres/aurora";
//#region src/postgres/aurora/session.d.ts
type PostgresAuroraClient = AuroraClient;
interface PostgresAuroraSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
declare class PostgresAuroraSession<TRelations extends AnyRelations> extends PgAsyncSession<PostgresAuroraQueryResultHKT, TRelations> {
  private client;
  private relations;
  private options;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: PostgresAuroraClient, dialect: PgDialect, relations: TRelations, options?: PostgresAuroraSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', _name: string | boolean, mapper: ((rows: any[]) => any) | undefined, shape?: ShapeSpec): PgAsyncPreparedQuery<T>;
  transaction<T>(transaction: (tx: PostgresAuroraTransaction<TRelations>) => Promise<T>, config?: PgTransactionConfig | undefined): Promise<T>;
}
declare class PostgresAuroraTransaction<TRelations extends AnyRelations> extends PgAsyncTransaction<PostgresAuroraQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  transaction<T>(transaction: (tx: PostgresAuroraTransaction<TRelations>) => Promise<T>): Promise<T>;
}
type PostgresAuroraQueryResult<T> = Omit<QueryResult<T>, 'metrics' | 'debug'>;
interface PostgresAuroraQueryResultHKT extends PgQueryResultHKT {
  type: Simplify<Omit<QueryResult<PgRawRow<this['row']>>, 'metrics' | 'debug'>>;
}
//#endregion
export { PostgresAuroraClient, PostgresAuroraQueryResult, PostgresAuroraQueryResultHKT, PostgresAuroraSession, PostgresAuroraSessionOptions, PostgresAuroraTransaction };