import { entityKind } from "../entity.js";
import { sql } from "../sql/sql.js";
import { NoopLogger } from "../logger.js";
import { PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../pg-core/async/session.js";
import { pgRawTextTypeParser } from "../pg-core/codecs.js";
import { getTransactionConfigSQL, setTransactionSnapshotSQL } from "../pg-core/session.js";
import { preparedStatementName } from "../query-name-generator.js";
import pg from "pg";
//#region src/node-postgres/session.ts
const { Pool: Pool$1, types } = pg;
const nodePgRawTextTypes = { getTypeParser: pgRawTextTypeParser((typeId, format) => types.getTypeParser(typeId, format)) };
var NodePgSession = class NodePgSession extends PgAsyncSession {
	client;
	relations;
	options;
	static [entityKind] = "NodePgSession";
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
				types: mapper && mode !== "call" ? nodePgRawTextTypes : void 0
			}, params).then((r) => mode === "raw" ? r : r.rows);
		};
		return new PgAsyncPreparedQuery(executor, query, mapper, mode, this.logger, this.options.paramsInErrors);
	}
	async transaction(transaction, config) {
		const poolClient = this.client instanceof Pool$1 || Object.getPrototypeOf(this.client).constructor.name.includes("Pool") ? await this.client.connect() : void 0;
		let connectionError;
		let rollbackError;
		const onConnectionError = (e) => {
			connectionError ??= e;
		};
		poolClient?.on("error", onConnectionError);
		const release = (failure) => {
			if (!poolClient) return;
			if (!connectionError) poolClient.off("error", onConnectionError);
			poolClient.release(connectionError ?? rollbackError ?? failure);
		};
		const session = poolClient ? new NodePgSession(poolClient, this.dialect, this.relations, this.options) : this;
		const tx = new NodePgTransaction(this.dialect, session, this.relations, void 0, false);
		try {
			await tx.execute(sql`begin${config ? sql` ${getTransactionConfigSQL(config)}` : void 0}`);
		} catch (e) {
			release(e);
			throw e;
		}
		try {
			if (typeof config?.snapshot === "string") await tx.execute(setTransactionSnapshotSQL(config.snapshot));
			const result = await transaction(tx);
			await tx.execute(sql`commit`);
			return result;
		} catch (error) {
			if (!connectionError) await tx.execute(sql`rollback`).catch((e) => {
				rollbackError = e;
			});
			throw error;
		} finally {
			release();
		}
	}
};
var NodePgTransaction = class NodePgTransaction extends PgAsyncTransaction {
	static [entityKind] = "NodePgTransaction";
	async transaction(transaction) {
		const savepointName = `sp${this.nestedIndex + 1}`;
		const tx = new NodePgTransaction(this.dialect, this.session, this._.relations, this.nestedIndex + 1, false);
		await tx.execute(sql.raw(`savepoint ${savepointName}`));
		try {
			const result = await transaction(tx);
			await tx.execute(sql.raw(`release savepoint ${savepointName}`));
			return result;
		} catch (err) {
			await tx.execute(sql.raw(`rollback to savepoint ${savepointName}`)).catch(() => {});
			throw err;
		}
	}
};
//#endregion
export { NodePgSession, NodePgTransaction, nodePgRawTextTypes };
