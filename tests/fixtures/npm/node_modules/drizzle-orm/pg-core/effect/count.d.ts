import { PgCountBuilder } from "../query-builders/count.js";
import { PgEffectRuntimeHKT, PgEffectSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { QueryEffectHKTBase } from "../../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
//#region src/pg-core/effect/count.d.ts
interface PgEffectCountBuilder<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends PgCountBuilder<PgEffectRuntimeHKT<TEffectHKT>>, Effect.Effect<number, TEffectHKT['error'], TEffectHKT['context']> {}
declare class PgEffectCountBuilder<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends PgCountBuilder<PgEffectRuntimeHKT<TEffectHKT>> {
  static readonly [entityKind]: string;
  protected session: PgEffectSession<TEffectHKT, any, any>;
}
//#endregion
export { PgEffectCountBuilder };