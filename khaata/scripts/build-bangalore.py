"""Builds src/data/bangalore.json: real food places in Bangalore, cleaned, de-duplicated and grouped.

Source: Overture Maps Places (CDLA-Permissive-2.0, with Foursquare rows under Apache-2.0 and AllThePlaces CC0).
Input is a parquet of the Overture `places` theme cut to Bangalore. Needs `pip install duckdb`.
Usage: python3 scripts/build-bangalore.py path/to/bangalore.parquet
"""
import collections, json, math, pathlib, re, statistics, sys, unicodedata
import duckdb

AREAS = {
    'Indiranagar': ['indiranagar', 'indira nagar', 'defence colony', 'hal 2nd stage'], 'Koramangala': ['koramangala', 'kormangala'], 'HSR Layout': ['hsr'],
    'Jayanagar': ['jayanagar', 'jaya nagar'], 'JP Nagar': ['jp nagar', 'j p nagar', 'j.p. nagar', 'j.p nagar'], 'BTM Layout': ['btm'], 'Whitefield': ['whitefield', 'itpl', 'hope farm', 'kadugodi'],
    'Marathahalli': ['marathahalli', 'marathalli'], 'Bellandur': ['bellandur', 'bellandur'], 'Sarjapur Road': ['sarjapur road', 'sarjapura road', 'sarjapur main', 'kaikondrahalli', 'haralur'],
    'Electronic City': ['electronic city', 'electronics city'], 'Malleshwaram': ['malleswaram', 'malleshwaram'], 'Rajajinagar': ['rajajinagar', 'rajaji nagar'], 'Basavanagudi': ['basavanagudi', 'gandhi bazaar', 'gandhi bazar'],
    'Banashankari': ['banashankari'], 'MG Road': ['mg road', 'm.g. road', 'm g road', 'mahatma gandhi road', 'church street', 'museum road', 'st marks road', "st. mark's road", 'st. marks road'],
    'Brigade Road': ['brigade road', 'residency road', 'richmond road', 'ashok nagar', 'lavelle road', 'richmond town'], 'Shivajinagar': ['shivajinagar', 'shivaji nagar', 'commercial street', 'infantry road'],
    'Frazer Town': ['frazer town', 'fraser town', 'cooke town', 'cox town', 'mosque road', 'pulikeshi'], 'Kammanahalli': ['kammanahalli', 'kamanahalli'], 'Kalyan Nagar': ['kalyan nagar', 'kalyannagar', 'hrbr', 'banaswadi'],
    'RT Nagar': ['rt nagar', 'r.t. nagar', 'r t nagar'], 'Hebbal': ['hebbal', 'sahakar nagar', 'sahakara nagar', 'sahakarnagar'], 'Yelahanka': ['yelahanka'], 'Yeshwanthpur': ['yeshwanthpur', 'yeshwantpur', 'yesvantpur'],
    'Vijayanagar': ['vijayanagar', 'vijaya nagar'], 'RR Nagar': ['rajarajeshwari nagar', 'rr nagar', 'r.r. nagar', 'rajarajeshwarinagar'], 'Bannerghatta Road': ['bannerghatta road', 'bannerghatta main', 'arekere', 'hulimavu'],
    'Old Airport Road': ['old airport road', 'domlur', 'murugeshpalya', 'kodihalli'], 'CV Raman Nagar': ['cv raman nagar', 'c v raman nagar', 'c.v. raman nagar', 'kaggadasapura'], 'KR Puram': ['kr puram', 'k r puram', 'krishnarajapuram', 'k.r. puram'],
    'Brookefield': ['brookefield', 'brookfield', 'kundalahalli', 'aecs layout'], 'Majestic': ['majestic', 'gandhi nagar', 'gandhinagar', 'chickpet', 'chickpete', 'cottonpet', 'kg road', 'avenue road'], 'Sadashivanagar': ['sadashivanagar', 'sadashiva nagar', 'vasanth nagar', 'vasanthnagar', 'cunningham road', 'palace road'],
    'Ulsoor': ['ulsoor', 'halasuru'], 'Wilson Garden': ['wilson garden', 'shanti nagar', 'shanthinagar', 'shanthi nagar', 'langford'], 'Kengeri': ['kengeri'], 'Nagarbhavi': ['nagarbhavi', 'nagarabhavi'],
    'Thanisandra': ['thanisandra', 'hennur', 'nagawara', 'manyata'], 'Peenya': ['peenya', 'jalahalli', 'dasarahalli'], 'Mahadevapura': ['mahadevapura', 'hoodi', 'garudacharpalya'], 'Bommanahalli': ['bommanahalli', 'hongasandra', 'begur'], 'Uttarahalli': ['uttarahalli', 'kanakapura road', 'konanakunte'],
}
# First match wins, so a named dish beats a broad word. The ids are those in src/engine/flavours.ts.
NAME = [
    ('biryani', r'bir?iyani|biryani|briyani|dum\b|donne'), ('momo', r'\bmomo|dumpling|dim ?sum'), ('pizza', r'pizz|domino'), ('burger', r'burger|mcdonald|wendy'), ('roll', r'\brolls?\b|kathi|frankie|\bwraps?\b|shawarma'),
    ('chaat', r'chaat|chats?\b|pani ?puri|pav bhaji|vada ?pav|golgappa|bhel'), ('dessert', r'ice ?cream|gelato|kulfi|dessert|waffle|creamery|sweets?\b|mithai|cakes?\b|cupcake|donut|doughnut|chocolat|kunafa|pastr|falooda'),
    ('andhra', r'andhra|telugu|telangana|rayalaseema|guntur|nellore|chettinad|nagarjuna|gongura'), ('kerala', r'kerala|malabar|thalassery|kochi|calicut|kozhikode|mallu|malayal|puttu|thattukada|travancore|kappa\b'),
    ('seafood', r'sea ?food|\bfish|mangalore|mangaluru|coastal|karavali|karwar|konkan|malvan|\bprawn|\bcrab'), ('dosa', r'dosa|dose\b|idli|idly|darshini|udupi|udipi|tiffin|upahar|sagar\b|south indian|filter coffee|\bvada|grand\b(?=.*veg)|paakashala|bhavan'),
    ('thali', r'thali|rajasthani|gujarati|marwadi|khandani|\bmess\b|khanavali|jolada'), ('kebab', r'kebab|kabab|tandoor|barbe|\bbbq|grill|arabi|\bmandi\b|lebanese|turkish|persian|afghan|mughal|nawab'),
    ('korean', r'korea|seoul|kimchi'), ('japanese', r'sushi|ramen|japan|izakaya|tokyo|bento'), ('thai', r'\bthai\b|vietnam|burm'), ('mexican', r'taco|mexic|burrito|nacho'), ('pasta', r'pasta|italian|trattoria|osteria|ristorante'),
    ('fried_chicken', r'fried chicken|\bkfc\b|\bwings\b|chicken county'), ('chinese', r'chinese|china|wok\b|noodle|szechuan|sichuan|hakka|mainland|chopstick|dragon|beijing|shanghai'), ('pub', r'brew|\bpub\b|\bbar\b|taproom|lounge|beer|wine|cocktail'),
    ('salad', r'salad|healthy|\bbowl|vegan|protein|millet'), ('north', r'punjab|dhaba|dilli|delhi|lucknow|kashmir|north indian|amritsar|paratha|paneer|butter chicken|hyderabad|bengali|kolkata|bihar|odia|chole|kulcha|rasoi|zaika|swad'),
    ('bakery', r'bake|bakery|bread|patisserie|iyengar'), ('cafe', r'caf[eé]|coffee|roaster|\btea\b|chai|espresso|brunch|breakfast|sandwich|subway|kaapi'),
]
CAT = {
    'bakery': 'bakery', 'cafe': 'cafe', 'coffee_shop': 'cafe', 'tea_room': 'cafe', 'breakfast_and_brunch_restaurant': 'cafe', 'sandwich_shop': 'cafe', 'pizza_restaurant': 'pizza', 'bar': 'pub', 'pub': 'pub', 'brewery': 'pub', 'lounge': 'pub', 'cocktail_bar': 'pub', 'beer_bar': 'pub', 'gastropub': 'pub', 'sports_bar': 'pub', 'wine_bar': 'pub', 'beer_garden': 'pub', 'irish_pub': 'pub', 'hotel_bar': 'pub', 'speakeasy': 'pub', 'tapas_bar': 'pub', 'bar_and_grill_restaurant': 'pub',
    'ice_cream_shop': 'dessert', 'dessert_shop': 'dessert', 'candy_store': 'dessert', 'chocolatier': 'dessert', 'cupcake_shop': 'dessert', 'donut_shop': 'dessert', 'frozen_yogurt_shop': 'dessert', 'gelato': 'dessert', 'indian_sweets_shop': 'dessert', 'pancake_house': 'dessert', 'chinese_restaurant': 'chinese', 'indo_chinese_restaurant': 'chinese', 'dim_sum_restaurant': 'momo', 'dumpling_restaurant': 'momo', 'himalayan_restaurant': 'momo',
    'barbecue_restaurant': 'kebab', 'middle_eastern_restaurant': 'kebab', 'doner_kebab_restaurant': 'roll', 'arabian_restaurant': 'kebab', 'lebanese_restaurant': 'kebab', 'afghani_restaurant': 'kebab', 'persian_restaurant': 'kebab', 'turkish_restaurant': 'kebab', 'steakhouse': 'kebab', 'italian_restaurant': 'pasta', 'burger_restaurant': 'burger', 'american_restaurant': 'burger', 'seafood_restaurant': 'seafood', 'mexican_restaurant': 'mexican', 'japanese_restaurant': 'japanese', 'sushi_restaurant': 'japanese', 'ramen_restaurant': 'japanese', 'korean_restaurant': 'korean', 'thai_restaurant': 'thai', 'vietnamese_restaurant': 'thai', 'burmese_restaurant': 'thai',
    'salad_bar': 'salad', 'health_food_restaurant': 'salad', 'vegan_restaurant': 'salad', 'mediterranean_restaurant': 'salad', 'indian_restaurant': 'indian', 'asian_restaurant': 'chinese', 'asian_fusion_restaurant': 'chinese', 'pan_asian_restaurant': 'chinese',
}
SKIP_CAT = {'internet_cafe', 'hookah_bar', 'winery', 'distillery', 'milk_bar', 'beverage_shop', 'cafeteria', 'food_court', 'food_truck_stand', 'delicatessen'}
JUNK = re.compile(r'cater|paying guest|\bpg\b|hostel|consult|supplier|wholesale|distribut|equipment|home ?made|home chef|franchise|pvt|private limited|\bltd\b|\bllp\b|cloud kitchen|classes|academy|training|stores?\b|super ?market|provision|party hall|convention|\bwines?\b|wine shop|\bmrp\b|liquor|spirits|\btasmac\b|\bhr\b|jobs?\b|delivery|canteen|corporate|\bteam\b|warehouse|factory|testing|closed|resort|apartment|residency|lodge|\bfoods? products?\b|masala (?:products|powder)|cake (?:order|artist)|customi[sz]ed|home bak', re.I)
# Veena Stores is an idli place, whatever its name says.
ALLOW = re.compile(r'veena stores|corner house|airlines', re.I)
# Places most of the city knows, so the first cards are ones people have an opinion on. An editorial starter list, not ratings.
# name pattern, kind, what it is known for, and optionally the only area it counts in.
CLASSICS = [
    (r'^vidyarthi bhavan', 'dosa', ['Masala dosa'], 'Basavanagudi'), (r'^CTR \(', 'dosa', ['Benne masala dosa'], 'Malleshwaram'), (r'^mtr\b|mavalli tiffin', 'dosa', ['Rava idli', 'Masala dosa'], None),
    (r"^brahmin'?s'? coffee bar", 'dosa', ['Idli vada with chutney'], None), (r'^veena stores', 'dosa', ['Idli'], 'Malleshwaram'), (r'rameshwaram cafe', 'dosa', ['Ghee podi dosa', 'Filter coffee'], None), (r'^taaza thindi', 'dosa', ['Masala dosa'], None), (r'^umesh dosa|^umesh refreshment', 'dosa', ['Dosa'], None),
    (r'^airlines hotel', 'dosa', ['Dosa under the trees'], None), (r'meghana (foods|biryani)', 'biryani', ['Chicken boneless biryani'], None), (r'^nagarjuna', 'andhra', ['Andhra meals', 'Andhra chilli chicken'], None), (r'^nandhana palace|^nandhini', 'andhra', ['Andhra biryani', 'Andhra meals'], None), (r'^shivaji military', 'biryani', ['Donne biryani'], None), (r'ranganna military', 'biryani', ['Military hotel mutton dishes'], None),
    (r'^empire( restaurant| hotel)?\b', 'kebab', ['Empire special kebab', 'Ghee rice'], None), (r'^truffles', 'burger', ['All American cheese burger'], None), (r'^corner house', 'dessert', ['Death by Chocolate'], None), (r"^koshy'?s", 'cafe', ['All-day breakfast', 'Coffee'], None), (r'^toit\b', 'pub', ['Craft beer', 'Pizza'], None), (r'^arbor brewing', 'pub', ['Craft beer'], None),
    (r'^windmills craft', 'pub', ['Craft beer', 'Live jazz'], None), (r'^byg brewski', 'pub', ['Craft beer'], None), (r'^karavalli', 'seafood', ['Coastal seafood'], None), (r"^glen'?s bake ?house", 'bakery', ['Red velvet cupcakes'], None), (r'^brik oven', 'pizza', ['Sourdough pizza'], None), (r'^third wave coffee', 'cafe', ['Coffee'], None), (r'^blue tokai', 'cafe', ['Coffee'], None),
    (r'^chinita', 'mexican', ['Tacos', 'Burritos'], None), (r'^the only place', 'kebab', ['Steaks'], None), (r'^the black pearl', 'kebab', ['Barbecue buffet'], None), (r'^barbeque nation', 'kebab', ['Grills at the table'], None), (r'^imperial restaurant|^hotel imperial', 'kebab', ['Kebabs', 'Ghee rice'], None), (r"^hole in the wall", 'cafe', ['Breakfast'], None), (r'^rasovara', 'thali', ['Rajasthani thali'], None), (r'^rajdhani', 'thali', ['Gujarati and Rajasthani thali'], None),
    (r'^fanoos', 'roll', ['Sheekh rolls'], None), (r"^savoury", 'roll', ['Shawarma'], None), (r'^mainland china', 'chinese', ['Chinese'], None), (r'^milano ice', 'dessert', ['Gelato'], None), (r"^lakeview milk", 'dessert', ['Sundaes'], None), (r'^cafe max', 'pasta', ['German food'], None), (r'^sly granny', 'pub', ['Cocktails'], None), (r"^harima", 'japanese', ['Sushi'], None), (r'^social\b|(koramangala|indiranagar|church street|hsr|whitefield|sarjapur) social$', 'pub', ['Cocktails', 'Bar food'], None),
    (r'^adigas?\b|^vasudev adiga', 'dosa', ['Dosa', 'Filter coffee'], None), (r'^a2b\b|^adyar anand', 'dosa', ['Mini tiffin'], None), (r'^maiyas', 'dosa', ['South Indian meals'], None), (r'^kota kachori', 'chaat', ['Kachori'], None), (r'^anand sweets', 'dessert', ['Indian sweets'], None), (r'^asha sweet', 'dessert', ['Indian sweets'], None), (r'^k\.?c\.? ?das', 'dessert', ['Rasgulla'], None), (r'^smoor', 'dessert', ['Chocolate cakes'], None), (r'^permit room', 'pub', ['Cocktails', 'South Indian bar food'], None), (r'^burma burma', 'thai', ['Khow suey'], None), (r'^phobidden', 'thai', ['Pho'], None), (r'^little italy', 'pasta', ['Vegetarian pasta'], None), (r'^biergarten', 'pub', ['Craft beer'], None),
]
# One kitchen or brand, listed under many spellings.
CANON = [(r'^(ctr|central tiffin room|shri sagar hotel|shri sagar)\b', 'CTR (Shri Sagar)'), (r'^mtr\b|^mavalli tiffin', 'MTR'), (r"^glen'?s bake ?house", "Glen's Bakehouse"), (r'^(vasudev )?adigas?\b|^(vasudev )?adiga.s\b', "Adiga's"), (r'^a2b\b|^adyar anand', 'A2B'), (r'^anand sweets', 'Anand Sweets'), (r'^asha sweet', 'Asha Sweets'), (r'^k\.?c\.? ?das', 'KC Das'),
         (r'^truffles', 'Truffles'), (r'^toit\b', 'Toit'), (r'^corner house', 'Corner House'), (r'^blue tokai', 'Blue Tokai'), (r'^third wave coffee', 'Third Wave Coffee'), (r'^chinita', 'Chinita'), (r'^smoor', 'Smoor'), (r'^burma burma', 'Burma Burma'), (r'^little italy', 'Little Italy'), (r'^savoury\b', 'Savoury'), (r'^fanoos', 'Fanoos'), (r'^brahmin', "Brahmin's Coffee Bar"), (r'^umesh refresh', 'Umesh Refreshments'),
         (r'^nagarjuna', 'Nagarjuna'), (r'^nandhini', 'Nandhini'), (r'^meghana', 'Meghana Foods'), (r'^empire', 'Empire Restaurant'), (r'^caf[eé] coffee day|^ccd\b', 'Café Coffee Day'), (r'^domino', "Domino's Pizza"), (r'^mcdonald', "McDonald's"), (r'^pizza hut', 'Pizza Hut'), (r'^subway', 'Subway'), (r'^kfc\b', 'KFC'), (r'^starbucks', 'Starbucks'), (r'^burger king', 'Burger King'), (r'^chaayos', 'Chaayos'), (r'^chai point', 'Chai Point'), (r'^rajdhani', 'Rajdhani'), (r'^imperial rest', 'Imperial Restaurant')]
VEG = re.compile(r'\b(pure|only)? ?veg\b(?!.*non)|vegetarian|udupi|udipi|brahmin|sattvi|satvi|iskcon|govinda|jain\b', re.I)
NONVEG = re.compile(r'non.?veg|chicken|mutton|biryani|fish|meat|military|kebab', re.I)

def clean(n):
    n = unicodedata.normalize('NFKC', n)
    n = re.split(r'\s*(?:[|•@(\[]|,|\s[-–—]\s|\s-|- )\s*', n)[0].strip(' .-_,&*"\'')
    if n.isupper() and len(n) > 5: n = ' '.join(w if len(w) <= 3 and w not in ('THE', 'AND', 'HOT', 'BAR', 'PUB', 'TEA', 'NEW', 'SRI') else w.capitalize() for w in n.split())
    elif n.islower(): n = n.title()
    return re.sub(r'\s+', ' ', n)
key = lambda s: re.sub(r'[^a-z0-9]', '', re.sub(r"\b(the|restaurant|hotel|cafe|family|veg|and|bar|pure|new|bangalore|bengaluru|indian|kitchen)\b", '', unicodedata.normalize('NFKD', s.lower()).replace('&', ' ')))
km = lambda a, b: math.hypot((a[0] - b[0]) * 111, (a[1] - b[1]) * 108.3)

rows = duckdb.connect().execute("""select names.primary, taxonomy.primary, taxonomy.alternates, confidence, addresses, bbox.ymin, bbox.xmin, len(coalesce(websites, [])), list_distinct(list_transform(sources, lambda s: s.dataset)), brand.names.primary
  from read_parquet(?) where list_contains(taxonomy.hierarchy, 'food_and_drink') and operating_status = 'open' and names.primary is not null""", [sys.argv[1]]).fetchall()
area_re = {a: re.compile(r'\b(' + '|'.join(map(re.escape, ws)) + r')\b', re.I) for a, ws in AREAS.items()}
def said(addresses, name):
    text = ' '.join((a.get('freeform') or '') + ' ' + (a.get('locality') or '') for a in addresses or []) + ' ' + name
    found = [(m.start(), a) for a, r in area_re.items() if (m := r.search(text))]
    return min(found)[1] if found else None

pts = collections.defaultdict(list)
for r in rows:
    if (a := said(r[4], r[0])): pts[a].append((r[5], r[6]))
centre = {a: (statistics.median(p[0] for p in v), statistics.median(p[1] for p in v)) for a, v in pts.items()}

why = collections.Counter(); out = []
for name, cat, alts, conf, addr, lat, lng, web, sources, brand in rows:
    n = clean(name)
    n = next((c for p, c in CANON if re.search(p, n, re.I)), n)
    known = next((c for c in CLASSICS if re.search(c[0], n, re.I)), None)
    if not (2 < len(n) <= 42) or not (re.search(r'[A-Za-z]{2}', n) or n == 'A2B') or re.search(r'[^\x00-\u024f’‘“”]', n): why['name'] += 1; continue
    if JUNK.search(name) and not ALLOW.search(name): why['junk'] += 1; continue
    if cat in SKIP_CAT: why['category'] += 1; continue
    if conf < (0.4 if known else 0.55): why['confidence'] += 1; continue
    a = said(addr, name)
    # An address can be wrong or vague: believe it only if the point is near that area.
    if not a or km(centre[a], (lat, lng)) > 3.5: a = min(centre, key=lambda x: km(centre[x], (lat, lng)))
    if km(centre[a], (lat, lng)) > 6: why['outside'] += 1; continue
    if known and known[3] and known[3] != a: known = None
    kinds = [known[1]] if known else []
    for k, p in NAME:
        if re.search(p, name, re.I) and k not in kinds: kinds.append(k)
    for c in [cat, *(alts or [])]:
        k = CAT.get(c)
        # "Indian restaurant" says little, so it counts only when nothing better is known.
        if k and k not in kinds and not (k == 'indian' and kinds): kinds.append(k)
    veg = bool((cat == 'vegetarian_restaurant' or VEG.search(name)) and not NONVEG.search(name))
    real = [s for s in sources if s != 'Overture']
    out.append({'n': n, 'a': a, 'lat': lat, 'lng': lng, 'k': kinds[:3], 'v': veg, 'c': known, 'conf': conf, 'web': bool(web), 'src': len(real), 'key': key(n) or key(name)})

# "Savoury Kammanahalli" is the Kammanahalli branch of Savoury, if Savoury is listed elsewhere too.
plain = {p['key'] for p in out}
tail = re.compile(r'[ ,]+(?:' + '|'.join(re.escape(w) for a, ws in AREAS.items() for w in sorted({a.lower(), *ws}, key=len, reverse=True)) + r')$', re.I)
for p in out:
    base = tail.sub('', p['n'])
    if base != p['n'] and len(base) > 2 and key(base) in plain: p['n'], p['key'] = base, key(base)

# The same kitchen is often listed several times, a few metres apart.
out.sort(key=lambda p: (-bool(p['c']), -p['conf'], -p['src']))
seen = collections.defaultdict(list); uniq = []
for p in out:
    if any(km((q['lat'], q['lng']), (p['lat'], p['lng'])) < (0.7 if p['c'] else 0.35) for q in seen[p['key']]): why['duplicate'] += 1; continue
    seen[p['key']].append(p); uniq.append(p)
areas = sorted(centre); kinds = sorted({k for p in uniq for k in p['k']})
known_for = sorted({tuple(p['c'][2]) for p in uniq if p['c']})
def quality(p): return round(min(1, max(0, (p['conf'] - 0.5) * 1.3) + 0.15 * p['web'] + 0.12 * (p['src'] > 1) + 0.05 * min(4, len(seen[p['key']]) - 1)) * 9)
uniq.sort(key=lambda p: (p['a'], p['n']))
data = {
    'source': 'Overture Maps Places, April 2026', 'areas': [[a, round(centre[a][0], 4), round(centre[a][1], 4)] for a in areas], 'kinds': kinds, 'knownFor': [list(x) for x in known_for],
    # name, lat, lng, area, kinds, flags (1 = says it is vegetarian), quality 0-9, branches, known-for index or -1
    'places': [[p['n'], round(p['lat'], 5), round(p['lng'], 5), areas.index(p['a']), [kinds.index(k) for k in p['k']], int(p['v']), quality(p), len(seen[p['key']]), known_for.index(tuple(p['c'][2])) if p['c'] else -1] for p in uniq],
}
path = pathlib.Path(__file__).parent.parent / 'src/data/bangalore.json'
path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
print(len(rows), 'read,', len(uniq), 'kept,', dict(why), f'{path.stat().st_size / 1e3:.0f} KB')
print('with a kind', sum(bool(p['k']) for p in uniq), 'veg', sum(p['v'] for p in uniq), 'classics', sum(bool(p['c']) for p in uniq))
print(collections.Counter(p['a'] for p in uniq).most_common()); print(collections.Counter(p['k'][0] if p['k'] else None for p in uniq).most_common())
got = {c[0]: [f"{p['n']}/{p['a']}" for p in uniq if p['c'] is c] for c in CLASSICS}
if '-v' in sys.argv:
    for c, v in got.items(): print(len(v), c, v[:5])
