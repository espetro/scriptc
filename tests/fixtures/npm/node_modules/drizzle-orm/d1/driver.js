import { d1Codecs } from "./codecs.js";
import { SQLiteD1Session } from "./session.js";
import { entityKind } from "../entity.js";
import { DefaultLogger } from "../logger.js";
import { SQLiteAsyncDatabase } from "../sqlite-core/async/db.js";
import { SQLiteDialect } from "../sqlite-core/dialect.js";
//#region src/d1/driver.ts
var DrizzleD1Database = class extends SQLiteAsyncDatabase {
	static [entityKind] = "D1Database";
	/**
	* Executes multiple queries on database in one roundrtip
	*
	* D1 batch results are keyed by column's db name, thus every query
	* must alias columns with duplicate names to prevent data loss
	*
	* @example
	*
	* db.batch([
	* 	db.select({
	* 		userId: users.id.as('user_id'), // aliased to prevent user and post id from collapsing into same field in driver's response
	* 		postId: posts.id,
	* 		userName: users.name,
	* 		postContent: posts.content,
	* 		// ...
	* 	}).from(users).leftJoin(posts, eq(users.id, posts.id)),
	* 	// ...
	* ])
	*/
	async batch(batch) {
		return this.session.batch(batch);
	}
};
/**
* Driver quirks:
* - Integers past the safe integer range are read as numbers: `numeric` columns throw on them
*/
function drizzle(client, config = {}) {
	const dialect = new SQLiteDialect({ codecs: config.codecs ?? d1Codecs });
	let logger;
	if (config.logger === true) logger = new DefaultLogger();
	else if (config.logger !== false) logger = config.logger;
	const relations = config.relations ?? {};
	const db = new DrizzleD1Database("async", dialect, new SQLiteD1Session(client, dialect, relations, {
		logger,
		paramsInErrors: config.paramsInErrors
	}), relations, true);
	db.$client = client;
	return db;
}
//#endregion
export { DrizzleD1Database, drizzle };
