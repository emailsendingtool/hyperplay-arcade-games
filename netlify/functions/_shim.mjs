// Must be the FIRST import of every function. Gives bundled CommonJS code (sql.js, admin API)
// the `require` / `__dirname` globals it expects when everything is bundled as an ES module.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
const file = fileURLToPath(import.meta.url);
globalThis.require ??= createRequire(import.meta.url);
globalThis.__filename ??= file;
globalThis.__dirname ??= dirname(file);
