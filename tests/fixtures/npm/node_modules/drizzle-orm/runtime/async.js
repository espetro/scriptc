import { runProgram, tracedSpan } from "./core.js";
import { hasTelemetry } from "../tracing.js";
import { DrizzleQueryError } from "../errors.js";
//#region src/runtime/async.ts
const isThenable = (value) => value !== null && typeof value === "object" && typeof value.then === "function";
const asyncQueryRuntime = {
	suspend(body) {
		try {
			return body();
		} catch (e) {
			return Promise.reject(e);
		}
	},
	chain: (first, next) => isThenable(first) ? first.then(next) : next(first),
	detach: (work) => {
		work();
	},
	attempt(run, onError) {
		let query;
		try {
			query = run();
		} catch (e) {
			return Promise.reject(onError(e));
		}
		return query.then(void 0, (e) => {
			throw onError(e);
		});
	},
	queryError: (query, params, cause) => new DrizzleQueryError(query, params, cause)
};
const tracedAsyncQueryRuntime = {
	...asyncQueryRuntime,
	span: hasTelemetry ? tracedSpan : void 0
};
const runAsyncProgram = (body) => Promise.resolve(runProgram(asyncQueryRuntime, body));
function asyncMigrationRunner(session, atomically) {
	return {
		execute: (query) => session.execute(query),
		objects: (query) => session.objects(query),
		atomically: atomically ?? (async (statements) => {
			await session.transaction(async (tx) => {
				for (const statement of statements) await tx.execute(statement);
			});
		})
	};
}
//#endregion
export { asyncMigrationRunner, asyncQueryRuntime, runAsyncProgram, tracedAsyncQueryRuntime };
