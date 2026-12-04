import { entityKind } from "../../entity.js";
import { NoopLogger } from "../../logger.js";
import { PgAsyncPreparedQuery } from "../../pg-core/async/session.js";
import { DsqlAsyncSession, DsqlAsyncTransaction, surfaceDsqlOccCode } from "../../pg-core/async/dsql/session.js";
import { decodePostgresJsRawRows } from "../session.js";
//#region src/postgres-js/dsql/session.ts
var PostgresJsDsqlSession = class PostgresJsDsqlSession extends DsqlAsyncSession {
	client;
	relations;
	options;
	static [entityKind] = "PostgresJsDsqlSession";
	logger;
	constructor(client, dialect, relations, options = {}) {
		super(dialect);
		this.client = client;
		this.relations = relations;
		this.options = options;
		this.logger = options.logger ?? new NoopLogger();
	}
	prepareQuery(query, mode, name, mapper) {
		const executor = async (params) => {
			if (mapper && mode !== "call") return this.client.unsafe(query.sql, params ?? [], { prepare: name !== false }).raw().then((rows) => decodePostgresJsRawRows(this.client, rows, mode === "objects" ? "objects" : "arrays"));
			if (mode === "objects" || mode === "call") return this.client.unsafe(query.sql, params ?? [], { prepare: name !== false }).then((rows) => Object.values(rows));
			if (mode === "raw") return this.client.unsafe(query.sql, params ?? [], { prepare: name !== false });
			return this.client.unsafe(query.sql, params ?? [], { prepare: name !== false }).values().then((rows) => Object.values(rows));
		};
		return new PgAsyncPreparedQuery(executor, query, mapper, mode, this.logger, this.options.paramsInErrors);
	}
	async transaction(transaction, config) {
		let session;
		let tx;
		return this.client.begin(async (client) => {
			if (session) session.client = client;
			else {
				session = new PostgresJsDsqlSession(client, this.dialect, this.relations, this.options);
				tx = new PostgresJsDsqlTransaction(this.dialect, session, this.relations);
			}
			return transaction(tx).catch(surfaceDsqlOccCode);
		}, { retry: config?.occ ?? false });
	}
};
var PostgresJsDsqlTransaction = class extends DsqlAsyncTransaction {
	session;
	static [entityKind] = "PostgresJsDsqlTransaction";
	constructor(dialect, session, relations) {
		super(dialect, session, relations, false);
		this.session = session;
	}
};
//#endregion
export { PostgresJsDsqlSession, PostgresJsDsqlTransaction };
