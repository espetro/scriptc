import { SQLiteEffectSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { QueryEffectHKTBase, QueryEffectKind } from "../../effect-core/query-effect.js";
import { SQLiteCountBuilder } from "../query-builders/count.js";
//#region src/sqlite-core/effect/count.d.ts
interface SQLiteEffectCountBuilder<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends SQLiteCountBuilder, QueryEffectKind<TEffectHKT, number> {
  execute(placeholderValues?: Record<string, unknown>): QueryEffectKind<TEffectHKT, number>;
}
declare class SQLiteEffectCountBuilder<TEffectHKT extends QueryEffectHKTBase = QueryEffectHKTBase> extends SQLiteCountBuilder {
  static readonly [entityKind]: string;
  protected session: SQLiteEffectSession<any, TEffectHKT, any>;
}
//#endregion
export { SQLiteEffectCountBuilder };