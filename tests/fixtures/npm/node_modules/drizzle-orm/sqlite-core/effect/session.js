import { SQLiteEffectDatabase } from "./db.js";
import { entityKind } from "../../entity.js";
import { migrate as migrate$1 } from "../../up-migrations/sqlite-program.js";
import * as Effect from "effect/Effect";
import { EffectTransactionRollbackError, MigratorInitError } from "../../effect-core/errors.js";
import { effectMigrationRunner, effectQueryRuntime, runEffectProgram } from "../../runtime/effect.js";
import { SQLitePreparedQuery, SQLiteSession } from "../session.js";
//#region src/sqlite-core/effect/session.ts
var SQLiteEffectPreparedQuery = class extends SQLitePreparedQuery {
	static [entityKind] = "SQLiteEffectPreparedQuery";
	/** @internal */
	get runtime() {
		return effectQueryRuntime;
	}
	constructor(executeMethod = "all", executors, query, mapper, mode, logger, paramsInErrors) {
		super(executeMethod, executors, query, mapper, mode, logger, paramsInErrors);
	}
};
var SQLiteEffectSession = class extends SQLiteSession {
	static [entityKind] = "SQLiteEffectSession";
	/** @internal */
	get runtime() {
		return effectQueryRuntime;
	}
	constructor(dialect) {
		super(dialect);
	}
};
var SQLiteEffectTransaction = class extends SQLiteEffectDatabase {
	nestedIndex;
	static [entityKind] = "SQLiteEffectTransaction";
	constructor(dialect, session, relations, nestedIndex = 0, forbidJsonb) {
		super(dialect, session, relations, forbidJsonb);
		this.nestedIndex = nestedIndex;
	}
	rollback() {
		return new EffectTransactionRollbackError();
	}
};
const migrate = Effect.fn("migrate")(function* (migrations, session, config) {
	const initFailure = yield* runEffectProgram(() => migrate$1(migrations, effectMigrationRunner({
		execute: (query) => session.run(query),
		objects: (query) => session.objects(query),
		transaction: (transaction) => session.transaction((tx) => transaction({ execute: (query) => tx.run(query) }))
	}), config));
	if (initFailure) return yield* new MigratorInitError({ exitCode: initFailure.exitCode });
});
//#endregion
export { SQLiteEffectPreparedQuery, SQLiteEffectSession, SQLiteEffectTransaction, migrate };
