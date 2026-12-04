import { entityKind } from "../../entity.js";
import { SQLWrapper } from "../../sql/sql.js";
import { QueryEffectHKTBase, QueryEffectKind } from "../../effect-core/query-effect.js";
import { SQLiteRaw } from "../query-builders/raw.js";
import { RunnableQuery } from "../../runnable-query.js";
//#region src/sqlite-core/effect/raw.d.ts
interface SQLiteEffectRaw<TResult, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends SQLiteRaw<TResult>, QueryEffectKind<TEffectHKT, TResult>, SQLWrapper {
  execute(placeholderValues?: Record<string, unknown>): QueryEffectKind<TEffectHKT, TResult>;
}
declare class SQLiteEffectRaw<TResult, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends SQLiteRaw<TResult> implements RunnableQuery<TResult, 'sqlite'>, SQLWrapper {
  static readonly [entityKind]: string;
}
//#endregion
export { SQLiteEffectRaw };