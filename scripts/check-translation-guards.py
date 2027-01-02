import runpy, json
from pathlib import Path
m=runpy.run_path("scripts/translate-free-batch.py")
m['load_cost_guard']()
problem=m['source_problem']
check=m['plausible']
root=m['SCRIPTURES_DIR']
langs=m['load_lang_codes']()
assert len(langs)==16 and 'sa' in langs
assert not check('नारद उवाच भरतेऽथ गते रामः','जब नारद ने प्रार्थना की, तो राम ने अपनी माता से पूजा की।','hi')
assert check('नारद उवाच भरतेऽथ गते रामः','नारद बोले। भरत के जाने पर राम ने बड़ों का आदर किया।','hi')
assert not check('धर्मः॥','धर्मः','hi')
assert not check('धर्मः','hello','ta')
assert problem([dict(sanskrit='क'*801)])
assert problem([dict(sanskrit='टिप्पणी १')])
assert problem([dict(sanskrit='रामः ॥६.००१ भरतः')])
assert problem(m['extract_verses'](json.loads((root/'agni_purana/chapter_6.json').read_text(encoding='utf8'))))
books=sorted(p for p in root.iterdir() if p.is_dir())
assert len(books)==77
if __name__=='__main__':
    blocked=total=0
    for book in books:
        for path in book.glob('chapter_*.json'):
            total+=1
            rows=m['extract_verses'](json.loads(path.read_text(encoding='utf8')))
            if problem(rows): blocked+=1
    print(f'{len(books)} books, {len(langs)-1} target languages, {total} chapters, {blocked} require source review')
