import { postgresCodecs } from "../codecs.js";
import { createShapeGenerator } from "../shape.js";
import { PostgresNeonHttpSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { jitCompatCheck } from "../../utils.js";
import { DefaultLogger } from "../../logger.js";
import { PgAsyncDatabase } from "../../pg-core/async/db.js";
import { PgDialect } from "../../pg-core/dialect.js";
import { createPool } from "#postgres/neon-http";
//#region src/postgres/neon-http/driver.ts
var PostgresNeonHttpDatabase = class extends PgAsyncDatabase {
	static [entityKind] = "PostgresNeonHttpDatabase";
	/**
	* Runs multiple queries at once in transaction
	*
	* Failing query will throw, stop remaining queries and roll back entire batch
	*/
	async batch(batch, options) {
		return this.session.batch(batch, options);
	}
	/**
	* Runs queries concurrently, each as it's own request, without a transaction
	*
	* Never throws because of a failing query
	*
	* Failing query does not stop or roll back the others
	*/
	async parallel(batch, options) {
		return this.session.parallel(batch, options);
	}
};
function construct(client, config = {}) {
	const codecs = config.codecs ?? postgresCodecs;
	const dialect = new PgDialect({
		codecs,
		useJitMappers: jitCompatCheck(config.jit),
		shapeGenerator: createShapeGenerator(codecs)
	});
	let logger;
	if (config.logger === true) logger = new DefaultLogger();
	else if (config.logger !== false) logger = config.logger;
	const relations = config.relations ?? {};
	const db = new PostgresNeonHttpDatabase(dialect, new PostgresNeonHttpSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
}
function drizzle(...params) {
	if (typeof params[0] === "string") return construct(createPool({ url: params[0] }), params[1]);
	const { connection, client, ...config } = params[0];
	if (client) return construct(client, config);
	return construct(typeof connection === "string" ? createPool({ url: connection }) : createPool(connection), config);
}
(function(_drizzle) {
	function mock(config) {
		return construct({}, config);
	}
	_drizzle.mock = mock;
})(drizzle || (drizzle = {}));
//#endregion
export { PostgresNeonHttpDatabase, drizzle };
