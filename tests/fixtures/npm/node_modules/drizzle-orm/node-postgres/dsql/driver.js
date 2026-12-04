import { nodePgCodecs } from "../codecs.js";
import { NodePgDsqlSession } from "./session.js";
import { entityKind } from "../../entity.js";
import { jitCompatCheck } from "../../utils.js";
import { DefaultLogger } from "../../logger.js";
import { PgDialect } from "../../pg-core/dialect.js";
import { DsqlAsyncDatabase } from "../../pg-core/async/dsql/db.js";
import { AuroraDSQLPool } from "@aws/aurora-dsql-node-postgres-connector";
//#region src/node-postgres/dsql/driver.ts
var NodePgDsqlDatabase = class extends DsqlAsyncDatabase {
	static [entityKind] = "NodePgDsqlDatabase";
	transaction(transaction, config) {
		return super.transaction(transaction, config);
	}
};
function construct(client, config = {}) {
	const dialect = new PgDialect({
		useJitMappers: jitCompatCheck(config.jit),
		codecs: config.codecs ?? nodePgCodecs
	});
	let logger;
	if (config.logger === true) logger = new DefaultLogger();
	else if (config.logger !== false) logger = config.logger;
	const relations = config.relations ?? {};
	const db = new NodePgDsqlDatabase(dialect, new NodePgDsqlSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
}
/**
* Requirements:
* - Sessions must use the ISO `DateStyle` (the default): temporal values of other `DateStyle`s throw
*/
function drizzle(...params) {
	if (typeof params[0] === "string") return construct(new AuroraDSQLPool({ connectionString: params[0] }), params[1]);
	const { connection, client, ...drizzlePgCDrizzlePgConfig } = params[0];
	if (client) return construct(client, drizzlePgCDrizzlePgConfig);
	return construct(typeof connection === "string" ? new AuroraDSQLPool({ connectionString: connection }) : new AuroraDSQLPool(connection), drizzlePgCDrizzlePgConfig);
}
(function(_drizzle) {
	function mock(config) {
		return construct({}, config);
	}
	_drizzle.mock = mock;
})(drizzle || (drizzle = {}));
//#endregion
export { NodePgDsqlDatabase, drizzle };
