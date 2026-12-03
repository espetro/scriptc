import { postgresCodecs } from "./codecs.js";
import { PostgresSession } from "./session.js";
import { createShapeGenerator } from "./shape.js";
import { entityKind } from "../entity.js";
import { jitCompatCheck } from "../utils.js";
import { DefaultLogger } from "../logger.js";
import { PgAsyncDatabase } from "../pg-core/async/db.js";
import { PgDialect } from "../pg-core/dialect.js";
//#region src/postgres/driver-core.ts
var PostgresDatabase = class extends PgAsyncDatabase {
	static [entityKind] = "PostgresDatabase";
	transaction(transaction, config) {
		return this.session.transaction(transaction, config);
	}
	async batch(batch, options) {
		return this.session.batch(batch, options);
	}
	/**
	* Pipelines queries back-to-back on a single pooled connection, without a transaction
	*
	* Never throws because of a failing query
	*
	* Failing query does not stop or roll back the others
	*
	* Takes the same items as `batch`:
	*
	* ```ts
	* const getUser = db.select().from(users).where(eq(users.id, sql.placeholder('id'))).prepare('get_user');
	* const [alice, bob, inserted, allUsers] = await db.pipeline([
	*   getUser.bind({ id: 1 }),
	*   getUser.bind({ id: 2 }),
	*   db.insert(users).values({ name: 'John' }).returning(),
	*   db.select().from(users),
	* ]);
	* // each is `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`
	* ```
	*/
	async pipeline(batch) {
		return this.session.pipeline(batch);
	}
	/**
	* Runs queries concurrently, fanned out across pooled connections, without a transaction
	*
	* Never throws because of a failing query
	*
	* Failing query does not stop or roll back the others
	*
	* Takes the same items as `batch`:
	*
	* ```ts
	* const getUser = db.select().from(users).where(eq(users.id, sql.placeholder('id'))).prepare('get_user');
	* const [alice, bob, inserted, allUsers] = await db.parallel([
	*   getUser.bind({ id: 1 }),
	*   getUser.bind({ id: 2 }),
	*   db.insert(users).values({ name: 'John' }).returning(),
	*   db.select().from(users),
	* ]);
	* // each is `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`
	* ```
	*/
	async parallel(batch) {
		return this.session.parallel(batch);
	}
	/**
	* Inserts rows in bulk as multi-row `values` statements, filling `$defaultFn` / `$onUpdateFn` like `db.insert(...)`
	*
	* A cell a row leaves out gets the column's database default, and a column no row sets is left out of the statement
	*
	* Atomic by default: rows are split into chunks pipelined in one transaction - pass `atomic: false` to commit per chunk
	*
	* @example
	* ```ts
	* await db.bulkInsert(users, [{ name: 'John' }, { name: 'Jane' }]);
	* ```
	*/
	async bulkInsert(table, rows, options) {
		return this.session.bulkInsert(table, rows, options);
	}
	/**
	* Updates rows in bulk via driver-side `unnest`, matched by `by` key column(s), filling `$onUpdateFn` like `db.update(...)`
	*
	* Every row must set the same columns, except for the ones filled by `$onUpdateFn`
	*
	* Atomic by default: rows are split into chunks pipelined in one transaction - pass `atomic: false` to commit per chunk
	*
	* @example
	* ```ts
	* await db.bulkUpdate(users, [{ id: 1, name: 'John' }, { id: 2, name: 'Jane' }], { by: users.id });
	* ```
	*/
	async bulkUpdate(table, rows, options) {
		return this.session.bulkUpdate(table, rows, options);
	}
};
/** @internal */
function construct(client, config = {}) {
	const codecs = config.codecs ?? postgresCodecs;
	const dialect = new PgDialect({
		codecs,
		useJitMappers: jitCompatCheck(config.jit),
		shapeGenerator: createShapeGenerator(codecs)
	});
	let logger;
	if (config.logger === true) logger = new DefaultLogger();
	else if (config.logger !== false) logger = config.logger;
	const relations = config.relations ?? {};
	const db = new PostgresDatabase(dialect, new PostgresSession(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations);
	db.$client = client;
	return db;
}
//#endregion
export { PostgresDatabase, construct };
