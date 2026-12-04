import { runProgram } from "./core.js";
import { DrizzleQueryError } from "../errors.js";
//#region src/runtime/sync.ts
const syncQueryRuntime = {
	suspend: (body) => body(),
	chain: (first, next) => next(first),
	detach: (work) => work(),
	attempt(run, onError) {
		try {
			return run();
		} catch (e) {
			throw onError(e);
		}
	},
	queryError: (query, params, cause) => new DrizzleQueryError(query, params, cause)
};
const runSyncProgram = (body) => runProgram(syncQueryRuntime, body);
//#endregion
export { runSyncProgram, syncQueryRuntime };
