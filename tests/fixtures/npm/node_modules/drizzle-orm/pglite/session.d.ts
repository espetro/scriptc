import { entityKind } from "../entity.js";
import { Assume } from "../utils.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { AnyRelations } from "../relations.js";
import { PgDialect } from "../pg-core/dialect.js";
import { PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../pg-core/async/session.js";
import { PgQueryResultHKT, PgRawRow, PgTransactionConfig, PreparedQueryConfig } from "../pg-core/session.js";
import { PGlite, ParserOptions, Results, Row, Transaction } from "@electric-sql/pglite";
//#region src/pglite/session.d.ts
declare const pgliteRawTextParsers: ParserOptions;
type PgliteClient = PGlite;
interface PgliteSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
declare class PgliteSession<TRelations extends AnyRelations> extends PgAsyncSession<PgliteQueryResultHKT, TRelations> {
  private client;
  private relations;
  private options;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: PgliteClient | Transaction, dialect: PgDialect, relations: TRelations, options?: PgliteSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', _name: string | boolean, mapper: ((rows: any[]) => any) | undefined): PgAsyncPreparedQuery<T>;
  transaction<T>(transaction: (tx: PgliteTransaction<TRelations>) => Promise<T>, config?: PgTransactionConfig | undefined): Promise<T>;
}
declare class PgliteTransaction<TRelations extends AnyRelations> extends PgAsyncTransaction<PgliteQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  transaction<T>(transaction: (tx: PgliteTransaction<TRelations>) => Promise<T>): Promise<T>;
}
interface PgliteQueryResultHKT extends PgQueryResultHKT {
  type: Results<Assume<PgRawRow<this['row']>, Row>>;
}
//#endregion
export { PgliteClient, PgliteQueryResultHKT, PgliteSession, PgliteSessionOptions, PgliteTransaction, pgliteRawTextParsers };