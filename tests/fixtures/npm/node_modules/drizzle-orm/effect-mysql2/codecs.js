import { floatFromDouble, mysqlDateFromText, mysqlDatetimeFromText, mysqlTimestampFromText, refineGenericMySqlCodecs } from "../mysql-core/codecs.js";
//#region src/effect-mysql2/codecs.ts
const effectMysql2Codecs = refineGenericMySqlCodecs({
	serial: { normalize: Number },
	bigint: { normalize: BigInt },
	"bigint:number": { normalize: Number },
	"bigint:string": { normalize: String },
	boolean: { normalize: (value) => value === 1 },
	"decimal:number": { normalize: Number },
	"decimal:bigint": { normalize: BigInt },
	float: { normalize: floatFromDouble },
	date: { normalize: mysqlDateFromText },
	datetime: { normalize: mysqlDatetimeFromText },
	timestamp: { normalize: mysqlTimestampFromText },
	binary: { normalize: (value) => value.toString() },
	varbinary: { normalize: (value) => value.toString() },
	blob: { normalize: (value) => value.toString("utf8") },
	tinyblob: { normalize: (value) => value.toString("utf8") },
	mediumblob: { normalize: (value) => value.toString("utf8") },
	longblob: { normalize: (value) => value.toString("utf8") }
});
//#endregion
export { effectMysql2Codecs };
