import { bigintFromBlob, booleanFromInteger, bufferFromBinaryIfAvailable, dateFromStoredMilliseconds, dateFromStoredSeconds, jsonFromBlob, numericBigintFromValue, numericTextFromValue, refineSqliteCodecs } from "../sqlite-core/codecs.js";
//#region src/d1/codecs.ts
const driver = "d1";
const d1Codecs = refineSqliteCodecs({
	integer: { normalize: Number },
	"integer:boolean": { normalize: booleanFromInteger },
	"integer:timestamp": { normalize: dateFromStoredSeconds },
	"integer:timestamp_ms": { normalize: dateFromStoredMilliseconds },
	"text:json": { normalize: JSON.parse },
	blob: { normalize: bufferFromBinaryIfAvailable },
	"blob:json": { normalize: jsonFromBlob },
	"blob:bigint": { normalize: bigintFromBlob },
	numeric: { normalize: numericTextFromValue(driver) },
	"numeric:number": { normalize: Number },
	"numeric:bigint": { normalize: numericBigintFromValue(driver) }
});
//#endregion
export { d1Codecs };
