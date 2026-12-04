import { PgBasePreparedQuery, PgBoundQuery, PgSession, getTransactionConfigStatements } from "../session.js";
import { PgAsyncDatabase } from "./db.js";
import { entityKind } from "../../entity.js";
import { sql } from "../../sql/sql.js";
import { TransactionRollbackError } from "../../errors.js";
import { runAsyncProgram, tracedAsyncQueryRuntime } from "../../runtime/async.js";
import { migrate as migrate$1 } from "../../up-migrations/pg-program.js";
import { pgMigrationRunner } from "../../up-migrations/pg.js";
//#region src/pg-core/async/session.ts
/**
* A prepared query with it's placeholder values bound, so it can run as one item of a batch:
*
* ```ts
* const getUser = db.select().from(users).where(eq(users.id, sql.placeholder('id'))).prepare('get_user');
* const [alice, bob] = await db.batch([getUser.bind({ id: 1 }), getUser.bind({ id: 2 })]);
* ```
*
* Accepted by `batch`, `pipeline` and `parallel` of the `drizzle-orm/postgres` driver, which run it under the
* prepared statement's name. Created by {@link PgAsyncPreparedQuery.bind}.
*/
var PgAsyncBoundQuery = class extends PgBoundQuery {
	static [entityKind] = "PgAsyncBoundQuery";
	constructor(prepared, placeholderValues) {
		super(prepared, placeholderValues);
	}
};
var PgAsyncPreparedQuery = class extends PgBasePreparedQuery {
	static [entityKind] = "PgAsyncPreparedQuery";
	/** @internal */
	get runtime() {
		return tracedAsyncQueryRuntime;
	}
	constructor(executor, query, mapper, mode, logger, paramsInErrors) {
		super(executor, query, mapper, mode, logger, paramsInErrors);
	}
	/**
	* Pairs this query with values for it's placeholders without running it: the lazy counterpart of
	* {@link execute}. Nothing is sent until the result is run as an item of `batch`, `pipeline` or `parallel`
	* of the `drizzle-orm/postgres` driver, which runs it under this query's statement name:
	*
	* ```ts
	* const [alice, bob] = await db.batch([getUser.bind({ id: 1 }), getUser.bind({ id: 2 })]);
	* ```
	*
	* Other drivers' batches don't accept it.
	*/
	bind(placeholderValues = {}) {
		return new PgAsyncBoundQuery(this, placeholderValues);
	}
};
var BasePgAsyncSession = class extends PgSession {
	static [entityKind] = "BasePgAsyncSession";
	/** @internal */
	get runtime() {
		return tracedAsyncQueryRuntime;
	}
};
var PgAsyncSession = class extends BasePgAsyncSession {
	static [entityKind] = "PgAsyncSession";
};
var PgAsyncTransaction = class extends PgAsyncDatabase {
	nestedIndex;
	static [entityKind] = "PgAsyncTransaction";
	constructor(dialect, session, relations, nestedIndex = 0, parseRqbJson) {
		super(dialect, session, relations, parseRqbJson);
		this.nestedIndex = nestedIndex;
	}
	rollback() {
		throw new TransactionRollbackError();
	}
	async setTransaction(config) {
		let result;
		for (const statement of getTransactionConfigStatements(this.dialect, config)) result = await this.session.execute(sql.raw(statement));
		return result;
	}
};
/** Runs the shared Postgres migrator (`up-migrations/pg-program.ts`) with Promises */
function migrate(migrations, db, config) {
	return runAsyncProgram(() => migrate$1(migrations, pgMigrationRunner(db), config));
}
//#endregion
export { BasePgAsyncSession, PgAsyncBoundQuery, PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction, migrate };
