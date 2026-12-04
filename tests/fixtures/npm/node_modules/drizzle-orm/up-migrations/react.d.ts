//#region src/up-migrations/react.d.ts
/** What `useMigrations` of the React Native drivers (`expo-sqlite`, `op-sqlite`) reports */
interface MigrationsState {
  success: boolean;
  error?: Error;
}
//#endregion
export { MigrationsState };