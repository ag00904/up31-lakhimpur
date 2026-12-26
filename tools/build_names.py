"""Real shop, bank, clinic and office names for the sign boards, from the Overture Maps places theme.
usage: python -I build_names.py <parquet dir> <streets.json> <output json>
Rows: [x, z, board text, room kind or '']. Pins that several businesses share are town-level guesses and are left out, and so are
people's own names (advocates, agents), second pins of the same shop (banks may have several), chaurahas, temples, villages and places the game already models by hand."""
import sys, json, re, collections, math
import shapely, pyarrow.parquet as pq
SRC, ST, OUT = sys.argv[1:4]
MIN = .35
DROP = re.compile(r"advocate|\badv\b|adv\.|insurance agent|angel one|law office|\d{7}|chauraha|chowk|chowki|mandir|temple|masjid|gurudwara|church|मंदिर|मन्दिर|satsang|colony|nagar$|gram |ग्राम|panchayat|national park|jail|railway|bus ?st|\bpark$|udyan|bagh|police|thana|district hospital|district women|district court|tulsi mem|तुलसी|don bosco|sankat|gandhi stadium|mandi$|भारत|प्यारे|उदयपुर|आपका|चंद्र|समिति|sitapur|sandilwa|bhaunt|mahmoodpur|hargaon|dubagga|दुबग्गा|neemgaon|vaslipur|bijhouli|ramapur|^gola|mohammdi|majhgain|^lakhimpur up|^lakhimpur kh|^up31|khaprail|mela maidan|hidayat|naurangabad|peeth|iskcon|श्याम|asang dev|raghvendra kumar|viral reels|little riders|hargaon|कार्ट|madrasa|palia|kothi|gulf carstop|revana|danish|wedding|sant ", re.I)
SKIP = {'park','monument','historic_site','hindu_place_of_worship','muslim_place_of_worship','christian_place_of_worship','place_of_worship','train_station','jail_or_prison','police_station','national_park','stadium_arena','farm','public_fountain','attorney_or_law_firm','legal_service','community_and_government','arts_and_entertainment'}
KIND = {'ward':'hospital health_care dental_clinic pediatric_clinic specialized_health_care complementary_and_alternative_medicine outpatient_care_facility senior_living_facility medical_service vision_or_eye_care_clinic',
 'chemist':'pharmacy_and_drug_store diagnostics_imaging_or_lab_service', 'bank':'bank_or_credit_union atm financial_service', 'hotel':'hotel lodging private_lodging',
 'food':'restaurant casual_eatery cafe fast_food_restaurant food_service bar', 'clothes':'fashion_and_apparel_store', 'mobile':'electronics_store technical_service', 'repair':'automotive_service vehicle_dealer auto_dealer vehicle_parts_store b2b_industrial_and_machine_service',
 'barber':'personal_or_beauty_service wellness_service', 'gym':'gym sport_or_fitness_facility fitness_studio', 'books':'books_music_and_video_store library printing_service office_supply_store',
 'general':'shopping hardware_home_and_garden_store food_and_beverage_store convenience_store warehouse_club_store department_store flowers_and_gifts_store specialty_store wholesaler supplier_or_distributor shopping_mall personal_care_and_beauty_store sporting_goods_store animal_and_pet_store manufacturer corporate_or_business_office b2b_service'}
KIND = {c: k for k, v in KIND.items() for c in v.split()}
BYNAME = [(r'institute|academy|classes|education|college|\\bbox\\b|brahma', ''), (r'\\bbank\\b', 'bank'), (r'bhushan trading|& brothers|carbon paper', 'general'), (r'clinic|kids care', 'ward'), (r'path ?lab|pathkind', 'chemist'), (r'ice cream|cyber cafe', 'food'), (r'jewel|jwell|abhushan|bhushan|tanishq|ज्वैलर्स', 'jewel'), (r'\bmobile|computer|electr|samsung|vodafone|invert|batter|epson|exide|livguard|digital|online cent|refrig|it solu', 'mobile'), (r'samos|sweet|dhaba|mithai|misthan|restaurant|cafe$|restro|darbar|bakery|cake|डेरी', 'food'), (r'garment|saree|sari|libas|trends|boutique|fashion|raymond|shoe|footwear|liberty|v-mart|collection', 'clothes'), (r'medic|pharma|chikitsa|homoeo path', 'chemist'), (r'tyre|motor|auto|hero|tvs|castrol|diesel|cycles', 'repair'), (r'eye care|आई केयर', 'ward'), (r'watch|paint|hardware|furniture|decor|marble|sleepwell|loha|ceramic|carpet|gun|plywood|timber|cement|provision|kirana|store$', 'general'), (r'saloon|salon|parlour|makeup|skin', 'barber'), (r'gym|fitness', 'gym'), (r'pustak|book', 'books'), (r'marriage|marrege|marrage|palace|lawn', '')]
TAIL = re.compile(r"\s*[-,|:(]\s*(lakhimpur|main road|rajapur|lrp road|service cent|patient serv|laxmi|district|bhaun|belra|lohar|consult|shop no).*$", re.I)
def clean(n):
    n = re.sub(r'\s+', ' ', n.split(' | ')[0]).strip(' ;,.-'); n = TAIL.sub('', n); n = re.sub(r',?\s*lakhimpur[- ]?(kheri|khiri|khire)?\s*(u\.?p\.?)?$', '', n, flags=re.I) if len(n) > 22 else n; n = re.sub(r'\s*;.*', '', n)
    m = re.match(r'^(.{4,24}?) - (.{4,})$', n)   # "EXIDE CARE - GUDDU BATTERY SERVICE": two lines on the board
    if m and len(n) > 24: n = m[1] + '|' + m[2]
    elif len(n) > 26 and '|' not in n:
        w = n.split(' '); b = min(range(1, len(w)), key=lambda i: abs(len(' '.join(w[:i])) - len(n) / 2)) if len(w) > 1 else 0
        if b: n = ' '.join(w[:b]) + '|' + ' '.join(w[b:])
    return n
norm = lambda t: re.sub(r'\W|lakhimpur|kheri', '', t.lower())
STREET = [(r[0], r[1], norm(q)) for s in json.load(open(ST)) for r in s['shops'] for q in r[2].split('|')]   # placed by hand, in order
rows, spots = [], collections.Counter()
for r in pq.read_table(f'{SRC}/place.parquet').to_pylist():
    g = shapely.from_wkb(r['geometry']); x, z = (g.x - 80.778) * 98340, -(g.y - 27.945) * 110800
    if not (-2557 < x < 2163 and -2216 < z < 2548) or not r['names']: continue
    spots[round(x), round(z)] += 1; rows.append((x, z, r['names']['primary'], r['confidence'], r['basic_category'] or '', r['operating_status']))
out = []; why = collections.Counter()
for x, z, n, conf, cat, st in sorted(rows, key=lambda r: -r[3]):
    if conf < MIN or st not in (None, 'open'): why['unsure or closed'] += 1; continue
    if spots[round(x), round(z)] > 2: why['shared pin'] += 1; continue
    if cat == 'gas_station' and 'agency' not in n.lower() and 'gas' not in n.lower(): why['petrol pump'] += 1; continue
    if cat in SKIP or DROP.search(n): why['not a shop board'] += 1; continue
    t = clean(n); key = norm(t)
    if any(len(q) > 5 and (q in key or key in q) and math.hypot(x - a, z - b) < 110 for a, b, q in STREET): why['on a street list'] += 1; continue
    if any(key == k and (not re.search(r'bank|atm', key) or math.hypot(x - a, z - b) < 120) for a, b, *_, k in out): why['twice'] += 1; continue
    kind = next((k for p, k in BYNAME if re.search(p, n, re.I) and cat not in ('hospital', 'bank_or_credit_union', 'financial_service', 'hotel')), None)
    if kind is None: kind = KIND.get(cat, '')
    out.append((round(x), round(z), t, kind, key))
json.dump([o[:4] for o in out], open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(rows), 'places,', len(out), 'boards;', dict(why), collections.Counter(o[3] for o in out))
