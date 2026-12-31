import fs from 'node:fs';
import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';
const read = key => JSON.parse(fs.readFileSync('public/india-places/' + key + '.json','utf8'));
const data = read('index');
const {outputFiles} = buildSync({entryPoints:['src/data/offlineCityDatabase.ts'],bundle:true,write:false,format:'cjs'});
const mod = {exports:{}};
const cache = new Map();
new Function('module','localStorage',outputFiles[0].text)(mod,{getItem:key => cache.get(key)});
const resolve = mod.exports.resolveOfflineCity;
assert.equal(new Set(data.directory.map(r => r[2])).size,790);
assert.equal(new Set(data.directory.map(r => r[1])).size,36);
const ids = new Set();
for (const key of ['index',...data.keys]) {
  const rows = key === 'index' ? data.large : read(key);
  for (const [id,name,area,lat,lon] of rows) {
    assert(name && !ids.has(id) && data.states[area.split('.')[0]]);
    ids.add(id);
    assert(lat >= 6 && lat <= 38 && lon >= 68 && lon <= 98);
    if (key !== 'index') assert.equal(name.toLowerCase().replace(/[^a-z]/g,'').slice(0,2) || 'xx',key);
  }
}
const place = 'Darbhanga, Darbhanga, Bihar [1273491]';
assert.equal(resolve(place),null);
cache.set('aastha.geo.1273491',JSON.stringify({id:'gn1273491',nameEn:'Darbhanga',stateOrRegion:'Darbhanga, Bihar',latitude:26.15216,longitude:85.89707,ianaTimezone:'Asia/Kolkata'}));
assert.equal(resolve(place)?.latitude,26.15216);
assert.equal(resolve(place.replace('Bihar','Punjab')),null);
console.log('PASS',ids.size,'unique places,',data.directory.length,'districts');
const signup = fs.readFileSync('src/components/SankalpOnboarding.tsx','utf8');
assert.equal(signup.match(/<CityPicker\b/g)?.length,1);
assert.match(signup,/<CityPicker [^>]*value=\{birthPlace\}/);
assert.doesNotMatch(signup,/setPanchangCity/);
assert.match(signup,/const panchangCity = initialProfile\?\.panchangCity/);
