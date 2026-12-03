import { SQLiteAsyncDatabase } from "./db.js";
import { entityKind } from "../../entity.js";
import { TransactionRollbackError } from "../../errors.js";
import { asyncQueryRuntime, runAsyncProgram } from "../../runtime/async.js";
import { migrate } from "../../up-migrations/sqlite-program.js";
import { sqliteAsyncMigrationRunner, sqliteSyncMigrationRunner } from "../../up-migrations/sqlite.js";
import { QueryPromise } from "../../query-promise.js";
import { runSyncProgram, syncQueryRuntime } from "../../runtime/sync.js";
import { SQLitePreparedQuery, SQLiteSession } from "../session.js";
//#region src/sqlite-core/async/session.ts
var ExecuteResultSync = class extends QueryPromise {
	resultCb;
	static [entityKind] = "ExecuteResultSync";
	constructor(resultCb) {
		super();
		this.resultCb = resultCb;
	}
	async execute() {
		return this.resultCb();
	}
	sync() {
		return this.resultCb();
	}
};
var SQLiteAsyncPreparedQuery = class extends SQLitePreparedQuery {
	resultKind;
	static [entityKind] = "SQLiteAsyncPreparedQuery";
	/** @internal Sync drivers' queries run as plain values, async drivers' as Promises */
	get runtime() {
		return this.resultKind === "sync" ? syncQueryRuntime : asyncQueryRuntime;
	}
	constructor(resultKind, executeMethod = "all", executors, query, mapper, mode, logger, paramsInErrors) {
		super(executeMethod, executors, query, mapper, mode, logger, paramsInErrors);
		this.resultKind = resultKind;
	}
	execute(placeholderValues) {
		if (this.resultKind === "async") return this[this.executeMethod](placeholderValues);
		return new ExecuteResultSync(() => this[this.executeMethod](placeholderValues));
	}
};
var SQLiteAsyncSession = class extends SQLiteSession {
	resultKind;
	static [entityKind] = "SQLiteAsyncSession";
	/** @internal Sync drivers' queries run as plain values, async drivers' as Promises */
	get runtime() {
		return this.resultKind === "sync" ? syncQueryRuntime : asyncQueryRuntime;
	}
	constructor(dialect, resultKind) {
		super(dialect);
		this.resultKind = resultKind;
	}
};
var SQLiteAsyncTransaction = class extends SQLiteAsyncDatabase {
	nestedIndex;
	static [entityKind] = "SQLiteAsyncTransaction";
	constructor(resultType, dialect, session, relations, nestedIndex = 0, forbidJsonb) {
		super(resultType, dialect, session, relations, forbidJsonb);
		this.nestedIndex = nestedIndex;
	}
	rollback() {
		throw new TransactionRollbackError();
	}
};
/** Applies the migrations that the database doesn't have yet, all or none of them: for drivers that run queries synchronously */
function migrateSync(migrations, session, config) {
	return runSyncProgram(() => migrate(migrations, sqliteSyncMigrationRunner(session), config));
}
/** Applies the migrations that the database doesn't have yet, all or none of them, in a transaction */
function migrateAsync(migrations, db, config) {
	return runAsyncProgram(() => migrate(migrations, sqliteAsyncMigrationRunner(db), config));
}
//#endregion
export { ExecuteResultSync, SQLiteAsyncPreparedQuery, SQLiteAsyncSession, SQLiteAsyncTransaction, migrateAsync, migrateSync };
