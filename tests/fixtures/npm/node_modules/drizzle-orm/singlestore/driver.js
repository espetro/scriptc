import { singleStoreCodecs } from "./codecs.js";
import { SingleStoreDriverSession } from "./session.js";
import { entityKind, is } from "../entity.js";
import { jitCompatCheck } from "../utils.js";
import { npmVersion } from "../version.js";
import { DefaultLogger } from "../logger.js";
import { createPool } from "mysql2";
import { SingleStoreDatabase, SingleStoreDatabase as SingleStoreDatabase$1 } from "../singlestore-core/db.js";
import { SingleStoreDialect } from "../singlestore-core/dialect.js";
//#region src/singlestore/driver.ts
var SingleStoreDriverDriver = class {
	client;
	dialect;
	options;
	static [entityKind] = "SingleStoreDriverDriver";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(client, dialect, options = {}) {
		this.client = client;
		this.dialect = dialect;
		this.options = options;
	}
	createSession(relations) {
		return new SingleStoreDriverSession(this.client, this.dialect, relations, {
			logger: this.options.logger,
			paramsInErrors: this.options.paramsInErrors
		});
	}
};
var SingleStoreDriverDatabase = class extends SingleStoreDatabase$1 {
	static [entityKind] = "SingleStoreDriverDatabase";
};
function construct(client, config = {}) {
	const dialect = new SingleStoreDialect({
		useJitMappers: jitCompatCheck(config.jit),
		codecs: config.codecs ?? singleStoreCodecs
	});
	let logger;
	if (config.logger === true) logger = new DefaultLogger();
	else if (config.logger !== false) logger = config.logger;
	const clientForInstance = isCallbackClient(client) ? client.promise() : client;
	const relations = config.relations ?? {};
	const db = new SingleStoreDriverDatabase(dialect, new SingleStoreDriverDriver(clientForInstance, dialect, {
		logger,
		paramsInErrors: config.paramsInErrors
	}).createSession(relations), relations);
	db.$client = client;
	return db;
}
function isCallbackClient(client) {
	return typeof client.promise === "function";
}
const CONNECTION_ATTRS = {
	_connector_name: "SingleStore Drizzle ORM Driver",
	_connector_version: npmVersion
};
/**
* Driver quirks:
* - `float` values are rounded to 6 significant digits by MySQL's text protocol
*/
function drizzle(...params) {
	if (typeof params[0] === "string") {
		const connectionString = params[0];
		return construct(createPool({
			uri: connectionString,
			connectAttributes: CONNECTION_ATTRS
		}), params[1]);
	}
	const { connection, client, ...drizzleConfig } = params[0];
	if (client) return construct(client, drizzleConfig);
	let opts = {};
	opts = typeof connection === "string" ? {
		uri: connection,
		connectAttributes: CONNECTION_ATTRS
	} : {
		...connection,
		connectAttributes: {
			...connection.connectAttributes,
			...CONNECTION_ATTRS
		}
	};
	return construct(createPool(opts), drizzleConfig);
}
(function(_drizzle) {
	function mock(config) {
		return construct({}, config);
	}
	_drizzle.mock = mock;
})(drizzle || (drizzle = {}));
//#endregion
export { SingleStoreDatabase, SingleStoreDriverDatabase, SingleStoreDriverDriver, drizzle };
