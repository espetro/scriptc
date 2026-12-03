import { entityKind } from "../entity.js";
import { sql } from "../sql/sql.js";
import { NoopLogger } from "../logger.js";
import { makeMySql2RawTextTypeCast } from "../mysql2/type-cast.js";
import { SingleStorePreparedQuery, SingleStoreSession, SingleStoreTransaction } from "../singlestore-core/session.js";
//#region src/singlestore/session.ts
/** SingleStore is reached through the `mysql2` client, and its results are decoded the same way as MySQL's */
const makeSingleStoreRawTextTypeCast = makeMySql2RawTextTypeCast;
var SingleStoreDriverSession = class SingleStoreDriverSession extends SingleStoreSession {
	client;
	relations;
	options;
	static [entityKind] = "SingleStoreDriverSession";
	logger;
	rawTextTypeCast;
	constructor(client, dialect, relations, options) {
		super(dialect);
		this.client = client;
		this.relations = relations;
		this.options = options;
		this.logger = options.logger ?? new NoopLogger();
		this.rawTextTypeCast = makeSingleStoreRawTextTypeCast(client);
	}
	prepareQuery(query, mode, mapper) {
		const { client } = this;
		const rawTextTypeCast = mapper ? this.rawTextTypeCast : void 0;
		const executor = async (params = []) => {
			const raw = client.query({
				sql: query.sql,
				rowsAsArray: mode === "arrays",
				...rawTextTypeCast ? { typeCast: rawTextTypeCast } : void 0
			}, params);
			if (mode !== "raw") return raw.then((data) => data[0]);
			if (!mapper) return raw;
			return raw.then(([res]) => ({
				insertId: res.insertId,
				affectedRows: res.affectedRows
			}));
		};
		const iterator = async function* (params = []) {
			const conn = (isPool(client) ? await client.getConnection() : client).connection;
			const stream = conn.query({
				sql: query.sql,
				rowsAsArray: mode === "arrays",
				...rawTextTypeCast ? { typeCast: rawTextTypeCast } : void 0
			}, params).stream();
			const onConnectionError = (err) => stream.destroy(err);
			conn.on("error", onConnectionError);
			try {
				for await (const row of stream.iterator({ destroyOnReturn: false })) yield row;
			} finally {
				conn.off("error", onConnectionError);
				if (!stream.readableEnded && !stream.destroyed) {
					stream.resume();
					await new Promise((resolve) => {
						stream.on("end", resolve);
						stream.on("error", resolve);
						stream.on("close", resolve);
					});
				}
				if (isPool(client)) conn.end();
			}
		};
		return new SingleStorePreparedQuery(executor, iterator, query, mapper, mode, this.logger, this.options.paramsInErrors);
	}
	async transaction(transaction, config) {
		const session = isPool(this.client) ? new SingleStoreDriverSession(await this.client.getConnection(), this.dialect, this.relations, this.options) : this;
		const tx = new SingleStoreDriverTransaction(this.dialect, session, this.relations, 0);
		try {
			if (config) {
				const setTransactionConfigSql = this.getSetTransactionSQL(config);
				if (setTransactionConfigSql) await tx.execute(setTransactionConfigSql);
				const startTransactionSql = this.getStartTransactionSQL(config);
				await (startTransactionSql ? tx.execute(startTransactionSql) : tx.execute(sql`begin`));
			} else await tx.execute(sql`begin`);
			const result = await transaction(tx);
			await tx.execute(sql`commit`);
			return result;
		} catch (err) {
			await tx.execute(sql`rollback`).catch(() => {});
			throw err;
		} finally {
			if (isPool(this.client)) session.client.release();
		}
	}
};
var SingleStoreDriverTransaction = class SingleStoreDriverTransaction extends SingleStoreTransaction {
	static [entityKind] = "SingleStoreDriverTransaction";
	async transaction(transaction) {
		const savepointName = `sp${this.nestedIndex + 1}`;
		const tx = new SingleStoreDriverTransaction(this.dialect, this.session, this.relations, this.nestedIndex + 1);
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
function isPool(client) {
	return "getConnection" in client;
}
//#endregion
export { SingleStoreDriverSession, SingleStoreDriverTransaction, makeSingleStoreRawTextTypeCast };
