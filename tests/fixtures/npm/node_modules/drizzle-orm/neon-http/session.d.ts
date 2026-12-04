import { entityKind } from "../entity.js";
import { NeonAuthToken } from "../utils.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { AnyRelations } from "../relations.js";
import { PgDialect } from "../pg-core/dialect.js";
import { PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../pg-core/async/session.js";
import { FullQueryResults, NeonQueryFunction } from "@neondatabase/serverless";
import { PgQueryResultHKT, PgRawRow, PgTransactionConfig, PreparedQueryConfig } from "../pg-core/session.js";
import { BatchItem } from "../batch.js";
//#region src/neon-http/session.d.ts
type NeonHttpClient = NeonQueryFunction<any, any>;
/**
 * Per-query `types` returning `pgRawTextOids` as text for codecs to decode, other types through the client's default
 * parsers. Applied to queries decoded by codecs (queries with a mapper, but not `call` ones), proxy servers apply them
 * to such queries as well.
 * Typed as `{}` to be spread into query options: `@neondatabase/serverless` reads per-query `types` since `0.10`, but only
 * declares it since `1.0`
 */
declare const neonHttpRawTextTypes: {};
interface NeonHttpSessionOptions {
  logger?: Logger;
  authToken?: NeonAuthToken;
  paramsInErrors?: boolean;
}
declare class NeonHttpSession<TRelations extends AnyRelations> extends PgAsyncSession<NeonHttpQueryResultHKT, TRelations> {
  private relations;
  readonly options: NeonHttpSessionOptions;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: NeonHttpClient, dialect: PgDialect, relations: AnyRelations, options?: NeonHttpSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', _name: string | boolean, mapper: ((rows: any[]) => any) | undefined): PgAsyncPreparedQuery<T>;
  batch<U extends BatchItem<'pg'>, T extends Readonly<[U, ...U[]]>>(queries: T): Promise<any>;
  transaction<T>(_transaction: (tx: PgAsyncTransaction<NeonHttpQueryResultHKT, TRelations>) => Promise<T>, _config?: PgTransactionConfig): Promise<T>;
}
type NeonHttpQueryResult<T> = Omit<FullQueryResults<false>, 'rows'> & {
  rows: T[];
};
interface NeonHttpQueryResultHKT extends PgQueryResultHKT {
  type: NeonHttpQueryResult<PgRawRow<this['row']>>;
}
//#endregion
export { NeonHttpClient, NeonHttpQueryResult, NeonHttpQueryResultHKT, NeonHttpSession, NeonHttpSessionOptions, neonHttpRawTextTypes };