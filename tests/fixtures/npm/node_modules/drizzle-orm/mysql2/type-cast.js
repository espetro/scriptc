//#region src/mysql2/type-cast.ts
/**
* `bigint` as a number in the safe integer range (as `mysql2` returns it by default, e.g. for `count(*)`), exact text
* outside of it - `supportBigNumbers` and `bigNumberStrings` don't apply
*/
const safeIntegerOrText = (value) => {
	if (value === null) return null;
	const number = Number(value);
	return Number.isSafeInteger(number) ? number : value;
};
const parseJsonField = (value) => value === null ? null : JSON.parse(value);
/** Field types returned as text for codecs to decode: their default decoding depends on client options and loses data */
const rawTextFieldTypes = /* @__PURE__ */ new Set([
	"DECIMAL",
	"NEWDECIMAL",
	"DATE",
	"DATETIME",
	"DATETIME2",
	"TIMESTAMP",
	"TIMESTAMP2"
]);
/** Client's own `typeCast`, which a per-query `typeCast` replaces */
const clientTypeCast = (client) => {
	const c = client;
	const typeCast = c.pool?.config?.connectionConfig?.typeCast ?? c.connection?.config?.typeCast;
	return typeof typeCast === "function" ? typeCast : void 0;
};
/**
* Per-query `typeCast` returning `rawTextFieldTypes` as text and `JSON` parsed whatever `jsonStrings` is set to
* (relational queries' nested results are `JSON` values), other fields decoded by the client's own `typeCast`.
* Applied to queries decoded by codecs (queries with a mapper), proxy servers apply it to such queries as well
* @param client - client whose own `typeCast` decodes the remaining fields; without it, the driver's default decoding does
*/
const makeMySql2RawTextTypeCast = (client) => {
	const own = client === void 0 ? void 0 : clientTypeCast(client);
	return (field, next) => rawTextFieldTypes.has(field.type) ? field.string() : field.type === "LONGLONG" ? safeIntegerOrText(field.string()) : field.type === "JSON" ? parseJsonField(field.string("utf8")) : own ? own(field, next) : next();
};
//#endregion
export { makeMySql2RawTextTypeCast };
