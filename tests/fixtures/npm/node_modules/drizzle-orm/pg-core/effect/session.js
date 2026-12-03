import { PgBasePreparedQuery, PgBoundQuery, PgSession, getTransactionConfigStatements } from "../session.js";
import { PgEffectDatabase } from "./db.js";
import { entityKind } from "../../entity.js";
import { sql } from "../../sql/sql.js";
import * as Effect from "effect/Effect";
import { EffectTransactionRollbackError, MigratorInitError } from "../../effect-core/errors.js";
import { effectMigrationRunner, runEffectProgram, tracedEffectQueryRuntime } from "../../runtime/effect.js";
import { migrate as migrate$1 } from "../../up-migrations/pg-program.js";
//#region src/pg-core/effect/session.ts
var PgEffectPreparedQuery = class extends PgBasePreparedQuery {
	static [entityKind] = "PgEffectPreparedQuery";
	/** @internal */
	get runtime() {
		return tracedEffectQueryRuntime;
	}
	constructor(executor, query, mapper, mode, logger, paramsInErrors) {
		super(executor, query, mapper, mode, logger, paramsInErrors);
	}
	/**
	* Pairs this query with values for it's placeholders without running it: the lazy counterpart of
	* {@link execute}. Nothing is sent until the result is run as an item of `batch`, `pipeline` or `parallel`
	* of the `drizzle-orm/postgres/effect` driver, which runs it under this query's statement name:
	*
	* ```ts
	* const [alice, bob] = yield* db.batch([getUser.bind({ id: 1 }), getUser.bind({ id: 2 })]);
	* ```
	*
	* Other drivers' batches don't accept it.
	*/
	bind(placeholderValues = {}) {
		return new PgEffectBoundQuery(this, placeholderValues);
	}
};
/**
* A prepared query paired with values for it's placeholders, not run yet:
*
* ```ts
* const getUser = db.select().from(users).where(eq(users.id, sql.placeholder('id'))).prepare('get_user');
* const [alice, bob] = yield* db.batch([getUser.bind({ id: 1 }), getUser.bind({ id: 2 })]);
* ```
*
* Accepted by `batch`, `pipeline` and `parallel` of the `drizzle-orm/postgres/effect` driver, which run it
* under the prepared statement's name. Created by {@link PgEffectPreparedQuery.bind}.
*/
var PgEffectBoundQuery = class extends PgBoundQuery {
	static [entityKind] = "PgEffectBoundQuery";
	constructor(prepared, placeholderValues) {
		super(prepared, placeholderValues);
	}
};
var PgEffectSession = class extends PgSession {
	static [entityKind] = "PgEffectSession";
	/** @internal */
	get runtime() {
		return tracedEffectQueryRuntime;
	}
	constructor(dialect) {
		super(dialect);
	}
};
var PgEffectTransaction = class extends PgEffectDatabase {
	relations;
	nestedIndex;
	static [entityKind] = "PgEffectTransaction";
	constructor(dialect, session, relations, nestedIndex = 0, parseRqbJson) {
		super(dialect, session, relations, parseRqbJson);
		this.relations = relations;
		this.nestedIndex = nestedIndex;
	}
	rollback() {
		return new EffectTransactionRollbackError();
	}
	setTransaction(config) {
		return Effect.forEach(getTransactionConfigStatements(this.dialect, config), (statement) => this.session.execute(sql.raw(statement)), { discard: true });
	}
};
const migrate = Effect.fn("migrate")(function* (migrations, session, config) {
	const initFailure = yield* runEffectProgram(() => migrate$1(migrations, effectMigrationRunner(session), config));
	if (initFailure) return yield* new MigratorInitError({ exitCode: initFailure.exitCode });
});
//#endregion
export { PgEffectBoundQuery, PgEffectPreparedQuery, PgEffectSession, PgEffectTransaction, migrate };
