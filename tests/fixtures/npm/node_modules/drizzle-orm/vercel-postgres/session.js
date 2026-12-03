import { entityKind } from "../entity.js";
import { sql } from "../sql/sql.js";
import { NoopLogger } from "../logger.js";
import { PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../pg-core/async/session.js";
import { pgRawTextTypeParser } from "../pg-core/codecs.js";
import { getTransactionConfigSQL, setTransactionSnapshotSQL } from "../pg-core/session.js";
import { preparedStatementName } from "../query-name-generator.js";
import { VercelPool, types } from "@vercel/postgres";
//#region src/vercel-postgres/session.ts
const vercelPgRawTextTypes = { getTypeParser: pgRawTextTypeParser((typeId, format) => types.getTypeParser(typeId, format)) };
var VercelPgSession = class VercelPgSession extends PgAsyncSession {
	client;
	relations;
	options;
	static [entityKind] = "VercelPgSession";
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
				types: mapper && mode !== "call" ? vercelPgRawTextTypes : void 0
			}, params).then((r) => mode === "raw" ? r : r.rows);
		};
		return new PgAsyncPreparedQuery(executor, query, mapper, mode, this.logger, this.options.paramsInErrors);
	}
	async transaction(transaction, config) {
		const poolClient = typeof this.client === "function" || this.client instanceof VercelPool ? await this.client.connect() : void 0;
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
		const session = poolClient ? new VercelPgSession(poolClient, this.dialect, this.relations, this.options) : this;
		const tx = new VercelPgTransaction(this.dialect, session, this.relations, void 0, false);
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
var VercelPgTransaction = class VercelPgTransaction extends PgAsyncTransaction {
	static [entityKind] = "VercelPgTransaction";
	async transaction(transaction) {
		const savepointName = `sp${this.nestedIndex + 1}`;
		const tx = new VercelPgTransaction(this.dialect, this.session, this._.relations, this.nestedIndex + 1, false);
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
export { VercelPgSession, VercelPgTransaction, vercelPgRawTextTypes };
