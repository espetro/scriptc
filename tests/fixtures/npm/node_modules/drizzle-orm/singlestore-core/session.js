import { SingleStoreDatabase } from "./db.js";
import { entityKind, is } from "../entity.js";
import { fillPlaceholders, sql } from "../sql/sql.js";
import { DrizzleQueryError, TransactionRollbackError } from "../errors.js";
//#region src/singlestore-core/session.ts
var SingleStoreBasePreparedQuery = class {
	query;
	static [entityKind] = "SingleStoreBasePreparedQuery";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(query) {
		this.query = query;
	}
	getQuery() {
		return this.query;
	}
};
var SingleStorePreparedQuery = class extends SingleStoreBasePreparedQuery {
	executor;
	_iterator;
	mode;
	logger;
	paramsInErrors;
	static [entityKind] = "SingleStorePreparedQuery";
	/** @internal */
	mapper;
	constructor(executor, _iterator, query, mapper, mode, logger, paramsInErrors) {
		super(query);
		this.executor = executor;
		this._iterator = _iterator;
		this.mode = mode;
		this.logger = logger;
		this.paramsInErrors = paramsInErrors;
		this.mapper = mapper;
	}
	async execute(placeholderValues = {}) {
		const { query, logger, executor, mapper } = this;
		const { sql } = query;
		const params = query.params.length === 0 ? query.params : fillPlaceholders(query.params, placeholderValues);
		logger.logQuery(sql, params);
		const res = executor(params).catch((e) => {
			throw new DrizzleQueryError(sql, this.paramsInErrors ? params : void 0, e);
		});
		if (!mapper) return res;
		return res.then((rows) => mapper(rows));
	}
	async *iterator(placeholderValues = {}) {
		const { query, logger, executor, _iterator, mapper } = this;
		const { sql } = query;
		const params = query.params.length === 0 ? query.params : fillPlaceholders(query.params, placeholderValues);
		logger.logQuery(sql, params);
		if (_iterator) try {
			if (mapper) {
				for await (const row of _iterator(params)) {
					const mapped = mapper([row]);
					yield Array.isArray(mapped) ? mapped[0] : mapped;
				}
				return;
			}
			for await (const row of _iterator(params)) yield row;
			return;
		} catch (e) {
			throw new DrizzleQueryError(sql, this.paramsInErrors ? params : void 0, e);
		}
		const rows = await executor(params).catch((e) => {
			throw new DrizzleQueryError(sql, this.paramsInErrors ? params : void 0, e);
		});
		if (mapper) {
			for (const row of rows) {
				const mapped = mapper([row]);
				yield Array.isArray(mapped) ? mapped[0] : mapped;
			}
			return;
		}
		for (const row of rows) yield row;
	}
};
var SingleStoreSession = class {
	dialect;
	static [entityKind] = "SingleStoreSession";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(dialect) {
		this.dialect = dialect;
	}
	execute(query) {
		return this.prepareQuery(this.dialect.sqlToQuery(query), "raw").execute();
	}
	arrays(query) {
		return this.prepareQuery(this.dialect.sqlToQuery(query), "arrays").execute();
	}
	objects(query) {
		return this.prepareQuery(this.dialect.sqlToQuery(query), "objects").execute();
	}
	async count(sql) {
		const res = await this.execute(sql);
		return Number(res[0][0]["count"]);
	}
	getSetTransactionSQL(config) {
		const parts = [];
		if (config.isolationLevel) parts.push(`isolation level ${config.isolationLevel}`);
		return parts.length ? sql`set transaction ${sql.raw(parts.join(" "))}` : void 0;
	}
	getStartTransactionSQL(config) {
		const parts = [];
		if (config.withConsistentSnapshot) parts.push("with consistent snapshot");
		if (config.accessMode) parts.push(config.accessMode);
		return parts.length ? sql`start transaction ${sql.raw(parts.join(", "))}` : void 0;
	}
};
var SingleStoreTransaction = class extends SingleStoreDatabase {
	relations;
	nestedIndex;
	static [entityKind] = "SingleStoreTransaction";
	constructor(dialect, session, relations, nestedIndex) {
		super(dialect, session, relations);
		this.relations = relations;
		this.nestedIndex = nestedIndex;
	}
	rollback() {
		throw new TransactionRollbackError();
	}
};
//#endregion
export { SingleStoreBasePreparedQuery, SingleStorePreparedQuery, SingleStoreSession, SingleStoreTransaction };
