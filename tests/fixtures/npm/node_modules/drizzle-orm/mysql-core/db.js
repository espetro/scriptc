import { MySqlSelectBuilder } from "./query-builders/select.js";
import { QueryBuilder } from "./query-builders/query-builder.js";
import { MySqlInsertBuilder } from "./query-builders/insert.js";
import { RelationalQueryBuilder } from "./query-builders/query.js";
import { MySqlUpdateBuilder } from "./query-builders/update.js";
import { entityKind, is } from "../entity.js";
import { sql } from "../sql/sql.js";
import { WithSubquery } from "../subquery.js";
import { SelectionProxyHandler } from "../selection-proxy.js";
//#region src/mysql-core/db.ts
/**
* A database of either runtime. it's methods are written once, over the runtime's {@link MySqlDatabaseBuilders}: each
* runtime's database narrows their types to it's own builders (`MySqlAsyncDatabase`, `MySqlEffectDatabase`)
*/
var MySqlDatabase = class {
	builders;
	dialect;
	session;
	static [entityKind] = "MySqlBaseDatabase";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	query;
	constructor(builders, dialect, session, relations) {
		this.builders = builders;
		this.dialect = dialect;
		this.session = session;
		this._ = {
			relations,
			session
		};
		const query = {};
		const relationalQuery = builders.relationalQuery;
		for (const [tableName, relation] of Object.entries(relations)) query[tableName] = new RelationalQueryBuilder(relations, relations[relation.name].table, relation, dialect, session, relationalQuery);
		this.query = query;
	}
	/**
	* Creates a subquery that defines a temporary named result set as a CTE.
	*
	* It is useful for breaking down complex queries into simpler parts and for reusing the result set in subsequent parts of the query.
	*
	* See docs: {@link https://orm.drizzle.team/docs/select#with-clause}
	*
	* @param alias The alias for the subquery.
	*
	* Failure to provide an alias will result in a DrizzleTypeError, preventing the subquery from being referenced in other queries.
	*
	* @example
	*
	* ```ts
	* // Create a subquery with alias 'sq' and use it in the select query
	* const sq = db.$with('sq').as(db.select().from(users).where(eq(users.id, 42)));
	*
	* const result = await db.with(sq).select().from(sq);
	* ```
	*
	* To select arbitrary SQL values as fields in a CTE and reference them in other CTEs or in the main query, you need to add aliases to them:
	*
	* ```ts
	* // Select an arbitrary SQL value as a field in a CTE and reference it in the main query
	* const sq = db.$with('sq').as(db.select({
	*   name: sql<string>`upper(${users.name})`.as('name'),
	* })
	* .from(users));
	*
	* const result = await db.with(sq).select({ name: sq.name }).from(sq);
	* ```
	*/
	$with = (alias, selection) => {
		const as = (qb) => {
			if (typeof qb === "function") qb = qb(new QueryBuilder(this.dialect));
			const sql = qb.getSQL();
			return new Proxy(new WithSubquery(sql, selection ?? ("getSelectedFields" in qb ? qb.getSelectedFields() ?? {} : {}), alias, true), new SelectionProxyHandler({
				alias,
				sqlAliasedBehavior: "alias",
				sqlBehavior: "error"
			}));
		};
		return { as };
	};
	$count(source, filters) {
		return new this.builders.count({
			source,
			filters,
			session: this.session,
			dialect: this.dialect
		});
	}
	with(...queries) {
		return {
			select: (fields) => this.buildSelect(fields, false, queries),
			selectDistinct: (fields) => this.buildSelect(fields, true, queries),
			update: (table) => this.buildUpdate(table, queries),
			delete: (table) => this.buildDelete(table, queries)
		};
	}
	select(fields) {
		return this.buildSelect(fields, false, void 0);
	}
	selectDistinct(fields) {
		return this.buildSelect(fields, true, void 0);
	}
	update(table) {
		return this.buildUpdate(table, void 0);
	}
	insert(table, ...columns) {
		return new MySqlInsertBuilder(table, this.session, this.dialect, columns.length ? columns : void 0, this.builders.insert);
	}
	delete(table) {
		return this.buildDelete(table, void 0);
	}
	execute(query, mode) {
		const sequel = typeof query === "string" ? sql.raw(query) : query.getSQL();
		const builtQuery = this.dialect.sqlToQuery(sequel);
		const prepared = this.session.prepareQuery(builtQuery, mode ?? "raw");
		return new this.builders.raw(prepared, sequel, builtQuery);
	}
	buildSelect(fields, distinct, withList) {
		return new MySqlSelectBuilder({
			fields: fields ?? void 0,
			session: this.session,
			dialect: this.dialect,
			withList,
			distinct
		}, this.builders.select);
	}
	buildUpdate(table, withList) {
		return new MySqlUpdateBuilder(table, this.session, this.dialect, withList, this.builders.update);
	}
	buildDelete(table, withList) {
		return new this.builders.delete(table, this.session, this.dialect, withList);
	}
};
//#endregion
export { MySqlDatabase };
