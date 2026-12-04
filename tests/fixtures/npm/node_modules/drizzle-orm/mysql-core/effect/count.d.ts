import { MySqlCountBuilder } from "../query-builders/count.js";
import { MySqlEffectRuntimeHKT, MySqlEffectSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { QueryEffectHKTBase } from "../../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
//#region src/mysql-core/effect/count.d.ts
interface MySqlEffectCountBuilder<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends MySqlCountBuilder<MySqlEffectRuntimeHKT<TEffectHKT>>, Effect.Effect<number, TEffectHKT['error'], TEffectHKT['context']> {}
declare class MySqlEffectCountBuilder<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends MySqlCountBuilder<MySqlEffectRuntimeHKT<TEffectHKT>> {
  static readonly [entityKind]: string;
  protected session: MySqlEffectSession<TEffectHKT, any, any>;
}
//#endregion
export { MySqlEffectCountBuilder };