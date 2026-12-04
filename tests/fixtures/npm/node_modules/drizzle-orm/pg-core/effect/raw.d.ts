import { PgRaw } from "../query-builders/raw.js";
import { PgEffectRuntimeHKT } from "./session.js";
import { entityKind } from "../../entity.js";
import { SQLWrapper } from "../../sql/sql.js";
import { QueryEffectHKTBase } from "../../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { RunnableQuery } from "../../runnable-query.js";
//#region src/pg-core/effect/raw.d.ts
interface PgEffectRaw<TResult, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends Effect.Effect<TResult, TEffectHKT['error'], TEffectHKT['context']>, SQLWrapper {}
declare class PgEffectRaw<TResult, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends PgRaw<TResult, PgEffectRuntimeHKT<TEffectHKT>> implements RunnableQuery<TResult, 'pg'> {
  static readonly [entityKind]: string;
  readonly _: {
    readonly dialect: 'pg';
    readonly result: TResult;
  };
}
//#endregion
export { PgEffectRaw };