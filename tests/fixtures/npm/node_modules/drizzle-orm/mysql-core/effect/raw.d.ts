import { MySqlRaw } from "../query-builders/raw.js";
import { MySqlEffectRuntimeHKT } from "./session.js";
import { entityKind } from "../../entity.js";
import { SQLWrapper } from "../../sql/sql.js";
import { QueryEffectHKTBase, QueryEffectKind } from "../../effect-core/query-effect.js";
import { RunnableQuery } from "../../runnable-query.js";
//#region src/mysql-core/effect/raw.d.ts
interface MySqlEffectRaw<TResult, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends QueryEffectKind<TEffectHKT, TResult>, SQLWrapper {}
declare class MySqlEffectRaw<TResult, TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends MySqlRaw<TResult, MySqlEffectRuntimeHKT<TEffectHKT>> implements RunnableQuery<TResult, 'mysql'>, SQLWrapper {
  static readonly [entityKind]: string;
  readonly _: {
    readonly dialect: 'mysql';
    readonly result: TResult;
  };
}
//#endregion
export { MySqlEffectRaw };