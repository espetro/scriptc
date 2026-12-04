import { createShapeGenerator } from "../shape.js";
import { postgresAuroraCodecs } from "./codecs.js";
import { PostgresAuroraDialect } from "./dialect.js";
import { PostgresAuroraSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { jitCompatCheck } from "../../utils.js";
import { DefaultLogger } from "../../logger.js";
import { PgAsyncDatabase } from "../../pg-core/async/db.js";
import { createPool } from "#postgres/aurora";
//#region src/postgres/aurora/driver.ts
var PostgresAuroraDatabase = class extends PgAsyncDatabase {
	static [entityKind] = "PostgresAuroraDatabase";
};
function construct(client, config = {}) {
	const codecs = config.codecs ?? postgresAuroraCodecs;
	const dialect = new PostgresAuroraDialect({
		codecs,
		useJitMappers: jitCompatCheck(config.jit),
		shapeGenerator: createShapeGenerator(codecs)
	});
	let logger;
	if (config.logger === true) logger = new DefaultLogger();
	else if (config.logger !== false) logger = config.logger;
	const relations = config.relations ?? {};
	const db = new PostgresAuroraDatabase(dialect, new PostgresAuroraSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
}
/**
* Driver quirks:
* - `time` values are cut to milliseconds
* - `timestamp` values with fractional seconds lose `BC`
* - `null` elements of arrays are dropped (`[1, null, 3]` is returned as `[1, 3]`)
*
* Unsupported column types (throw on non-null values):
* - `timetz`, `timestamptz` in `string` mode (converted to UTC, offset dropped)
* - `bytea[]` (returned empty)
*/
function drizzle(...params) {
	const { connection, client, ...config } = params[0];
	if (client) return construct(client, config);
	return construct(createPool(connection), config);
}
(function(_drizzle) {
	function mock(config) {
		return construct({}, config);
	}
	_drizzle.mock = mock;
})(drizzle || (drizzle = {}));
//#endregion
export { PostgresAuroraDatabase, drizzle };
