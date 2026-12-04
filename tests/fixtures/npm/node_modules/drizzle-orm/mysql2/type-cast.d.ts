import { TypeCast } from "mysql2";
//#region src/mysql2/type-cast.d.ts
type TypeCastFunction = Exclude<TypeCast, boolean>;
/**
 * Per-query `typeCast` returning `rawTextFieldTypes` as text and `JSON` parsed whatever `jsonStrings` is set to
 * (relational queries' nested results are `JSON` values), other fields decoded by the client's own `typeCast`.
 * Applied to queries decoded by codecs (queries with a mapper), proxy servers apply it to such queries as well
 * @param client - client whose own `typeCast` decodes the remaining fields; without it, the driver's default decoding does
 */
declare const makeMySql2RawTextTypeCast: (client?: unknown) => TypeCastFunction;
//#endregion
export { TypeCastFunction, makeMySql2RawTextTypeCast };