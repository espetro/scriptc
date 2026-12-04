import { PgRelationalQuery, PgRelationalQueryHKTBase } from "../query-builders/query.js";
import { PgEffectRuntimeHKT, PgEffectSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { QueryEffectHKTBase } from "../../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { RunnableQuery } from "../../runnable-query.js";
//#region src/pg-core/effect/query.d.ts
type AnyPgEffectRelationalQuery = PgEffectRelationalQuery<any, any>;
interface PgEffectRelationalQueryHKT<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends PgRelationalQueryHKTBase {
  runtime: PgEffectRuntimeHKT<TEffectHKT>;
  _type: PgEffectRelationalQuery<this['result'], TEffectHKT>;
}
interface PgEffectRelationalQuery<TResult, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends Effect.Effect<TResult, TEffectHKT['error'], TEffectHKT['context']> {}
declare class PgEffectRelationalQuery<TResult, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends PgRelationalQuery<PgEffectRelationalQueryHKT<TEffectHKT>, TResult> implements RunnableQuery<TResult, 'pg'> {
  static readonly [entityKind]: string;
  protected session: PgEffectSession<TEffectHKT, any, any>;
}
//#endregion
export { AnyPgEffectRelationalQuery, PgEffectRelationalQuery, PgEffectRelationalQueryHKT };