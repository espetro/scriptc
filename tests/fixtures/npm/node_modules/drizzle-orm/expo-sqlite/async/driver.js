import { expoSQLiteCodecs } from "../codecs.js";
import { ExpoSQLiteAsyncSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { jitCompatCheck } from "../../utils.js";
import { DefaultLogger } from "../../logger.js";
import { SQLiteAsyncDatabase } from "../../sqlite-core/async/db.js";
import { SQLiteDialect } from "../../sqlite-core/dialect.js";
//#region src/expo-sqlite/async/driver.ts
var ExpoSQLiteAsyncDatabase = class extends SQLiteAsyncDatabase {
	static [entityKind] = "ExpoSQLiteAsyncDatabase";
};
function drizzle(client, config = {}) {
	const dialect = new SQLiteDialect({
		codecs: config.codecs ?? expoSQLiteCodecs,
		useJitMappers: jitCompatCheck(config.jit)
	});
	let logger;
	if (config.logger === true) logger = new DefaultLogger();
	else if (config.logger !== false) logger = config.logger;
	const relations = config.relations ?? {};
	const db = new ExpoSQLiteAsyncDatabase("async", dialect, new ExpoSQLiteAsyncSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
}
//#endregion
export { ExpoSQLiteAsyncDatabase, drizzle };
