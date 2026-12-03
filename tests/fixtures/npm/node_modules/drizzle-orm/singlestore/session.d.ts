import { entityKind } from "../entity.js";
import { Assume } from "../utils.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { AnyRelations } from "../relations.js";
import { Connection, FieldPacket, Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { SingleStoreDialect } from "../singlestore-core/dialect.js";
import { TypeCastFunction } from "../mysql2/type-cast.js";
import { AnySingleStoreMapper, PreparedQueryKind, SingleStorePreparedQuery, SingleStorePreparedQueryConfig, SingleStorePreparedQueryHKT, SingleStoreQueryResultHKT, SingleStoreSession, SingleStoreTransaction, SingleStoreTransactionConfig } from "../singlestore-core/session.js";
//#region src/singlestore/session.d.ts
/** SingleStore is reached through the `mysql2` client, and its results are decoded the same way as MySQL's */
declare const makeSingleStoreRawTextTypeCast: (client?: unknown) => TypeCastFunction;
type SingleStoreDriverClient = Pool | Connection;
type SingleStoreRawQueryResult = [ResultSetHeader, undefined];
type SingleStoreRawExecuteResult = SingleStoreRawQueryResult | [RowDataPacket[], FieldPacket[]] | [(ResultSetHeader | RowDataPacket[])[], (FieldPacket[] | undefined)[]];
interface SingleStoreDriverSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
declare class SingleStoreDriverSession<TRelations extends AnyRelations> extends SingleStoreSession<SingleStoreDriverQueryResultHKT, SingleStoreDriverPreparedQueryHKT, TRelations> {
  private client;
  private relations;
  private options;
  static readonly [entityKind]: string;
  private logger;
  private rawTextTypeCast;
  constructor(client: SingleStoreDriverClient, dialect: SingleStoreDialect, relations: TRelations, options: SingleStoreDriverSessionOptions);
  prepareQuery<T extends SingleStorePreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw', mapper?: AnySingleStoreMapper): PreparedQueryKind<SingleStoreDriverPreparedQueryHKT, T>;
  transaction<T>(transaction: (tx: SingleStoreDriverTransaction<TRelations>) => Promise<T>, config?: SingleStoreTransactionConfig): Promise<T>;
}
declare class SingleStoreDriverTransaction<TRelations extends AnyRelations> extends SingleStoreTransaction<SingleStoreDriverQueryResultHKT, SingleStoreDriverPreparedQueryHKT, TRelations> {
  static readonly [entityKind]: string;
  transaction<T>(transaction: (tx: SingleStoreDriverTransaction<TRelations>) => Promise<T>): Promise<T>;
}
interface SingleStoreDriverQueryResultHKT extends SingleStoreQueryResultHKT {
  type: [this['row']] extends [never] ? SingleStoreRawQueryResult : [this['row']] extends ['unknown'] ? SingleStoreRawExecuteResult : [this['row'][], FieldPacket[]];
}
interface SingleStoreDriverPreparedQueryHKT extends SingleStorePreparedQueryHKT {
  type: SingleStorePreparedQuery<Assume<this['config'], SingleStorePreparedQueryConfig>>;
}
//#endregion
export { SingleStoreDriverClient, SingleStoreDriverPreparedQueryHKT, SingleStoreDriverQueryResultHKT, SingleStoreDriverSession, SingleStoreDriverSessionOptions, SingleStoreDriverTransaction, SingleStoreRawExecuteResult, SingleStoreRawQueryResult, makeSingleStoreRawTextTypeCast };