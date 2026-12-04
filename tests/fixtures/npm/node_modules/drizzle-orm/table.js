import { entityKind, is } from "./entity.js";
import { BaseName, ExtraConfigBuilder, ExtraConfigColumns, IsAlias, OriginalName, Qualifier, TableColumns, TableName, TableSchema } from "./table.utils.js";
//#region src/table.ts
const IsDrizzleTable = Symbol.for("drizzle:IsDrizzleTable");
var Table = class {
	static [entityKind] = "Table";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	/** @internal */
	static Symbol = {
		Name: TableName,
		Schema: TableSchema,
		OriginalName,
		Columns: TableColumns,
		ExtraConfigColumns,
		BaseName,
		IsAlias,
		ExtraConfigBuilder
	};
	/**
	* @internal
	* Can be changed if the table is aliased.
	*/
	[TableName];
	/**
	* @internal
	* Used to store the original name of the table, before any aliasing.
	*/
	[OriginalName];
	/** @internal */
	[TableSchema];
	/** @internal */
	[TableColumns];
	/** @internal */
	[ExtraConfigColumns];
	/**
	*  @internal
	* Used to store the table name before the transformation via the `tableCreator` functions.
	*/
	[BaseName];
	/** @internal */
	[IsAlias] = false;
	/** @internal */
	[IsDrizzleTable] = true;
	/** @internal */
	[ExtraConfigBuilder] = void 0;
	constructor(name, schema, baseName) {
		this[TableName] = this[OriginalName] = name;
		this[TableSchema] = schema;
		this[BaseName] = baseName;
	}
};
function isTable(table) {
	return typeof table === "object" && table !== null && IsDrizzleTable in table;
}
function getTableName(table) {
	return table[TableName];
}
function getTableSchema(table) {
	return table[TableSchema];
}
function isTableAlias(table) {
	return table[IsAlias];
}
function getTableUniqueName(table) {
	return table[IsAlias] || table[TableSchema] === void 0 ? table[TableName] : `${table[TableSchema]}.${table[TableName]}`;
}
/**
* Compatibility for _relations, to be removed
*
* @internal
*/
function getLegacyTableUniqueName(table) {
	return `${table[TableSchema] ?? "public"}.${table[TableName]}`;
}
//#endregion
export { BaseName, ExtraConfigBuilder, ExtraConfigColumns, IsAlias, OriginalName, Qualifier, Table, TableColumns, TableSchema, getLegacyTableUniqueName, getTableName, getTableSchema, getTableUniqueName, isTable, isTableAlias };
