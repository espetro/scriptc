import { PgRefreshMaterializedView } from "../query-builders/refresh-materialized-view.js";
import { PgEffectRuntimeHKT, PgEffectSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { QueryEffectHKTBase } from "../../effect-core/query-effect.js";
import * as Effect from "effect/Effect";
import { PgQueryResultHKT, PgQueryResultKind } from "../session.js";
import { RunnableQuery } from "../../runnable-query.js";
//#region src/pg-core/effect/refresh-materialized-view.d.ts
interface PgEffectRefreshMaterializedView<TQueryResult extends PgQueryResultHKT = PgQueryResultHKT, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends Effect.Effect<PgQueryResultKind<TQueryResult, never>, TEffectHKT['error'], TEffectHKT['context']> {}
declare class PgEffectRefreshMaterializedView<TQueryResult extends PgQueryResultHKT = PgQueryResultHKT, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends PgRefreshMaterializedView<TQueryResult, PgEffectRuntimeHKT<TEffectHKT>> implements RunnableQuery<PgQueryResultKind<TQueryResult, never>, 'pg'> {
  static readonly [entityKind]: string;
  protected session: PgEffectSession<TEffectHKT, any, any>;
}
//#endregion
export { PgEffectRefreshMaterializedView };