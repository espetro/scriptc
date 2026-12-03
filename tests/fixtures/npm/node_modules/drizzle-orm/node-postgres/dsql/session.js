import { entityKind } from "../../entity.js";
import { NoopLogger } from "../../logger.js";
import { PgAsyncPreparedQuery } from "../../pg-core/async/session.js";
import { pgRawTextTypeParser } from "../../pg-core/codecs.js";
import { preparedStatementName } from "../../query-name-generator.js";
import { DsqlAsyncSession, DsqlAsyncTransaction, surfaceDsqlOccCode } from "../../pg-core/async/dsql/session.js";
import pg from "pg";
//#region src/node-postgres/dsql/session.ts
const nodePgDsqlRawTextTypes = { getTypeParser: pgRawTextTypeParser((typeId, format) => types.getTypeParser(typeId, format)) };
const { types } = pg;
var NodePgDsqlSession = class NodePgDsqlSession extends DsqlAsyncSession {
	client;
	relations;
	options;
	static [entityKind] = "NodePgDsqlSession";
	logger;
	constructor(client, dialect, relations, options = {}) {
		super(dialect);
		this.client = client;
		this.relations = relations;
		this.options = options;
		this.logger = options.logger ?? new NoopLogger();
	}
	prepareQuery(query, mode, name, mapper) {
		const queryName = typeof name === "string" ? name : name === true ? preparedStatementName(query.sql, query.params) : void 0;
		const executor = async (params) => {
			return this.client.query({
				name: queryName,
				rowMode: mode === "arrays" ? "array" : void 0,
				text: query.sql,
				types: mapper && mode !== "call" ? nodePgDsqlRawTextTypes : void 0
			}, params).then((r) => mode === "raw" ? r : r.rows);
		};
		return new PgAsyncPreparedQuery(executor, query, mapper, mode, this.logger, this.options.paramsInErrors);
	}
	async transaction(transaction, config) {
		const occ = config?.occ;
		const retry = occ ? typeof occ === "object" ? occ : void 0 : { maxRetries: 0 };
		let session;
		let tx;
		return this.client.transaction(async (client) => {
			if (session) session.client = client;
			else {
				session = client === this.client ? this : new NodePgDsqlSession(client, this.dialect, this.relations, this.options);
				tx = new NodePgDsqlTransaction(this.dialect, session, this.relations, false);
			}
			return transaction(tx).catch(surfaceDsqlOccCode);
		}, retry);
	}
};
var NodePgDsqlTransaction = class extends DsqlAsyncTransaction {
	static [entityKind] = "NodePgDsqlTransaction";
};
//#endregion
export { NodePgDsqlSession, NodePgDsqlTransaction, nodePgDsqlRawTextTypes };
