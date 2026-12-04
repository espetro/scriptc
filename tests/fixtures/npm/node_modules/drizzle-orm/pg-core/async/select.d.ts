import { PgSelectBase, PgSelectBuilder } from "../query-builders/select.js";
import { PgSelectHKTBase, SelectedFields } from "../query-builders/select.types.js";
import { PreparedQueryConfig } from "../session.js";
import { PgAsyncPreparedQuery, PgAsyncRuntimeHKT, PgAsyncSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { Assume } from "../../utils.js";
import { ColumnsSelection } from "../../sql/sql.js";
import { QueryPromise } from "../../query-promise.js";
import { BuildSubquerySelection, JoinNullability, SelectMode, SelectResult } from "../../query-builders/select.types.js";
//#region src/pg-core/async/select.d.ts
type PgAsyncSelectPrepare<T extends AnyPgAsyncSelect> = PgAsyncPreparedQuery<PreparedQueryConfig & {
  execute: T['_']['result'];
}>;
type PgAsyncSelectBuilder<TSelection extends SelectedFields | undefined> = PgSelectBuilder<TSelection, PgAsyncSelectHKT>;
type PgAsyncSelect<TTableName extends string | undefined = string | undefined, TSelection extends ColumnsSelection = Record<string, any>, TSelectMode extends SelectMode = SelectMode, TNullabilityMap extends Record<string, JoinNullability> = Record<string, JoinNullability>> = PgAsyncSelectBase<TTableName, TSelection, TSelectMode, TNullabilityMap, true, never>;
interface PgAsyncSelectHKT extends PgSelectHKTBase {
  runtime: PgAsyncRuntimeHKT;
  _type: PgAsyncSelectBase<this['tableName'], Assume<this['selection'], ColumnsSelection>, this['selectMode'], Assume<this['nullabilityMap'], Record<string, JoinNullability>>, this['dynamic'], this['excludedMethods'], Assume<this['result'], any[]>, Assume<this['selectedFields'], ColumnsSelection>>;
}
interface PgAsyncSelectBase<TTableName extends string | undefined, TSelection extends ColumnsSelection | undefined, TSelectMode extends SelectMode, TNullabilityMap extends Record<string, JoinNullability> = TTableName extends string ? Record<TTableName, 'not-null'> : {}, TDynamic extends boolean = false, TExcludedMethods extends string = never, TResult extends any[] = SelectResult<TSelection, TSelectMode, TNullabilityMap>[], TSelectedFields extends ColumnsSelection = BuildSubquerySelection<Assume<TSelection, ColumnsSelection>, TNullabilityMap>> extends QueryPromise<TResult> {}
declare class PgAsyncSelectBase<TTableName extends string | undefined, TSelection extends ColumnsSelection | undefined, TSelectMode extends SelectMode, TNullabilityMap extends Record<string, JoinNullability> = TTableName extends string ? Record<TTableName, 'not-null'> : {}, TDynamic extends boolean = false, TExcludedMethods extends string = never, TResult extends any[] = SelectResult<TSelection, TSelectMode, TNullabilityMap>[], TSelectedFields extends ColumnsSelection = BuildSubquerySelection<Assume<TSelection, ColumnsSelection>, TNullabilityMap>> extends PgSelectBase<PgAsyncSelectHKT, TTableName, TSelection, TSelectMode, TNullabilityMap, TDynamic, TExcludedMethods, TResult, TSelectedFields> {
  static readonly [entityKind]: string;
  protected session: PgAsyncSession;
}
type AnyPgAsyncSelect = PgAsyncSelectBase<any, any, any, any, any, any, any, any>;
//#endregion
export { AnyPgAsyncSelect, PgAsyncSelect, PgAsyncSelectBase, PgAsyncSelectBuilder, PgAsyncSelectHKT, PgAsyncSelectPrepare };