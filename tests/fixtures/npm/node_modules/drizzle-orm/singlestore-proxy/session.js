import { entityKind } from "../entity.js";
import { NoopLogger } from "../logger.js";
import { SingleStorePreparedQuery, SingleStoreSession } from "../singlestore-core/session.js";
import { SingleStoreTransaction as SingleStoreTransaction$1 } from "../singlestore-core/index.js";
//#region src/singlestore-proxy/session.ts
var SingleStoreRemoteSession = class extends SingleStoreSession {
	client;
	relations;
	options;
	static [entityKind] = "SingleStoreRemoteSession";
	logger;
	constructor(client, dialect, relations, options) {
		super(dialect);
		this.client = client;
		this.relations = relations;
		this.options = options;
		this.logger = options.logger ?? new NoopLogger();
	}
	prepareQuery(query, mode, mapper) {
		const { client } = this;
		const executor = async (params = []) => {
			const raw = client(query.sql, params, mode === "arrays" ? "all" : "execute");
			if (mode === "objects") return raw.then(({ rows }) => rows[0]);
			if (mode === "arrays" || !mapper) return raw.then(({ rows }) => rows);
			return raw.then(({ rows }) => ({
				insertId: rows[0]?.insertId,
				affectedRows: rows[0]?.affectedRows
			}));
		};
		return new SingleStorePreparedQuery(executor, void 0, query, mapper, mode, this.logger, this.options.paramsInErrors);
	}
	async transaction(_transaction, _config) {
		throw new Error("Transactions are not supported by the SingleStore Proxy driver");
	}
};
var SingleStoreProxyTransaction = class extends SingleStoreTransaction$1 {
	static [entityKind] = "SingleStoreProxyTransaction";
	async transaction(_transaction) {
		throw new Error("Transactions are not supported by the SingleStore Proxy driver");
	}
};
//#endregion
export { SingleStoreProxyTransaction, SingleStoreRemoteSession };
