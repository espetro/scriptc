import { bigintFromBlob, booleanFromInteger, bufferFromBytesIfAvailable, dateFromStoredMilliseconds, dateFromStoredSeconds, jsonFromBlob, numericBigintFromValue, numericTextFromValue, refineSqliteCodecs } from "../sqlite-core/codecs.js";
//#region src/effect-sqlite-do/codecs.ts
const driver = "effect-sqlite-do";
const effectSQLiteDoCodecs = refineSqliteCodecs({
	integer: { normalize: Number },
	"integer:boolean": { normalize: booleanFromInteger },
	"integer:timestamp": { normalize: dateFromStoredSeconds },
	"integer:timestamp_ms": { normalize: dateFromStoredMilliseconds },
	"text:json": { normalize: JSON.parse },
	blob: { normalize: bufferFromBytesIfAvailable },
	"blob:json": { normalize: jsonFromBlob },
	"blob:bigint": { normalize: bigintFromBlob },
	numeric: { normalize: numericTextFromValue(driver) },
	"numeric:number": { normalize: Number },
	"numeric:bigint": { normalize: numericBigintFromValue(driver) }
});
//#endregion
export { effectSQLiteDoCodecs };
