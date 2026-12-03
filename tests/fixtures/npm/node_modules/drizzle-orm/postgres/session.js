import { batchItemParams, buildBulkInsert, buildBulkUpdate, buildPoolQueries } from "./utils.js";
import { entityKind } from "../entity.js";
import { DrizzleQueryError } from "../errors.js";
import { NoopLogger } from "../logger.js";
import { PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../pg-core/async/session.js";
import { mapBatchResults, mapSettledResults, setTransactionSnapshotSQL } from "../pg-core/session.js";
import { preparedStatementName } from "../query-name-generator.js";
//#region src/postgres/session.ts
var PostgresSession = class PostgresSession extends PgAsyncSession {
	client;
	relations;
	options;
	static [entityKind] = "PostgresSession";
	logger;
	constructor(client, dialect, relations, options = {}) {
		super(dialect);
		this.client = client;
		this.relations = relations;
		this.options = options;
		this.logger = options.logger ?? new NoopLogger();
	}
	prepareQuery(query, mode, name, mapper, shape) {
		const queryName = typeof name === "string" ? name : name === true ? preparedStatementName(query.sql, query.params) : void 0;
		const executor = async (params) => {
			const q = mode === "arrays" ? this.client.query(query.sql, params ?? [], {
				name: queryName,
				mode: "array",
				shape
			}) : this.client.query(query.sql, params ?? [], {
				name: queryName,
				mode: "object",
				shape
			});
			if (mode === "raw") return q;
			return q.then((r) => r.rows);
		};
		return new PostgresPreparedQuery(executor, query, mapper, mode, this.logger, shape, this.options.paramsInErrors, queryName);
	}
	/** Atomic: runs all queries in one transaction on a single pooled connection */
	async batch(queries, options) {
		const { pool, prepared, built } = this.buildMulti("batch", queries);
		return pool.batch(built, options).catch((e) => {
			const index = e?.failedQueryIndex;
			const query = typeof index === "number" ? prepared[index] : void 0;
			if (!query) throw e;
			throw this.queryError(query, e, queries[index]);
		}).then((results) => {
			const response = mapBatchResults(prepared, results);
			if (results.metrics) response.metrics = results.metrics;
			return response;
		});
	}
	/**
	* Non-atomic: pipelines all queries on a single pooled connection, each in it's own autocommit
	*
	* Never throws on a query failure: resolves with one `PromiseSettledResult` per query, in input order
	*/
	async pipeline(queries) {
		const { pool, prepared, built } = this.buildMulti("pipeline", queries);
		return pool.pipeline(built).then((results) => mapSettledResults(prepared, results, (i, cause) => this.queryError(prepared[i], cause, queries[i])));
	}
	/**
	* Non-atomic: fans queries out across pooled connections concurrently
	*
	* Never throws on a query failure: resolves with one `PromiseSettledResult` per query, in input order
	*/
	async parallel(queries) {
		const { pool, prepared, built } = this.buildMulti("parallel", queries);
		return pool.parallel(built).then((results) => mapSettledResults(prepared, results, (i, cause) => this.queryError(prepared[i], cause, queries[i])));
	}
	async bulkInsert(table, rows, options = {}) {
		if (rows.length === 0) return {
			rows: [],
			columns: [],
			rowCount: 0,
			command: "INSERT"
		};
		const bulk = buildBulkInsert(this.dialect, table, rows);
		return this.client.bulkInsert(bulk.table, bulk.columns, bulk.rows, {
			...options,
			defaults: true
		});
	}
	async bulkUpdate(table, rows, options) {
		if (rows.length === 0) return {
			rows: [],
			columns: [],
			rowCount: 0,
			command: "UPDATE"
		};
		const bulk = buildBulkUpdate(this.dialect, table, rows, options.by);
		return this.client.bulkUpdate(bulk.table, bulk.columns, bulk.rows, {
			...options,
			by: bulk.by
		});
	}
	queryError(prepared, cause, item) {
		return new DrizzleQueryError(prepared.getQuery().sql, this.options.paramsInErrors ? batchItemParams(prepared, item) : void 0, cause);
	}
	buildMulti(method, queries) {
		const { pool, prepared, built } = buildPoolQueries(this.client, method, queries, (sql, params) => this.logger.logQuery(sql, params));
		return {
			pool,
			prepared,
			built
		};
	}
	async transaction(transaction, config) {
		return this.client.transaction({
			deferrable: config?.deferrable,
			isolation: config?.isolationLevel,
			readOnly: config?.accessMode === "read only"
		}, async (clTx) => {
			const session = new PostgresSession(clTx, this.dialect, this.relations, this.options);
			const tx = new PostgresTransaction(this.dialect, session, this.relations, void 0, false);
			if (typeof config?.snapshot === "string") await tx.execute(setTransactionSnapshotSQL(config.snapshot));
			return transaction(tx);
		});
	}
};
var PostgresTransaction = class extends PgAsyncTransaction {
	static [entityKind] = "PostgresTransaction";
	/**
	* Inserts rows in bulk as multi-row `values` statements, filling `$defaultFn` / `$onUpdateFn` like `tx.insert(...)`
	*
	* A cell a row leaves out gets the column's database default, and a column no row sets is left out of the statement
	*/
	async bulkInsert(table, rows, options) {
		return this.session.bulkInsert(table, rows, options);
	}
	/**
	* Updates rows in bulk via driver-side `unnest`, matched by `by` key column(s), filling `$onUpdateFn` like `tx.update(...)`
	*
	* Every row must set the same columns, except for the ones filled by `$onUpdateFn`
	*/
	async bulkUpdate(table, rows, options) {
		return this.session.bulkUpdate(table, rows, options);
	}
	async transaction(transaction) {
		return this.session.transaction(transaction);
	}
};
var PostgresPreparedQuery = class extends PgAsyncPreparedQuery {
	shape;
	name;
	static [entityKind] = "PostgresPreparedQuery";
	constructor(executor, query, mapper, mode, logger, shape, paramsInErrors, name) {
		super(executor, query, mapper, mode, logger, paramsInErrors);
		this.shape = shape;
		this.name = name;
	}
};
//#endregion
export { PostgresPreparedQuery, PostgresSession, PostgresTransaction };
