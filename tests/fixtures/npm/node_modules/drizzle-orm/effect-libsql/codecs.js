import { bigintFromBlob, booleanFromInteger, bufferFromBinaryIfAvailable, dateFromStoredMilliseconds, dateFromStoredSeconds, jsonFromBlob, numericBigintFromValue, numericTextFromValue, refineSqliteCodecs } from "../sqlite-core/codecs.js";
//#region src/effect-libsql/codecs.ts
const driver = "effect-libsql";
const effectLibsqlCodecs = refineSqliteCodecs({
	integer: { normalize: Number },
	"integer:boolean": { normalize: booleanFromInteger },
	"integer:timestamp": { normalize: dateFromStoredSeconds },
	"integer:timestamp_ms": { normalize: dateFromStoredMilliseconds },
	real: { normalize: Number },
	"text:json": { normalize: JSON.parse },
	blob: { normalize: bufferFromBinaryIfAvailable },
	"blob:json": { normalize: jsonFromBlob },
	"blob:bigint": { normalize: bigintFromBlob },
	numeric: { normalize: numericTextFromValue(driver) },
	"numeric:number": { normalize: Number },
	"numeric:bigint": { normalize: numericBigintFromValue(driver) }
});
//#endregion
export { effectLibsqlCodecs };
