import { entityKind } from "../entity.js";
import { View } from "../view.js";
//#region src/cockroach-core/view-base.ts
var CockroachViewBase = class extends View {
	static [entityKind] = "CockroachViewBase";
};
//#endregion
export { CockroachViewBase };
