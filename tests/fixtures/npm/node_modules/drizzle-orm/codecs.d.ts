import { entityKind } from "./entity.js";
import { DrizzleError } from "./errors.js";
import { SQLChunk } from "./sql/sql.js";
import { Column } from "./column.js";
//#region src/codecs.d.ts
type NormalizeCodec = (value: any) => any;
type NormalizeArrayCodec = (value: any, arrayDimensions: number) => any;
type CastCodec = (name: SQLChunk) => SQLChunk;
type CastArrayCodec = (name: SQLChunk, arrayDimensions: number) => SQLChunk;
type CastParamCodec = (name: string, column: Column) => string;
type CastArrayParamCodec = (name: string, column: Column, arrayDimensions: number) => string;
interface Codec {
  readonly castInJson?: CastCodec | undefined;
  readonly castArrayInJson?: CastArrayCodec | undefined;
  readonly castParam?: CastParamCodec | undefined;
  readonly castArrayParam?: CastArrayParamCodec | undefined;
  readonly normalize?: NormalizeCodec | undefined;
  readonly normalizeArray?: NormalizeArrayCodec | undefined;
  readonly normalizeInJson?: NormalizeCodec | undefined;
  readonly normalizeArrayInJson?: NormalizeArrayCodec | undefined;
  readonly normalizeParam?: NormalizeCodec | undefined;
  readonly normalizeParamArray?: NormalizeArrayCodec | undefined;
}
type Codecs<TTypeSet extends string = string> = { readonly [K in TTypeSet]?: Codec | undefined; };
declare const noopCodecs: Codecs;
declare const unsupportedColumnTypeError: (type: string, driver: string, reason: string) => DrizzleError;
/**
 * Normalizer for a column type that a driver can't return without losing data, and that can't be requested from it
 * in a lossless form per query - throws on every non-null value
 */
declare const unsupportedCodec: (type: string, driver: string, reason: string) => NormalizeCodec;
/** `bigint` from a driver value that is a `bigint`, integer text or, depending on client options, a `number` */
declare const bigintFromIntegerValue: (type: string, driver: string) => NormalizeCodec;
/** Holds array-type codecs for array columns */
interface ResolvedCodecs {
  readonly castInJson: CastCodec | CastArrayCodec | undefined;
  readonly castParam: CastParamCodec | CastArrayParamCodec | undefined;
  readonly normalize: NormalizeCodec | NormalizeArrayCodec | undefined;
  readonly normalizeInJson: NormalizeCodec | NormalizeArrayCodec | undefined;
  readonly normalizeParam: NormalizeCodec | NormalizeArrayCodec | undefined;
}
declare const arrayToItemTypeCodecNameMap: {
  readonly castInJson: "castInJson";
  readonly castArrayInJson: "castInJson";
  readonly castParam: "castParam";
  readonly castArrayParam: "castParam";
  readonly normalize: "normalize";
  readonly normalizeArray: "normalize";
  readonly normalizeInJson: "normalizeInJson";
  readonly normalizeArrayInJson: "normalizeInJson";
  readonly normalizeParam: "normalizeParam";
  readonly normalizeParamArray: "normalizeParam";
};
type ItemToArrayTypeCodecNameMap = {
  castInJson: 'castArrayInJson';
  castArrayInJson: 'castArrayInJson';
  castParam: 'castArrayParam';
  castArrayParam: 'castArrayParam';
  normalize: 'normalizeArray';
  normalizeArray: 'normalizeArray';
  normalizeInJson: 'normalizeArrayInJson';
  normalizeArrayInJson: 'normalizeArrayInJson';
  normalizeParam: 'normalizeParamArray';
  normalizeParamArray: 'normalizeParamArray';
};
declare class CodecsCollection<TTypeSet extends string = string> {
  protected resolveTypes: (type: string) => string;
  readonly codecs: Codecs<TTypeSet>;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  constructor(resolveTypes: (type: string) => string, codecs?: Codecs<TTypeSet>);
  private itemCodecsCache;
  private arrayCodecsCache;
  get<TCodecType extends keyof Codec>(column: Column, type: TCodecType, override?: TTypeSet): Codec[typeof arrayToItemTypeCodecNameMap[TCodecType]] | Codec[ItemToArrayTypeCodecNameMap[TCodecType]];
  apply<TCodecType extends keyof Codec>(column: Column, type: TCodecType, value: Codec[TCodecType] extends ((v: infer TValue, ...rest: any[]) => any) ? TValue : unknown, override?: TTypeSet): ReturnType<Exclude<Codec[TCodecType], undefined>>;
}
declare function refineCodecs<TTypeSet extends string>(source: Codecs<TTypeSet>, extension?: Codecs<TTypeSet>): Codecs<TTypeSet>;
//#endregion
export { CastArrayCodec, CastArrayParamCodec, CastCodec, CastParamCodec, Codec, Codecs, CodecsCollection, ItemToArrayTypeCodecNameMap, NormalizeArrayCodec, NormalizeCodec, ResolvedCodecs, bigintFromIntegerValue, noopCodecs, refineCodecs, unsupportedCodec, unsupportedColumnTypeError };