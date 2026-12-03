import { entityKind, is } from "../../entity.js";
import * as Effect from "effect/Effect";
import { effectQueryRuntime } from "../../runtime/effect.js";
import { mapBatchResults, mapSettledResults, setTransactionSnapshotSQL } from "../../pg-core/session.js";
import { preparedStatementName } from "../../query-name-generator.js";
import { DrizzlePostgresClient } from "#postgres/effect/core";
import * as Context from "effect/Context";
import * as Option from "effect/Option";
import * as Result from "effect/Result";
import { PgEffectBoundQuery, PgEffectPreparedQuery, PgEffectSession, PgEffectTransaction } from "../../pg-core/effect/session.js";
import { batchItemParams, buildBulkInsert, buildBulkUpdate, buildPoolQueries } from "../utils.js";
//#region src/postgres/effect/session.ts
/** The Effect that runs an item of `parallel`, as it would run on it's own: under it's statement name, with it's bound values */
function itemEffect(item) {
	return is(item, PgEffectBoundQuery) ? item.prepared.execute(item.placeholderValues) : is(item, PgEffectPreparedQuery) ? item.execute() : item._prepare().execute();
}
var EffectPostgresPreparedQuery = class extends PgEffectPreparedQuery {
	shape;
	name;
	static [entityKind] = "EffectPostgresPreparedQuery";
	constructor(executor, query, mapper, mode, logger, shape, paramsInErrors, name) {
		super(executor, query, mapper, mode, logger, paramsInErrors);
		this.shape = shape;
		this.name = name;
	}
};
var EffectPostgresSession = class extends PgEffectSession {
	client;
	relations;
	options;
	static [entityKind] = "EffectPostgresSession";
	constructor(client, dialect, relations, options) {
		super(dialect);
		this.client = client;
		this.relations = relations;
		this.options = options;
	}
	prepareQuery(query, mode, name, mapper, shape) {
		const queryName = typeof name === "string" ? name : name === true ? preparedStatementName(query.sql, query.params) : void 0;
		const executor = (params) => {
			const result = this.client.query(query.sql, params ?? [], {
				name: queryName,
				mode: mode === "arrays" ? "array" : "object",
				shape
			});
			if (mode === "raw") return result;
			return Effect.map(result, (r) => r.rows);
		};
		return new EffectPostgresPreparedQuery(executor, query, mapper, mode, this.options.logger, shape, this.options.paramsInErrors, queryName);
	}
	/**
	* The items as the pool's queries, built and logged as the async driver does. Inside a transaction there is no
	* pool to run them on, as for the async driver's transaction.
	*/
	buildMulti(method, queries) {
		return Effect.withFiber((fiber) => {
			const inTransaction = Context.getOrUndefined(fiber.context, this.client.transactionService) !== void 0;
			const logged = [];
			const multi = buildPoolQueries(inTransaction ? void 0 : this.client.pool, method, queries, (sql, params) => logged.push([sql, params]));
			return Effect.as(Effect.forEach(logged, ([sql, params]) => this.options.logger.logQuery(sql, params), { discard: true }), multi);
		});
	}
	/** A query's error, with the driver's error as an `SqlError`, as a query run on it's own gives it */
	queryError(prepared, cause, item, operation) {
		return effectQueryRuntime.queryError(prepared.getQuery().sql, this.options.paramsInErrors ? batchItemParams(prepared, item) : void 0, DrizzlePostgresClient.toSqlError(cause, operation));
	}
	/**
	* Atomic: runs all queries in one transaction on a single pooled connection
	*
	* A query's error fails it as an `EffectDrizzleQueryError`. An error of no query, such as a failed connection, the
	* snapshot import or a deferred constraint at COMMIT, fails it as an `SqlError`
	*/
	batch(queries, options) {
		return Effect.flatMap(this.buildMulti("batch", queries), ({ pool, prepared, built }) => Effect.tryPromise({
			try: () => pool.batch(built, options).then((results) => {
				const response = mapBatchResults(prepared, results);
				if (results.metrics) response.metrics = results.metrics;
				return response;
			}),
			catch: (e) => {
				const index = e?.failedQueryIndex;
				const query = typeof index === "number" ? prepared[index] : void 0;
				if (!query) return DrizzlePostgresClient.toSqlError(e, "batch");
				return this.queryError(query, e, queries[index], "batch");
			}
		}));
	}
	/**
	* Non-atomic: pipelines all queries on a single pooled connection, each in it's own autocommit
	*
	* Never fails on a query failure: one Result per query, in input order. Fails with an `SqlError` when there is no
	* connection to run them on
	*/
	pipeline(queries) {
		return Effect.flatMap(this.buildMulti("pipeline", queries), ({ pool, prepared, built }) => Effect.tryPromise({
			try: () => pool.pipeline(built).then((results) => mapSettledResults(prepared, results, (i, cause) => this.queryError(prepared[i], cause, queries[i], "pipeline")).map((settled) => settled.status === "fulfilled" ? Result.succeed(settled.value) : Result.fail(settled.reason))),
			catch: (e) => DrizzlePostgresClient.toSqlError(e, "pipeline")
		}));
	}
	/**
	* Non-atomic: fans queries out across pooled connections concurrently. Inside a transaction the queries share it's
	* connection, so they run one at a time
	*
	* A failing query does not fail the others: each gives it's own `Result`, in input order
	*/
	parallel(queries) {
		return Effect.flatMap(Effect.serviceOption(this.client.transactionService), (tx) => Effect.forEach(queries, (query) => Effect.result(itemEffect(query)), { concurrency: Option.isSome(tx) ? 1 : "unbounded" }));
	}
	bulkInsert(table, rows, options = {}) {
		return Effect.suspend(() => {
			if (rows.length === 0) return Effect.succeed({
				rows: [],
				columns: [],
				rowCount: 0,
				command: "INSERT"
			});
			const bulk = buildBulkInsert(this.dialect, table, rows);
			return this.client.bulkInsert(bulk.table, bulk.columns, bulk.rows, {
				...options,
				defaults: true
			});
		});
	}
	bulkUpdate(table, rows, options) {
		return Effect.suspend(() => {
			if (rows.length === 0) return Effect.succeed({
				rows: [],
				columns: [],
				rowCount: 0,
				command: "UPDATE"
			});
			const bulk = buildBulkUpdate(this.dialect, table, rows, options.by);
			return this.client.bulkUpdate(bulk.table, bulk.columns, bulk.rows, {
				...options,
				by: bulk.by
			});
		});
	}
	/** As the async driver's transaction: the same settings go to the driver, and a snapshot is set inside */
	transaction(transaction, config) {
		const { dialect, relations } = this;
		return this.client.withTransaction(Effect.gen({ self: this }, function* () {
			const tx = new EffectPostgresTransaction(dialect, this, relations);
			if (typeof config?.snapshot === "string") yield* this.client.query(dialect.sqlToQuery(setTransactionSnapshotSQL(config.snapshot)).sql, [], { mode: "object" });
			return yield* transaction(tx);
		}), {
			deferrable: config?.deferrable,
			isolation: config?.isolationLevel,
			readOnly: config?.accessMode === "read only"
		});
	}
};
var EffectPostgresTransaction = class extends PgEffectTransaction {
	static [entityKind] = "EffectPostgresTransaction";
	transaction(transaction) {
		return this.session.transaction(transaction);
	}
	/**
	* Inserts rows in bulk as multi-row `values` statements, filling `$defaultFn` / `$onUpdateFn` like `tx.insert(...)`
	*
	* A cell a row leaves out gets the column's database default, and a column no row sets is left out of the statement
	*/
	bulkInsert(table, rows, options) {
		return this.session.bulkInsert(table, rows, options);
	}
	/**
	* Updates rows in bulk via driver-side `unnest`, matched by `by` key column(s), filling `$onUpdateFn` like `tx.update(...)`
	*
	* Every row must set the same columns, except for the ones filled by `$onUpdateFn`
	*/
	bulkUpdate(table, rows, options) {
		return this.session.bulkUpdate(table, rows, options);
	}
};
//#endregion
export { EffectPostgresPreparedQuery, EffectPostgresSession, EffectPostgresTransaction };
