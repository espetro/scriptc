import { MySqlBasePreparedQuery, MySqlSession } from "../session.js";
import { MySqlEffectDatabase } from "./db.js";
import { entityKind } from "../../entity.js";
import { migrate as migrate$1 } from "../../up-migrations/mysql-program.js";
import * as Effect from "effect/Effect";
import { EffectTransactionRollbackError, MigratorInitError } from "../../effect-core/errors.js";
import { effectMigrationRunner, effectQueryRuntime, runEffectProgram } from "../../runtime/effect.js";
//#region src/mysql-core/effect/session.ts
var MySqlEffectPreparedQuery = class extends MySqlBasePreparedQuery {
	static [entityKind] = "MySqlEffectPreparedQuery";
	/** @internal */
	get runtime() {
		return effectQueryRuntime;
	}
	constructor(executor, query, mapper, mode, logger, paramsInErrors) {
		super(executor, query, mapper, mode, logger, paramsInErrors);
	}
};
var MySqlEffectSession = class extends MySqlSession {
	static [entityKind] = "MySqlEffectSession";
	/** @internal */
	get runtime() {
		return effectQueryRuntime;
	}
	constructor(dialect) {
		super(dialect);
	}
};
var MySqlEffectTransaction = class extends MySqlEffectDatabase {
	relations;
	nestedIndex;
	static [entityKind] = "MySqlEffectTransaction";
	constructor(dialect, session, relations, nestedIndex = 0) {
		super(dialect, session, relations);
		this.relations = relations;
		this.nestedIndex = nestedIndex;
	}
	rollback() {
		return new EffectTransactionRollbackError();
	}
};
const migrate = Effect.fn("migrate")(function* (migrations, session, config) {
	const initFailure = yield* runEffectProgram(() => migrate$1(migrations, effectMigrationRunner(session), config));
	if (initFailure) return yield* new MigratorInitError({ exitCode: initFailure.exitCode });
});
//#endregion
export { MySqlEffectPreparedQuery, MySqlEffectSession, MySqlEffectTransaction, migrate };
