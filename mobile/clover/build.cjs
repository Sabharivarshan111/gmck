const fs = require('node:fs');
const path = require('node:path');
const bundle = require('esbuild').buildSync({
  entryPoints: [path.join(__dirname, 'garden.js')],
  tsconfigRaw: {},
  bundle: true,
  minify: true,
  format: 'iife',
  globalName: 'Clover',
  write: false,
}).outputFiles[0].text;
const license = fs.readFileSync(
  path.resolve(require.resolve('three'), '../../LICENSE'),
  'utf8',
);
const renderer = '/*! ' + license + ' */\n' + bundle;
fs.writeFileSync(
  path.join(__dirname, '../src/screens/arcade/gardenRenderer.ts'),
  'export const gardenRenderer = ' + JSON.stringify(renderer) + ';\n',
);
