import { MySqlRelationalQuery, MySqlRelationalQueryHKTBase } from "../query-builders/query.js";
import { MySqlEffectRuntimeHKT, MySqlEffectSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { QueryEffectHKTBase } from "../../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
//#region src/mysql-core/effect/query.d.ts
type AnyMySqlEffectRelationalQuery = MySqlEffectRelationalQuery<any, any>;
interface MySqlEffectRelationalQueryHKT<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends MySqlRelationalQueryHKTBase {
  runtime: MySqlEffectRuntimeHKT<TEffectHKT>;
  _type: MySqlEffectRelationalQuery<this['result'], TEffectHKT>;
}
interface MySqlEffectRelationalQuery<TResult, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends Effect.Effect<TResult, TEffectHKT['error'], TEffectHKT['context']> {}
declare class MySqlEffectRelationalQuery<TResult, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends MySqlRelationalQuery<MySqlEffectRelationalQueryHKT<TEffectHKT>, TResult> {
  static readonly [entityKind]: string;
  protected session: MySqlEffectSession<TEffectHKT, any, any>;
}
//#endregion
export { AnyMySqlEffectRelationalQuery, MySqlEffectRelationalQuery, MySqlEffectRelationalQueryHKT };