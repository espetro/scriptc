import { MySqlBasePreparedQuery, MySqlSession } from "../session.js";
import { MySqlAsyncDatabase } from "./db.js";
import { entityKind } from "../../entity.js";
import { fillPlaceholders } from "../../sql/sql.js";
import { DrizzleQueryError, TransactionRollbackError } from "../../errors.js";
import { asyncMigrationRunner, asyncQueryRuntime, runAsyncProgram } from "../../runtime/async.js";
import { migrate as migrate$1 } from "../../up-migrations/mysql-program.js";
//#region src/mysql-core/async/session.ts
var MySqlAsyncPreparedQuery = class extends MySqlBasePreparedQuery {
	_iterator;
	static [entityKind] = "MySqlAsyncPreparedQuery";
	/** @internal */
	get runtime() {
		return asyncQueryRuntime;
	}
	constructor(executor, _iterator, query, mapper, mode, logger, paramsInErrors) {
		super(executor, query, mapper, mode, logger, paramsInErrors);
		this._iterator = _iterator;
	}
	async *iterator(placeholderValues = {}) {
		const { query, logger, _iterator, mapper } = this;
		const executor = this.executor;
		const sql = query._sql ? query._sql.join(" ") : query.sql;
		const params = query.params.length === 0 ? query.params : fillPlaceholders(query.params, placeholderValues);
		logger.logQuery(sql, params);
		if (_iterator) try {
			if (mapper) {
				for await (const row of _iterator(params)) yield mapper([row])[0];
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
			for (const row of rows) yield mapper([row])[0];
			return;
		}
		for (const row of rows) yield row;
	}
};
var MySqlAsyncSession = class extends MySqlSession {
	static [entityKind] = "MySqlAsyncSession";
	/** @internal */
	get runtime() {
		return asyncQueryRuntime;
	}
};
var MySqlAsyncTransaction = class extends MySqlAsyncDatabase {
	relations;
	nestedIndex;
	static [entityKind] = "MySqlAsyncTransaction";
	constructor(dialect, session, relations, nestedIndex) {
		super(dialect, session, relations);
		this.relations = relations;
		this.nestedIndex = nestedIndex;
	}
	rollback() {
		throw new TransactionRollbackError();
	}
};
/** Applies the migrations that the database doesn't have yet, in a transaction */
function migrate(migrations, db, config) {
	const runner = asyncMigrationRunner({
		execute: (query) => db.session.execute(query),
		objects: (query) => db.session.objects(query),
		transaction: (transaction) => db.transaction(transaction)
	});
	return runAsyncProgram(() => migrate$1(migrations, runner, config));
}
//#endregion
export { MySqlAsyncPreparedQuery, MySqlAsyncSession, MySqlAsyncTransaction, migrate };
