import { SQLiteRemoteSession } from "./session.js";
import { entityKind } from "../entity.js";
import { jitCompatCheck } from "../utils.js";
import { DefaultLogger } from "../logger.js";
import { SQLiteAsyncDatabase } from "../sqlite-core/async/db.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
//#region src/sqlite-proxy/driver.ts
var SqliteRemoteDatabase = class extends SQLiteAsyncDatabase {
	static [entityKind] = "SqliteRemoteDatabase";
	async batch(batch) {
		return this.session.batch(batch);
	}
};
function drizzle(executors, config) {
	let logger;
	if (config?.logger === true) logger = new DefaultLogger();
	else if (config?.logger !== false) logger = config?.logger;
	const dialect = new SQLiteDialect({
		codecs: config?.codecs,
		useJitMappers: jitCompatCheck(config?.jit)
	});
	const relations = config?.relations ?? {};
	return new SqliteRemoteDatabase("async", dialect, new SQLiteRemoteSession(executors, dialect, relations, {
		logger,
		paramsInErrors: config?.paramsInErrors
	}), relations);
}
//#endregion
export { SqliteRemoteDatabase, drizzle };
