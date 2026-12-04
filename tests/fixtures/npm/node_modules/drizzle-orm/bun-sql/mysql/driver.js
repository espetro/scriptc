import { bunSqlMySqlCodecs } from "./codecs.js";
import { BunMySqlSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { jitCompatCheck } from "../../utils.js";
import { DefaultLogger } from "../../logger.js";
import { MySqlDialect } from "../../mysql-core/dialect.js";
import { MySqlAsyncDatabase } from "../../mysql-core/async/db.js";
import { SQL } from "bun";
//#region src/bun-sql/mysql/driver.ts
var BunMySqlDatabase = class extends MySqlAsyncDatabase {
	static [entityKind] = "BunMySqlDatabase";
};
function construct(client, config = {}) {
	const dialect = new MySqlDialect({
		useJitMappers: jitCompatCheck(config.jit),
		codecs: config.codecs ?? bunSqlMySqlCodecs
	});
	let logger;
	if (config.logger === true) logger = new DefaultLogger();
	else if (config.logger !== false) logger = config.logger;
	const relations = config.relations ?? {};
	const db = new BunMySqlDatabase(dialect, new BunMySqlSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
}
/**
* Driver quirks:
* - `float` values are rounded to 6 significant digits in queries without bound parameters, which Bun sends through
*   MySQL's text protocol; queries with parameters use prepared statements, which keep the full value
* - `datetime`, `timestamp` in `string` mode lose microseconds
*/
function drizzle(...params) {
	if (typeof params[0] === "string") return construct(new SQL(params[0]), params[1]);
	const { connection, client, ...drizzleConfig } = params[0];
	if (client) return construct(client, drizzleConfig);
	if (typeof connection === "object" && connection.url !== void 0) {
		const { url, ...config } = connection;
		return construct(new SQL({
			url,
			...config
		}), drizzleConfig);
	}
	return construct(new SQL(connection), drizzleConfig);
}
(function(_drizzle) {
	function mock(config) {
		return construct({}, config);
	}
	_drizzle.mock = mock;
})(drizzle || (drizzle = {}));
//#endregion
export { BunMySqlDatabase, drizzle };
