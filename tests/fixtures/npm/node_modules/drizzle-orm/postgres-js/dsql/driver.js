import { postgresJsCodecs } from "../codecs.js";
import { PostgresJsDsqlSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { jitCompatCheck } from "../../utils.js";
import { DefaultLogger } from "../../logger.js";
import { PgDialect } from "../../pg-core/dialect.js";
import { auroraDSQLPostgres } from "@aws/aurora-dsql-postgresjs-connector";
import { DsqlAsyncDatabase } from "../../pg-core/async/dsql/db.js";
//#region src/postgres-js/dsql/driver.ts
var PostgresJsDsqlDatabase = class extends DsqlAsyncDatabase {
	static [entityKind] = "PostgresJsDsqlDatabase";
	transaction(transaction, config) {
		return super.transaction(transaction, config);
	}
};
function construct(client, config = {}) {
	const dateSerializer = (val) => val instanceof Date ? val.toISOString() : val;
	for (const type of [
		"1184",
		"1114",
		"1082",
		"1083"
	]) client.options.serializers[type] = dateSerializer;
	const dialect = new PgDialect({
		useJitMappers: jitCompatCheck(config.jit),
		codecs: config.codecs ?? postgresJsCodecs(client)
	});
	let logger;
	if (config.logger === true) logger = new DefaultLogger();
	else if (config.logger !== false) logger = config.logger;
	const relations = config.relations ?? {};
	const db = new PostgresJsDsqlDatabase(dialect, new PostgresJsDsqlSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
}
/**
* Requirements:
* - Sessions must use the ISO `DateStyle` (the default): temporal values of other `DateStyle`s throw
*
* Driver quirks:
* - Before `postgres` 4.0.0, `null` elements of arrays are decoded as `NaN` (numbers), `'NULL'` (text), `false`
*   (`boolean`) or throw (`json`, `jsonb`)
*/
function drizzle(...params) {
	if (typeof params[0] === "string") return construct(auroraDSQLPostgres(params[0]), params[1]);
	const { connection, client, ...DrizzlePgConfig } = params[0];
	if (client) return construct(client, DrizzlePgConfig);
	if (typeof connection === "object" && connection.url !== void 0) {
		const { url, ...config } = connection;
		return construct(auroraDSQLPostgres(url, config), DrizzlePgConfig);
	}
	return construct(auroraDSQLPostgres(connection), DrizzlePgConfig);
}
(function(_drizzle) {
	function mock(config) {
		return construct({
			options: { serializers: {} },
			json: (value) => value
		}, config);
	}
	_drizzle.mock = mock;
})(drizzle || (drizzle = {}));
//#endregion
export { PostgresJsDsqlDatabase, drizzle };
