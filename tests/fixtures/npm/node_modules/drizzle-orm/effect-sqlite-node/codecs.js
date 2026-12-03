import { bigintFromBlob, booleanFromInteger, bufferFromBytes, dateFromStoredMilliseconds, dateFromStoredSeconds, jsonFromBlob, refineSqliteCodecs } from "../sqlite-core/codecs.js";
//#region src/effect-sqlite-node/codecs.ts
const effectSQLiteNodeCodecs = refineSqliteCodecs({
	integer: { normalize: Number },
	"integer:boolean": { normalize: booleanFromInteger },
	"integer:timestamp": { normalize: dateFromStoredSeconds },
	"integer:timestamp_ms": { normalize: dateFromStoredMilliseconds },
	real: { normalize: Number },
	"text:json": { normalize: JSON.parse },
	blob: { normalize: bufferFromBytes },
	"blob:json": { normalize: jsonFromBlob },
	"blob:bigint": { normalize: bigintFromBlob },
	numeric: { normalize: String },
	"numeric:number": { normalize: Number },
	"numeric:bigint": { normalize: BigInt }
});
//#endregion
export { effectSQLiteNodeCodecs };
