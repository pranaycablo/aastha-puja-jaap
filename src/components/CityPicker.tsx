import React, { useEffect, useState } from 'react';
import { OFFLINE_CITY_DATABASE, resolveOfflineCity, type OfflineCityEntry } from '../data/offlineCityDatabase';

type Row = [number,string,string,number,number,string?];
type Index = {states: Record<string,string>; districts: Record<string,string>; directory: [string,string,string][]; large: Row[]; keys: string[]};
async function read<T>(key: string): Promise<T> {
  const res = await fetch('/india-places/' + key + '.json');
  if (!res.ok) throw Error('Missing local place data');
  return res.json();
}
let index: Index | undefined;
function region(row: Row, data: Index) {
  return [data.districts[row[2]],data.states[row[2].split('.')[0]]].filter(Boolean).join(', ');
}
function usePlaces(open: boolean, term: string) {
  const [data,setData] = useState(index);
  const [extra,setExtra] = useState<{key:string;rows:Row[]}>();
  const [failed,setFailed] = useState(false);
  const key = term.split(',')[0].replace(/[^a-z]/g,'').slice(0,2);
  useEffect(() => {
    if (!open) return;
    let live = true;
    setFailed(false);
    async function load() {
      index ??= await read<Index>('index');
      if (!live) return;
      setData(index);
      if (key && index.keys.includes(key)) {
        const rows = await read<Row[]>(key);
        if (live) setExtra({key,rows});
      }
    }
    load().catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  },[open,key]);
  const busy = !data || (key && data.keys.includes(key) && extra?.key !== key);
  const matches = React.useMemo(() => {
    if (!data || !open || !term) return [];
    const [name,...area] = term.split(',').map(s => s.trim());
    const results: Row[] = [];
    for (const rows of [data.large,extra?.key === key ? extra.rows : []]) {
      for (const row of rows) {
        if (!row[1].toLowerCase().startsWith(name) && !row[5]?.startsWith(name)) continue;
        if (area.length && !area.every(a => region(row,data).toLowerCase().includes(a))) continue;
        results.push(row);
      }
    }
    return results.sort((a,b) => Number(b[1].toLowerCase() === name)-Number(a[1].toLowerCase() === name));
  },[open,term,data,extra,key]);
  return {data,matches,busy,failed};
}
export function CityPicker({ hi, value, onChange }: {
  hi: boolean; value: string; onChange: (city: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const trigger = React.useRef<HTMLButtonElement>(null);
  const label = hi ? 'जन्म स्थान' : 'Birth place';
  const selected = resolveOfflineCity(value);
  const displayName = selected?.id.startsWith('gn') ? selected.nameEn + ', ' + selected.stateOrRegion :
    selected ? (hi ? selected.nameHi : selected.nameEn) : value;
  const term = query.trim().toLowerCase();
  const cities = OFFLINE_CITY_DATABASE.filter(c =>
    [c.nameHi, c.nameEn, c.stateOrRegion, c.country, ...(c.aliases || [])]
      .some(name => name.toLowerCase().includes(term)));
  function close() {
    setOpen(false);
    setQuery(''); setDistrictMode(false); setLimit(35);
    trigger.current?.focus({ preventScroll: true });
  }
  const {data,matches,busy,failed} = usePlaces(open,term);
  const [limit,setLimit] = useState(35);
  const [storageError,setStorageError] = useState(false);
  const [districtMode,setDistrictMode] = useState(false);
  function choose(row: Row) {
    if (!data) return;
    const area = region(row,data);
    const title = row[1] + ', ' + area + ' [' + row[0] + ']';
    const city: OfflineCityEntry = {id:'gn'+row[0],nameEn:row[1],nameHi:row[5] || row[1],
      stateOrRegion:area,country:'India',latitude:row[3],longitude:row[4],ianaTimezone:'Asia/Kolkata',standardOffsetHours:5.5};
    try { localStorage.setItem('aastha.geo.'+row[0],JSON.stringify(city)); }
    catch { setStorageError(true); return; }
    onChange(title);
    close();
  }
  const districts = districtMode && data ? data.directory.filter(([d,s]) => (d+', '+s).toLowerCase().includes(term)) : [];
  return <div className="text-sm font-bold text-gray-800" onBlur={e => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) {
      setOpen(false);
      setQuery('');
    }
  }} onKeyDown={e => {
    if (open && e.key === 'Escape') { e.stopPropagation(); close(); }
  }}>
    <span>{label}</span>
    <button ref={trigger} type="button" aria-expanded={open}
      aria-label={label + ' ' + displayName}
      onClick={() => open ? close() : setOpen(true)}
      className="mt-1 flex w-full justify-between rounded-xl border bg-white px-3 py-3 text-left">
      {displayName || (hi ? 'शहर चुनें (वैकल्पिक)' : 'Choose city (optional)')}
      <span aria-hidden="true">{open ? '▲' : '▼'}</span>
    </button>
    {open && <div ref={revealCityPicker} className="rounded-xl border border-orange-300 bg-white p-1">
      <button type="button" className="w-full p-2 text-orange-900" onClick={() => { setDistrictMode(!districtMode); setQuery(''); setLimit(35); }}>
        {districtMode ? (hi ? 'शहर खोजें' : 'Search places') : (hi ? 'ज़िला सूची देखें' : 'View district directory')}
      </button>
      <input type="search" value={query} aria-label={label + (hi ? ' खोजें' : ' search')}
        placeholder={districtMode ? (hi ? 'ज़िला / राज्य' : 'District / state') : hi ? 'शहर खोजें • हिंदी / English' : 'Search city • English / हिंदी'}
        onChange={e => {setQuery(e.target.value); setLimit(35);}}
        className="w-full rounded-lg bg-gray-100 p-3 text-base text-gray-900" />
      <p className="text-xs font-normal">{districtMode ? (hi ? 'केवल संदर्भ। चयन के लिए शहर खोजें।' : 'Reference only. Search places to select.') : (hi ? 'छोटे स्थान अंग्रेज़ी में खोजें • GeoNames CC BY 4.0' : 'Try town, district • GeoNames CC BY 4.0')}</p>
      <div key={term} className="max-h-[22dvh] overflow-y-auto overscroll-contain" data-no-translit="true">
        {!districtMode && cities.map(c => <button type="button" key={c.id}
          aria-pressed={selected?.id === c.id}
          className="block w-full border-b px-2 py-3 text-left text-gray-900 aria-pressed:bg-orange-100"
          onClick={() => { onChange(hi ? c.nameHi : c.nameEn); close(); }}>
          {hi ? c.nameHi : c.nameEn} · {c.stateOrRegion}
        </button>)}
        {districtMode && districts.slice(0,limit).map(([d,s,id]) =>
          <div key={id} className="border-b p-2">{d} · {s}</div>)}
        {!districtMode && data && matches.slice(0,limit).map(row =>
          <button type="button" key={row[0]} className="block w-full border-b px-2 py-3 text-left text-gray-900" onClick={() => choose(row)}>
            {hi && row[5] || row[1]} · {region(row,data)}
            <small className="block font-normal">{row[3]}°, {row[4]}°</small>
          </button>)}
        {(districtMode ? districts : matches).length > limit && <button type="button" className="w-full p-3" onClick={() => setLimit(limit+35)}>{hi ? 'और देखें' : 'Show more'}</button>}
        {failed || storageError ? <p role="alert">{hi ? 'स्थान डेटा उपलब्ध नहीं है' : 'Local place data unavailable'}</p> : busy ? <p role="status">…</p> : (districtMode ? !districts.length : !cities.length && !matches.length) && <p role="status" className="p-2">{hi ? 'यह शहर सूची में नहीं है। वर्तनी जाँचें या खाली छोड़ें।' : 'City not listed. Check spelling or leave blank.'}</p>}
      </div>
      <button type="button" className="w-full p-2 text-orange-800" onClick={() => { onChange(''); close(); }}>
        {hi ? 'खाली छोड़ें' : 'Leave blank'}
      </button>
    </div>}
  </div>;
}

function revealCityPicker(node: HTMLDivElement | null) {
  if (node) requestAnimationFrame(() => node.scrollIntoView({ block: 'nearest' }));
}
