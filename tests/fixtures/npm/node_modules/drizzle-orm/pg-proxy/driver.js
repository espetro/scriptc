import { PgRemoteSession } from "./session.js";
import { entityKind } from "../entity.js";
import { jitCompatCheck } from "../utils.js";
import { DefaultLogger } from "../logger.js";
import { PgAsyncDatabase } from "../pg-core/async/db.js";
import { PgDialect } from "../pg-core/dialect.js";
//#region src/pg-proxy/driver.ts
var PgRemoteDatabase = class extends PgAsyncDatabase {
	static [entityKind] = "PgRemoteDatabase";
};
function drizzle(callback, config = {}, _dialect = (cfg) => new PgDialect(cfg)) {
	const dialect = _dialect({
		useJitMappers: jitCompatCheck(config.jit),
		codecs: config.codecs
	});
	let logger;
	if (config.logger === true) logger = new DefaultLogger();
	else if (config.logger !== false) logger = config.logger;
	const relations = config.relations ?? {};
	return new PgRemoteDatabase(dialect, new PgRemoteSession(callback, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
}
//#endregion
export { PgRemoteDatabase, drizzle };
