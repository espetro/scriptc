import { QueryProgram, QueryRuntime } from "./core.js";
import { SQL } from "../sql/sql.js";
import * as Effect from "effect/Effect";
import { MigrationRunner } from "../up-migrations/utils.js";
//#region src/runtime/effect.d.ts
type AnyEffect = Effect.Effect<unknown, unknown, unknown>;
declare const effectQueryRuntime: QueryRuntime;
declare const tracedEffectQueryRuntime: QueryRuntime;
declare const runEffectProgram: <A, E = unknown, R = never>(body: () => QueryProgram<A>) => Effect.Effect<A, E, R>;
interface EffectMigrationSession {
  execute(query: SQL): AnyEffect;
  objects(query: SQL): AnyEffect;
  transaction(transaction: (tx: {
    execute(query: SQL): AnyEffect;
  }) => AnyEffect): AnyEffect;
}
declare const effectMigrationRunner: (session: EffectMigrationSession) => MigrationRunner;
//#endregion
export { EffectMigrationSession, effectMigrationRunner, effectQueryRuntime, runEffectProgram, tracedEffectQueryRuntime };