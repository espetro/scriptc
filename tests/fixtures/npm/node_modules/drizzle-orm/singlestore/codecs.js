import { refineGenericSingleStoreCodecs, vectorNormalizer } from "../singlestore-core/codecs.js";
//#region src/singlestore/codecs.ts
const singleStoreCodecs = refineGenericSingleStoreCodecs({
	serial: { normalize: Number },
	bigint: { normalize: BigInt },
	"bigint:number": { normalize: Number },
	"bigint:string": { normalize: String },
	boolean: { normalize: (value) => value === 1 },
	date: { normalize: (value) => new Date(value) },
	datetime: { normalize: (value) => /* @__PURE__ */ new Date(value.replace(" ", "T") + "Z") },
	timestamp: { normalize: (value) => /* @__PURE__ */ new Date(value + "+0000") },
	"decimal:number": { normalize: Number },
	"decimal:bigint": { normalize: BigInt },
	binary: { normalize: (value) => value.toString() },
	varbinary: { normalize: (value) => value.toString() },
	vector_i8: { normalize: vectorNormalizer("I8") },
	vector_i16: { normalize: vectorNormalizer("I16") },
	vector_i32: { normalize: vectorNormalizer("I32") },
	vector_i64: { normalize: vectorNormalizer("I64") },
	vector_f32: { normalize: vectorNormalizer("F32") },
	vector_f64: { normalize: vectorNormalizer("F64") }
});
//#endregion
export { singleStoreCodecs };
