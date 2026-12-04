import { tursoDatabaseCodecs } from "./codecs.js";
import { TursoDatabaseSession } from "./session.js";
import { entityKind } from "../entity.js";
import { jitCompatCheck } from "../utils.js";
import { DefaultLogger } from "../logger.js";
import { SQLiteAsyncDatabase } from "../sqlite-core/async/db.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
//#region src/tursodatabase/driver-core.ts
var TursoDatabaseDatabase = class extends SQLiteAsyncDatabase {
	static [entityKind] = "TursoDatabaseDatabase";
};
/** @internal */
function construct(client, config = {}) {
	const dialect = new SQLiteDialect({
		codecs: config.codecs ?? tursoDatabaseCodecs,
		useJitMappers: jitCompatCheck(config.jit)
	});
	let logger;
	if (config.logger === true) logger = new DefaultLogger();
	else if (config.logger !== false) logger = config.logger;
	const relations = config.relations ?? {};
	const db = new TursoDatabaseDatabase("async", dialect, new TursoDatabaseSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
}
//#endregion
export { TursoDatabaseDatabase, construct };
