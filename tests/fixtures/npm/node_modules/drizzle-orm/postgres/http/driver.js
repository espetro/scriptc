import { postgresCodecs } from "../codecs.js";
import { createShapeGenerator } from "../shape.js";
import { PostgresHttpSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { jitCompatCheck } from "../../utils.js";
import { DefaultLogger } from "../../logger.js";
import { PgAsyncDatabase } from "../../pg-core/async/db.js";
import { PgDialect } from "../../pg-core/dialect.js";
import { client } from "#postgres/http";
//#region src/postgres/http/driver.ts
var PostgresHttpDatabase = class extends PgAsyncDatabase {
	static [entityKind] = "PostgresHttpDatabase";
	/**
	* Runs multiple queries at once in transaction
	*
	* Failing query will throw, stop remaining queries and roll back entire batch
	*/
	async batch(batch, options) {
		return this.session.batch(batch, options);
	}
	/**
	* Pipelines queries back-to-back on a single connection, without a transaction
	*
	* Never throws because of a failing query
	*
	* Failing query does not stop or roll back the others
	*/
	async pipeline(batch, options) {
		return this.session.pipeline(batch, options);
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
	const db = new PostgresHttpDatabase(dialect, new PostgresHttpSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
}
function drizzle(...params) {
	if (typeof params[0] === "string") return construct(client({ url: params[0] }), params[1]);
	const { connection, client: client$1, ...config } = params[0];
	if (client$1) return construct(client$1, config);
	return construct(typeof connection === "string" ? client({ url: connection }) : client(connection), config);
}
(function(_drizzle) {
	function mock(config) {
		return construct({}, config);
	}
	_drizzle.mock = mock;
})(drizzle || (drizzle = {}));
//#endregion
export { PostgresHttpDatabase, drizzle };
