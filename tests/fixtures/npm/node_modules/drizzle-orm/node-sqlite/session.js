import { entityKind } from "../entity.js";
import { sql } from "../sql/sql.js";
import { DrizzleQueryError } from "../errors.js";
import { NoopLogger } from "../logger.js";
import { SQLiteAsyncPreparedQuery, SQLiteAsyncSession, SQLiteAsyncTransaction } from "../sqlite-core/async/session.js";
//#region src/node-sqlite/session.ts
var NodeSQLiteSession = class extends SQLiteAsyncSession {
	client;
	relations;
	options;
	static [entityKind] = "SQLJsSession";
	logger;
	constructor(client, dialect, relations, options = {}) {
		super(dialect, "sync");
		this.client = client;
		this.relations = relations;
		this.options = options;
		this.logger = options.logger ?? new NoopLogger();
	}
	prepareQuery(query, mode, _prepare, executeMethod, mapper) {
		let stmt;
		try {
			stmt = this.client.prepare(query.sql);
			if (mapper) stmt.setReadBigInts(true);
		} catch (e) {
			throw new DrizzleQueryError(query.sql, this.options.paramsInErrors ? query.params : void 0, e);
		}
		return new SQLiteAsyncPreparedQuery("sync", executeMethod, {
			all: (params) => {
				stmt.setReturnArrays(mode === "arrays");
				const res = stmt.all(...params);
				if (mode === "objects") return res.map((row) => ({ ...row }));
				return res;
			},
			get: (params) => {
				stmt.setReturnArrays(mode === "arrays");
				const res = stmt.get(...params);
				if (res && mode === "objects") return { ...res };
				return res;
			},
			run: (params) => {
				stmt.setReturnArrays(false);
				return stmt.run(...params);
			}
		}, query, mapper, mode, this.logger, this.options.paramsInErrors);
	}
	transaction(transaction, config = {}) {
		if (config?.behavior === "concurrent") throw new Error("Concurrent transactions are not supported by driver");
		const tx = new NodeSQLiteTransaction("sync", this.dialect, this, this.relations);
		this.run(sql.raw(`begin${config.behavior ? ` ${config.behavior}` : ""}`));
		try {
			const result = transaction(tx);
			this.run(sql`commit`);
			return result;
		} catch (err) {
			try {
				this.run(sql`rollback`);
			} catch {}
			throw err;
		}
	}
};
var NodeSQLiteTransaction = class NodeSQLiteTransaction extends SQLiteAsyncTransaction {
	static [entityKind] = "SQLJsTransaction";
	transaction(transaction) {
		const savepointName = `sp${this.nestedIndex + 1}`;
		const tx = new NodeSQLiteTransaction("sync", this.dialect, this.session, this._.relations, this.nestedIndex + 1);
		tx.run(sql.raw(`savepoint ${savepointName}`));
		try {
			const result = transaction(tx);
			tx.run(sql.raw(`release savepoint ${savepointName}`));
			return result;
		} catch (err) {
			try {
				tx.run(sql.raw(`rollback to savepoint ${savepointName}`));
			} catch {}
			throw err;
		}
	}
};
//#endregion
export { NodeSQLiteSession, NodeSQLiteTransaction };
