import { globalConfig } from "./config.js";
console.log(typeof globalConfig, globalConfig === globalThis.__zod_globalConfig);
