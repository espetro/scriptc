import { entityKind } from "../entity.js";
import { View } from "../view.js";
//#region src/singlestore-core/view-base.ts
var SingleStoreViewBase = class extends View {
	static [entityKind] = "SingleStoreViewBase";
};
//#endregion
export { SingleStoreViewBase };
