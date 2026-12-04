import { entityKind } from "../entity.js";
import { View } from "../view.js";
//#region src/sqlite-core/view-base.ts
var SQLiteViewBase = class extends View {
	static [entityKind] = "SQLiteViewBase";
};
//#endregion
export { SQLiteViewBase };
