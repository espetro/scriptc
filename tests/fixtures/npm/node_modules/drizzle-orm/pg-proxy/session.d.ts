import { RemoteCallback } from "./driver.js";
import { entityKind } from "../entity.js";
import { Assume } from "../utils.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { AnyRelations } from "../relations.js";
import { PgDialect } from "../pg-core/dialect.js";
import { PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../pg-core/async/session.js";
import { PgQueryResultHKT, PgRawRow, PgTransactionConfig, PreparedQueryConfig } from "../pg-core/session.js";
//#region src/pg-proxy/session.d.ts
interface PgRemoteSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
declare class PgRemoteSession<TRelations extends AnyRelations> extends PgAsyncSession<PgRemoteQueryResultHKT, TRelations> {
  private client;
  private relations;
  private options;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: RemoteCallback, dialect: PgDialect, relations: TRelations, options?: PgRemoteSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', _name: string | boolean, mapper: ((rows: any[]) => any) | undefined): PgAsyncPreparedQuery<T>;
  transaction<T>(_transaction: (tx: PgAsyncTransaction<PgRemoteQueryResultHKT, TRelations>) => Promise<T>, _config?: PgTransactionConfig): Promise<T>;
}
interface PgRemoteQueryResultHKT extends PgQueryResultHKT {
  type: [this['row']] extends [never] ? [] : Assume<PgRawRow<this['row']>, {
    [column: string]: any;
  }>[];
}
//#endregion
export { PgRemoteQueryResultHKT, PgRemoteSession, PgRemoteSessionOptions };