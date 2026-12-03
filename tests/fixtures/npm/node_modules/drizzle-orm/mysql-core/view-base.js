import { entityKind } from "../entity.js";
import { View } from "../view.js";
//#region src/mysql-core/view-base.ts
var MySqlViewBase = class extends View {
	static [entityKind] = "MySqlViewBase";
};
//#endregion
export { MySqlViewBase };
