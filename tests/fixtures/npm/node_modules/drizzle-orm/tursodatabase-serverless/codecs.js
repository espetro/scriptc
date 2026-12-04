import { bigintFromBlob, booleanFromInteger, dateFromStoredMilliseconds, dateFromStoredSeconds, jsonFromBlob, refineSqliteCodecs } from "../sqlite-core/codecs.js";
//#region src/tursodatabase-serverless/codecs.ts
const tursoDatabaseServerlessCodecs = refineSqliteCodecs({
	integer: { normalize: Number },
	"integer:boolean": { normalize: booleanFromInteger },
	"integer:timestamp": { normalize: dateFromStoredSeconds },
	"integer:timestamp_ms": { normalize: dateFromStoredMilliseconds },
	real: { normalize: Number },
	"text:json": { normalize: JSON.parse },
	"blob:json": { normalize: jsonFromBlob },
	"blob:bigint": { normalize: bigintFromBlob },
	numeric: { normalize: String },
	"numeric:number": { normalize: Number },
	"numeric:bigint": { normalize: BigInt }
});
//#endregion
export { tursoDatabaseServerlessCodecs };
