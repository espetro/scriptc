import { SingleStoreRemoteSession } from "./session.js";
import { entityKind } from "../entity.js";
import { jitCompatCheck } from "../utils.js";
import { DefaultLogger } from "../logger.js";
import { SingleStoreDatabase } from "../singlestore-core/db.js";
import { SingleStoreDialect } from "../singlestore-core/dialect.js";
//#region src/singlestore-proxy/driver.ts
var SingleStoreRemoteDatabase = class extends SingleStoreDatabase {
	static [entityKind] = "SingleStoreRemoteDatabase";
};
function drizzle(callback, config = {}) {
	const dialect = new SingleStoreDialect({
		useJitMappers: jitCompatCheck(config.jit),
		codecs: config.codecs
	});
	let logger;
	if (config.logger === true) logger = new DefaultLogger();
	else if (config.logger !== false) logger = config.logger;
	const relations = config.relations ?? {};
	return new SingleStoreRemoteDatabase(dialect, new SingleStoreRemoteSession(callback, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
}
//#endregion
export { SingleStoreRemoteDatabase, drizzle };
