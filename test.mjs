import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const C = require('./core.js');
let fails = 0;
const ok = (n, c) => { if (!c) { fails++; console.error('  FAIL: ' + n); } };
const approx = (a, b) => Math.abs(a - b) < 1e-9;

ok('roundtrip', C.decodeText(C.encodeText('Foundry!'))==='Foundry!');ok('encode', C.encodeText('hi')==='aGk=');

if (fails) { console.error('text-productivity/base64: ' + fails + ' failed'); process.exit(1); }
else console.log('text-productivity/base64: ok');
