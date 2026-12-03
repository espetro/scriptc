import { entityKind } from "../entity.js";
import { View, ViewConfig } from "../view.js";
//#region src/singlestore-core/view-base.d.ts
declare abstract class SingleStoreViewBase<T extends ViewConfig = ViewConfig> extends View<T> {
  static readonly [entityKind]: string;
  readonly _: View<T>['_'] & {
    readonly viewBrand: 'SingleStoreViewBase';
  };
}
//#endregion
export { SingleStoreViewBase };