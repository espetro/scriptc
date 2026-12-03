import { runProgram, tracedSpan } from "./core.js";
import { hasTelemetry } from "../tracing.js";
import * as Effect from "effect/Effect";
import { EffectDrizzleQueryError } from "../effect-core/errors.js";
import * as Cause from "effect/Cause";
//#region src/runtime/effect.ts
/** A plain value returned where an Effect is expected, as {@link QueryRuntime}'s `suspend` and `andThen` allow */
const lift = (value) => Effect.isEffect(value) ? value : Effect.succeed(value);
const effectQueryRuntime = {
	suspend: (body) => Effect.suspend(() => lift(body())),
	chain: (first, next) => Effect.flatMap(first, (value) => lift(next(value))),
	detach: (work) => Effect.suspend(work),
	attempt: (run, onError) => {
		let query;
		try {
			query = run();
		} catch (e) {
			return Effect.fail(onError(e));
		}
		return Effect.catch(query, (e) => Effect.fail(onError(e)));
	},
	queryError: (query, params, cause) => new EffectDrizzleQueryError({
		query,
		params,
		cause: Cause.fail(cause)
	})
};
const tracedEffectQueryRuntime = {
	...effectQueryRuntime,
	span: hasTelemetry ? tracedSpan : void 0
};
const runEffectProgram = (body) => runProgram(effectQueryRuntime, body);
const effectMigrationRunner = (session) => ({
	execute: (query) => session.execute(query),
	objects: (query) => session.objects(query),
	atomically: (statements) => session.transaction((tx) => Effect.forEach(statements, (statement) => tx.execute(statement), { discard: true }))
});
//#endregion
export { effectMigrationRunner, effectQueryRuntime, runEffectProgram, tracedEffectQueryRuntime };
