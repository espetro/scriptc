import { entityKind } from "../entity.js";
import { View, ViewConfig } from "../view.js";
//#region src/sqlite-core/view-base.d.ts
declare abstract class SQLiteViewBase<T extends ViewConfig = ViewConfig> extends View<T> {
  static readonly [entityKind]: string;
  readonly _: View<T>['_'] & {
    readonly viewBrand: 'SQLiteView';
  };
}
//#endregion
export { SQLiteViewBase };