import { entityKind } from "../entity.js";
import { View } from "../view.js";
//#region src/pg-core/view-base.ts
var PgViewBase = class extends View {
	static [entityKind] = "PgViewBase";
};
//#endregion
export { PgViewBase };
