import { entityKind, is } from "../../entity.js";
//#region src/mysql-core/query-builders/query.ts
var RelationalQueryBuilder = class {
	schema;
	table;
	tableConfig;
	dialect;
	session;
	builder;
	static [entityKind] = "MySqlRelationalQueryBuilderV2";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(schema, table, tableConfig, dialect, session, builder = MySqlRelationalQuery) {
		this.schema = schema;
		this.table = table;
		this.tableConfig = tableConfig;
		this.dialect = dialect;
		this.session = session;
		this.builder = builder;
	}
	findMany(config) {
		return new this.builder(this.schema, this.table, this.tableConfig, this.dialect, this.session, config ?? true, "many");
	}
	findFirst(config) {
		return new this.builder(this.schema, this.table, this.tableConfig, this.dialect, this.session, config ?? true, "first");
	}
};
var MySqlRelationalQuery = class {
	schema;
	table;
	tableConfig;
	dialect;
	session;
	config;
	mode;
	static [entityKind] = "MySqlRelationalQueryV2";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	/** @internal */
	mapper;
	constructor(schema, table, tableConfig, dialect, session, config, mode) {
		this.schema = schema;
		this.table = table;
		this.tableConfig = tableConfig;
		this.dialect = dialect;
		this.session = session;
		this.config = config;
		this.mode = mode;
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
	/**
	* Prepares the query on the session, for both runtimes. The runtime's builder narrows the return type.
	*
	* @internal
	*/
	_prepare() {
		const { query, builtQuery } = this._toSQL();
		const mapper = this.mapper ??= this.dialect.mapperGenerators.relationalRows({
			isFirst: this.mode === "first",
			parseJson: false,
			parseJsonIfString: false,
			rootJsonMappers: false,
			arrayModeRoot: true,
			selection: query.selection
		});
		return this.session.prepareQuery(builtQuery, "arrays", mapper);
	}
};
//#endregion
export { MySqlRelationalQuery, RelationalQueryBuilder };
