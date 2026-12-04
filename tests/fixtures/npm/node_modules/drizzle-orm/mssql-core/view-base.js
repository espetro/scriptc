import { entityKind } from "../entity.js";
import { View } from "../view.js";
//#region src/mssql-core/view-base.ts
var MsSqlViewBase = class extends View {
	static [entityKind] = "MsSqlViewBase";
};
//#endregion
export { MsSqlViewBase };
