// zod 4 initializes its exported configuration object through a module-level
// nullish assignment on globalThis; the export must see the object the
// assignment creates.
globalThis.__zod_globalConfig ??= {};
export const globalConfig = globalThis.__zod_globalConfig;
