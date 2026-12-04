import { Table } from "../table.js";
import { View } from "../view.js";
import { PreparedQuerySelection } from "../pg-core/dialect.js";
import { PgCodecs } from "../pg-core/codecs.js";
import { ShapeSpec, TableShape } from "#postgres";
//#region src/postgres/shape.d.ts
declare function buildShape(selection: PreparedQuerySelection, nullableObjectPaths?: string[], codecs?: PgCodecs): ShapeSpec;
declare const createShapeGenerator: (codecs: PgCodecs) => (selection: PreparedQuerySelection, nullableObjectPaths: string[] | undefined) => ShapeSpec;
declare namespace buildShape {
  function fromTableOrView(source: Table): TableShape;
  function fromTableOrView(source: View): TableShape;
}
//#endregion
export { buildShape, createShapeGenerator };