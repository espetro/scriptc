import { entityKind } from "../entity.js";
import { View, ViewConfig } from "../view.js";
//#region src/cockroach-core/view-base.d.ts
declare abstract class CockroachViewBase<T extends ViewConfig = ViewConfig> extends View<T> {
  static readonly [entityKind]: string;
  readonly _: View<T>['_'] & {
    readonly viewBrand: 'CockroachViewBase';
  };
}
//#endregion
export { CockroachViewBase };