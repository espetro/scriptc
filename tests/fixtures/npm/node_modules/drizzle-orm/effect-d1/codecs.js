import { bigintFromBlob, booleanFromInteger, bufferFromBinaryIfAvailable, dateFromStoredMilliseconds, dateFromStoredSeconds, jsonFromBlob, numericBigintFromValue, numericTextFromValue, refineSqliteCodecs } from "../sqlite-core/codecs.js";
//#region src/effect-d1/codecs.ts
const driver = "effect-d1";
const effectD1Codecs = refineSqliteCodecs({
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
export { effectD1Codecs };
