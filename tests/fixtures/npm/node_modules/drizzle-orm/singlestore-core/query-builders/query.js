import { entityKind, is } from "../../entity.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/singlestore-core/query-builders/query.ts
var RelationalQueryBuilder = class {
	schema;
	table;
	tableConfig;
	dialect;
	session;
	static [entityKind] = "SingleStoreRelationalQueryBuilderV2";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(schema, table, tableConfig, dialect, session) {
		this.schema = schema;
		this.table = table;
		this.tableConfig = tableConfig;
		this.dialect = dialect;
		this.session = session;
	}
	findMany(config) {
		return new SingleStoreRelationalQuery(this.schema, this.table, this.tableConfig, this.dialect, this.session, config ?? true, "many");
	}
	findFirst(config) {
		return new SingleStoreRelationalQuery(this.schema, this.table, this.tableConfig, this.dialect, this.session, config ?? true, "first");
	}
};
var SingleStoreRelationalQuery = class extends QueryPromise {
	schema;
	table;
	tableConfig;
	dialect;
	session;
	config;
	mode;
	static [entityKind] = "SingleStoreRelationalQueryV2";
	/** @internal */
	mapper;
	constructor(schema, table, tableConfig, dialect, session, config, mode) {
		super();
		this.schema = schema;
		this.table = table;
		this.tableConfig = tableConfig;
		this.dialect = dialect;
		this.session = session;
		this.config = config;
		this.mode = mode;
	}
	prepare() {
		const { query, builtQuery } = this._toSQL();
		return this.session.prepareQuery(builtQuery, "objects", this.mapper ??= this.dialect.mapperGenerators.relationalRows({
			isFirst: this.mode === "first",
			parseJson: false,
			parseJsonIfString: true,
			rootJsonMappers: false,
			selection: query.selection
		}));
	}
	/** @internal */
	_getQuery() {
		return this.dialect.buildRelationalQuery({
			schema: this.schema,
			table: this.table,
			tableConfig: this.tableConfig,
			queryConfig: this.config,
			mode: this.mode
		});
	}
	_toSQL() {
		const query = this._getQuery();
		return {
			builtQuery: this.dialect.sqlToQuery(query.sql),
			query
		};
	}
	getSQL() {
		return this._getQuery().sql;
	}
	toSQL() {
		return this._toSQL().builtQuery;
	}
	execute() {
		return this.prepare().execute();
	}
};
//#endregion
export { RelationalQueryBuilder, SingleStoreRelationalQuery };
