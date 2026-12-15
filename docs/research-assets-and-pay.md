# Research: what devotees pay for, real assets we can use, how rival mandirs look

Written 2026-12-15 by research agent C, against brief v1 §5–§7 and §10.

**How this was gathered.** The sandbox could only reach github.com, raw.githubusercontent.com, storage.googleapis.com, npm and PyPI. Wikimedia, Freesound, the Play Store, App Store pages, Inc42, TechCrunch and Reddit were all blocked to direct fetch. So:
- Press figures come from web-search result snippets. The underlying articles could not be opened.
- Licences on Commons and Freesound pages could not be re-checked from here. They are taken from credit files in other people's GitHub repos and flagged as such.
- One primary source was read directly: Sri Mandir's own public npm package.

Labels used below: **[verified]** means we read it at the source; **[press]** means it came from news coverage through search snippets; **[unverified]** means one secondary source, or our inference.

---

## A. Money: what Indian devotional apps charge for

### A1. Sri Mandir (AppsForBharat), the market leader

| Item | Figure | Status / source |
|---|---|---|
| Revenue | FY24 ₹18.5–18.6 Cr. FY25 ₹69.6 Cr operating revenue (Inc42). Founder has claimed ₹82.2 Cr, and the CEO a ">₹100 Cr run-rate". Net loss ₹45.3 Cr in FY25. | [press] [Inc42 FY25](https://inc42.com/?p=541144), [Inc42 financials](https://inc42.com/company/appsforbharat/financials/), [Entrackr](https://entrackr.com/news/appsforbharat-raises-20-mn-in-series-c-round-9451578) |
| Revenue mix | Puja services and chadhava offerings are roughly an even split. Sri Yatra (pilgrimage) is small, about ₹25 lakh in FY25. | [press] [Inc42 feature](https://inc42.com/startups/can-appsforbharat-build-the-uber-or-airbnb-for-indias-spiritual-tech-market/) |
| Volume | About 52 lakh online pujas and chadhavas in a year, across 70+ temples. 30 M downloads since 2020. | [press] same, plus [TechCrunch 2024](https://techcrunch.com/2024/09/09/sri-mandir-is-on-a-quest-to-digitize-indias-devotional-journey/) |
| Users | About 3.5 M MAU, of which about 90 k are outside India. Six-month retention about 55%. Separately, 700 k registered users outside India, growing 15% a quarter. | [press] [TechCrunch Jun 2025](https://techcrunch.com/2025/06/30/sri-mandir-keeps-investors-hooked-as-digital-devotion-grows/) (seen via syndicated copies) |
| ARPU | About **₹7,000 (~$81) abroad vs ₹600–800 in India**. Average monthly spend abroad is about $100. | [press] TechCrunch Jun 2025 |
| Share of revenue from abroad | 25% in one TechCrunch piece, "nearly 20%" in another. The figures conflict, so take roughly a fifth to a quarter. Main overseas markets are the US, then Canada, the UK and the Gulf. | [press] TechCrunch; [NewsBytes](https://www.newsbytesapp.com/news/science/everything-we-know-about-sri-mandir-devotional-app/story) |
| Take rate | 20–25% overall. About 25% is kept on pooled (group) pujas. | [press] TechCrunch Jun 2025 |
| Personal puja price | **₹851 for one person** ("Individual Puja"), ₹1,251 for two ("Partner"), ₹2,001–2,101 for four ("Family + Bhog"), ₹2,501–3,001 for six. The US locale shows **$51 for one person**. A video arrives in 2–5 days; app pages say anywhere from 24–48 h to 3–5 days. | [press/search snippets of srimandir.com pages] e.g. [en-US epuja](https://www.srimandir.com/en-US/epuja/2032-ayodhya-diwali-deep-mahotsav-20th-oct-25) |
| Live-puja offerings ("Live Arpan") | **Pranam ₹49, Shraddha ₹101, Bhakti ₹152, Custom amount.** Prasad add-ons: Sindoor ₹51, Peda ₹101, both for ₹121 ("20% off"). | **[verified]** in code: npm `@srimandir/daily-live-puja` v6.37.4 (MIT), fallback data in `dist/daily-live-puja.js` |
| Subscription (new) | "**Unlimited Daily Puja**". A free "7-Day Journey" of a 15-minute live puja, streamed from a ghat through an embedded YouTube player. After day 7 it becomes a **weekly** subscription ("/ Week", "No charge today. Cancel Anytime", "BEST VALUE" badge). Benefits listed: unlimited live access and WhatsApp reminders before the puja. Users can write a manokamna in live chat and offer Live Arpan during the stream. The weekly price is served by the API and is not in the package. | **[verified]** same npm package, `dist/constants/dlp.constants.d.ts`. [npm page](https://www.npmjs.com/package/@srimandir/daily-live-puja) |
| App Store subscription | $4.99 / month, $12.99 / 3 months, $29.99 / year. What these unlock is **unknown**. | [unverified] App Store listing snippet plus [JustUseApp](https://justuseapp.com/en/app/1637621461/sri-mandir-puja-chadhava/reviews) |
| Free | Setting up a virtual temple, lighting a diya, offering flowers, ringing the bell, blowing the shankh, plus bhajans, aartis, chalisas and panchang. | [press] [srimandir.com/aboutus](https://www.srimandir.com/aboutus/en), [WebCatalog](https://webcatalog.io/apps/sri-mandir) |

### A2. Others

| App | What it charges for | Numbers | Source |
|---|---|---|---|
| **VAMA** | E-puja and temple services (revenue share with temples) make up about 70% of revenue. Astrology and VAMA Mall make up about 30%. NRI services were "planned". | Revenue about ₹19.5–24 Cr (sources conflict). 600 k MAU. 250+ temples. Contribution-margin positive. Raised ₹22 Cr pre-Series A at a ₹147 Cr valuation. | [press] [Outlook Business](https://www.outlookbusiness.com/start-up/investors/spiritual-tech-start-up-vama-raises-22-cr-in-pre-series-a-funding-round), [Inc42](https://inc42.com/startups/how-vama-is-tapping-into-indias-58-6-bn-spiritual-tech-market/) |
| **Utsav** | Puja bookings, pujari consultations, e-prasad, personalised rituals. | About 2.5 lakh orders a month (company claim). Revenue up 8× since the last round. ₹36 Cr Series A (Atomic Capital). | [press] [Inc42](https://inc42.com/buzz/spiritual-tech-startup-utsav-raises-₹36-cr-to-expand-temple-network/), [Entrackr](https://entrackr.com/snippets/utsav-raises-rs-36-cr-in-series-a-led-by-atomic-capital-12431868) |
| **Dharmayana** | Low-cost Archana and Chadhava plus a free birthday puja as the way in. Then custom handwritten kundalis, astrology, and guided rituals at sacred sites. | 500 k users, 100 k+ MAU (self-reported). $500 k pre-seed. | [press] [Tribune / PR](https://www.tribuneindia.com/news/business/dharmayana-daily-hindu-app-raises-usd-500k-in-pre-seed-after-a-strong-bootstrapped-year) |
| **VR Devotee** (2018) | Live VR darshan subscription at ₹89 / month. | Old data. | [press] [YourStory 2018](https://yourstory.com/2018/05/vr-devotee-gets-gods-closer-image-processing-vr) |
| **Moksha Nidhi** | ₹199 / year: ad-free, unlimited songs and downloads. | – | [unverified] App Store snippet |
| **Bhagavan: Hindu Daily Practice** | $2.99 / month, $49.99 / year, $5.99 / week. | – | [unverified] App Store snippet |
| **Saregama Bhakti** | One-time in-app purchases, $0.99–6.99. | – | [unverified] App Store snippet |
| "Devotee", "Shubh" | No app matching these names was found. | – | – |

Real-world price anchors: India Post temple prasad costs ₹251 (200 g) or ₹501 (500 g) including Speed Post. Kashi Vishwanath's own bel-patra archana costs ₹500.

### A3. What this means for brief §7

**Top 3 pay insights**
1. **Money is made on real-world acts, not on virtual ones.** Every rupee of reported revenue at Sri Mandir, VAMA and Utsav comes from a real puja, chadhava or prasad done in a temple in the user's name, with video proof. Tickets range from ₹49 to ₹851 in India and $51 abroad. We found no evidence of anyone earning meaningfully from *virtual* cosmetics such as frames or virtual lamps.
2. **The NRI user is worth about 10× an Indian user**: about ₹7,000 vs ₹600–800 ARPU, and about $100 a month spend abroad. A fifth to a quarter of Sri Mandir's revenue comes from roughly 2.5% of its MAU. Our abroad price of $2.99 / $19.99 is *below* Sri Mandir's $4.99 / $29.99, so there is room to go higher abroad.
3. **The leader is now testing subscriptions, around a daily live ritual.** The model is a 7-day free "journey", then a weekly charge, with small Live Arpan tips (₹49 / ₹101 / ₹152) inside the stream and WhatsApp reminders. The recurring product is *presence at a live ritual every day*, not a feature unlock.

**§7 paywall moments vs evidence**

| Brief moment | Evidence | Verdict |
|---|---|---|
| Adding a second deity | Indirect. A Sri Mandir review complains of being "not allowed to change temples without paying" ([JustUseApp](https://justuseapp.com/en/app/1637621461/sri-mandir-puja-chadhava/reviews)). So rivals gate this, and users resent it. | **Partly supported.** Keep it, but let users *switch* their one deity for free. Charge only for *having several at once*. |
| Choosing a premium mandir frame | None found. | **Unsupported.** Cosmetic. Treat it as a Plus perk, not as the reason to buy. |
| Starting akhand jyoti (virtual) | None found for a virtual lamp. The paid pattern that exists is a real deep-daan or jyoti *at a temple*, with video. | **Weak as a virtual feature.** Strong if a real lamp is lit at a partner temple (Seva tier). Consider pairing them later. |
| Downloading a bhajan | Weak. Moksha Nidhi (₹199 / yr) and Saregama Bhakti charge for this, but free YouTube and streaming apps compete. | **Weak.** Fine inside Plus, but not a headline reason to pay. |

**What the evidence suggests §7 is missing**
- A **live daily aarti** with small, honest offerings. Sri Mandir's Live Arpan tiers, Pranam ₹49 / Shraddha ₹101 / Bhakti ₹152, are the closest proven pattern to our "Seva later".
- A **personal sankalp puja** with name and gotra at a known temple, around ₹851 in India and about $51 abroad, with video proof.
- **Prasad by post**, which has known real-world prices of ₹251–501.

**Not known: there is no data on**
- conversion rates;
- what Sri Mandir's $4.99 plan actually unlocks;
- the weekly subscription price;
- whether ₹99 / month converts in this category.

The nearest benchmarks are ₹199 / year (Moksha Nidhi) and ₹89 / month (VR Devotee, 2018).

**Watch-outs**
- **Streaks.** Sri Mandir's own package ships a "Your 7-Day Journey" streak ("3 of 7 days attended. Keep going!"). It is gentle and not shaming, which is consistent with our §8 rule.
- **Social proof in their code.** The same package hard-codes "1.2L+ Devotees" and "4.9 Rating" as social proof. That is the kind of claim §8 forbids unless it is true for us.

---

## B. Real visuals and sounds we can legally use

### B1. What is reachable from this sandbox

| Host | Result |
|---|---|
| raw.githubusercontent.com, github.com (git clone) | Works |
| registry.npmjs.org, pypi.org | Works |
| storage.googleapis.com | Reachable, but no relevant asset was found on it |
| upload/commons.wikimedia.org, freesound.org, cdn.freesound.org, archive.org, metmuseum.org, openverse, loc.gov, artic.edu, lh3.googleusercontent.com, jsdelivr, unpkg, huggingface | **Blocked** (proxy 403) |

So the only route to real assets was **other public GitHub repos that already bundle public-domain or CC0 files and document where each came from**.

The npm and PyPI searches found **no package bundling public-domain deity images or temple sounds**. The npm hits are text (`hindu-devotional-texts`) or panchang libraries.

### B2. Images obtained

Every file below is in its own folder under `/tmp/claude-0/s/612963598012/scratchpad/assets-candidates/<folder>/`, next to a `LICENSE.txt`. All of them are works by Raja Ravi Varma (d. 1906), the Ravi Varma Press (c. 1894–1910s), or older Indian painting. The work itself is public domain. Faithful 2D photographs of it are PD-Art per Wikimedia Commons. **Caveats that apply to all of them:**
- The Commons licence comes from the source repo's credit file. It was not re-checked by us.
- The hosting repos have no LICENSE of their own.
- Before shipping, re-download the full-resolution original from the Commons URL and keep its file-page licence tag.

| Folder | Deity (our id) | Work | Px | Original (Commons) | Fetched from |
|---|---|---|---|---|---|
| `ganesha-riddhi-siddhi-rvpress` | ganesha | Ganesha with Riddhi and Siddhi, Ravi Varma Press c.1910 | 707×1000 | `File:Ganesh_himself_has_two_wives,_Riddhi_and_Siddhi,_as_in_this_domestic_pose_from_the_Ravi_Varma_Press,_c.1910.jpg` | vamshikrishna-1234/magic-ar @54d0b89 (has CREDITS.md) |
| `ganesha-riddhi-siddhi-alt` | ganesha | Riddhi Siddhi Ganapathi (low-res) | 267×388 | `File:Riddhi_Siddhi_Ganapathi.jpg` | magic-ar |
| `lakshmi-rrv-1896` | lakshmi | Goddess Lakshmi, 1896 | 1057×1496 | `File:Raja_Ravi_Varma,_Goddess_Lakshmi,_1896.jpg` | magic-ar |
| `saraswati-rrv` | saraswati | Goddess Saraswati (oleograph) | 1920×2640 | `File:Raja_Ravi_Varma,_Goddess_Saraswati.jpg` | magic-ar |
| `shiva-parvati-nandi-oleograph` | shiva | Shiva, Parvati and Nandi, oleograph | 698×1024 | `File:An_Oleograph_of_Shiva,_Parvati_and_Nandi_by_Raja_Ravi_Varma.jpg` | magic-ar |
| `ganga-descent-shiva-rrv` | shiva | Descent of Ganga | 582×800 | `File:Ravi_Varma-Descent_of_Ganga.jpg` | magic-ar |
| `hanuman-sanjeevani-rvpress` | hanuman | Hanuman fetches the herb-bearing mountain, RV Press 1910s | 1920×2788 | `File:Hanuman_fetches_the_herb-bearing_mountain,_in_a_print_from_the_Ravi_Varma_Press,_1910's.jpg` | magic-ar |
| `hanuman-carrying-rama-malwa` | hanuman / ram | Hanuman carrying Rama, Malwa, mid-17th c. (National Museum, New Delhi). Landscape narrative, not a portrait. | 1200×833 | `File:Hanuman_carrying_Rama_on_his_shoulders.jpg` | Samir-Khadka/bholeynath @4a6ffd8 (has CREDITS.md) |
| `krishna-yashoda-rrv` | krishna | Yashoda with Krishna | 972×1200 | `File:Yashoda_with_Krishna,_Raja_Ravi_Varma.jpg` | magic-ar |
| `krishna-envoy-rrv` | krishna | Sri Krishna as Envoy (NGMA) | 800×1105 | probably `File:Sri_Krishna_as_Envoy.jpg` **[unverified match]** | neel-jay/rajaravivarma @960f512 (no credits file) |
| `krishna-govardhan-miskin-met` | krishna | Miskin, Krishna holds up Govardhan, c.1590–95, The Met (**CC0**, Met Open Access) | 837×1200 | `File:Krishna_Holds_Up_Mount_Govardhan_to_Shelter_the_Villagers_of_Braj,_ca.1590–95,_The_Met.jpg` | bholeynath |
| `radha-krishna-rrv` | krishna | Radha Krishna (attributed) | 496×683 | **unknown** | neel-jay/rajaravivarma |
| `rama-varuna-rrv` | ram | Rama conquers Varuna | 1280×1766 | `File:Rama_conquers_Varuna,_the_sea_god.jpg` | magic-ar |
| `kartikeya-murugan-rrv` | kartikeya | Murugan on peacock | 2545×3474 | probably `File:Murugan_by_Raja_Ravi_Varma.jpg` **[unverified match]** | neel-jay/rajaravivarma |

We checked a contact sheet visually: each file shows the work it is labelled as. The 45 MB `goddess-saraswati.jpg` in neel-jay/rajaravivarma was skipped because it is over the 20 MB limit.

**Commons file names to fetch later for the gaps.** All are PD per other repos' credit files and unverified by us.
- **Vishnu**: `File:"Garuda_Vahan_Vishnu,"_from_the_Ravi_Varma_studio,_c.1910's_Source-_ebay,_Oct._2009.jpg`. Also Wellcome Collection *Vishnu on Shesha* chromolithograph, **Public Domain Mark** ([wellcomecollection.org/works/nbqvmr6r](https://wellcomecollection.org/works/nbqvmr6r)), and Met 849523 *Shesh Narayana* (rights not checked).
- **Ganesha (more)**: `File:Ganapati1.jpg`.
- **Shiva (family)**: `File:Shiva_Parvati_Ganesha.jpg`; `File:Siva-parvati-by-raja-ravi-varma.jpg` (attribution uncertain).
- **Lakshmi (alt)**: `File:Ravi_Varma-Lakshmi.jpg`; `File:Goddess_Lakshmi_by_Raja_Ravi_Varma.jpg`; `File:Raja_Ravi_Varma,_Goddess_Lakshmi_(Oleograph_print).jpg`.
- **Saraswati (oil, 1896, Fateh Singh Museum)**: `File:Saraswati.jpg`.
- **Ram**: `File:Ravi_Varma-Rama-breaking-bow.jpg`.
- **Krishna (more)**: `File:Krishna_as_Envoy,_by_Raja_Ravi_Varma.jpg`; `File:Radha_in_the_Moonlight.jpg`.
- **Durga**: no clean PD Commons file found.
  - A Ravi Varma Press *Durga Mahishasuramardini* and an *Ashtabhujadevi* (1900) are on Google Arts & Culture, but the rights holder there is the lending collection.
  - `File:Durga_Mahisasuramardini.JPG` is Guler school, early 18th c.
  - `File:Kali_by_Raja_Ravi_Varma.jpg` exists.
  - **This is a gap.**
- **Surya**: nothing found. **Gap.**
- **Shani**: candidates only:
  - the 1842 engraving in E. A. Rodrigues, *The Complete Hindoo Pantheon* (PD by age);
  - Cleveland Museum of Art *Navagraha* 1971.61 (open access);
  - UMMA 1987.1.248 (c.1840).

  None is verified. **Gap.**

Other repos whose credit files record exact Commons file names are good leads:
- `bhaavatech-source/medhaa` (`apps/medhaa-smriti/assets/puranic-art/ARTWORK-CREDITS.md`): the Dashavatara set. Its bundled files are 500 px thumbnails.
- `dwgx/designers-brain` (`…/_images/ravi_varma/MANIFEST.md`): 17 works, with museum and collection data.

### B3. Sounds obtained

All are **CC0-1.0** per `citta/ASSETS_LICENSES.md` in `harsha-kadekar/citta` @f2d0a0d. That repo is MIT-licensed, and its test suite enforces the licence table. The files are Freesound **128 kbps MP3 previews**. For production, download the original WAVs from Freesound.

| Folder (under `assets-candidates/`) | Sound | Length | Freesound original | Cross-check |
|---|---|---|---|---|
| `sound-indian-temple-bell-ganiket` | Indian temple bell (trimmed to 10 s) | 10.0 s | [466652 by ganiket](https://freesound.org/people/ganiket/sounds/466652/) | Also listed as CC0 in naraniwal007/nakshveda-sounds |
| `sound-ghanta-horst` | Ghanta, puja hand bell, leather mallet | 45.4 s | [274316 by the_very_Real_Horst](https://freesound.org/people/the_very_Real_Horst/sounds/274316/) | Also listed as CC0 in nakshveda-sounds |
| `sound-hindu-temple-bells-barryshamir` | Bells at a Hindu temple (may contain ambience: **listen before use**) | 23.9 s | [876449 by barryshamir](https://freesound.org/people/barryshamir/sounds/876449/) | – |
| `sound-shiva-bells-grololo` | Shiva temple bells | 30.1 s | [34870 by grololo](https://freesound.org/people/grololo/sounds/34870/) | – |
| `sound-brass-bell-craigsmith` | Brass hand bell (mono) | 13.0 s | [479978 by craigsmith](https://freesound.org/people/craigsmith/sounds/479978/) | – |
| `sound-singing-bowl-mttvn` | E-flat Tibetan singing bowl, struck | 12.6 s | [535950 by mttvn](https://freesound.org/people/mttvn/sounds/535950/) | – |
| `sound-tibetan-bell-steaq` | Bright Tibetan bell | 15.5 s | [346328 by steaq](https://freesound.org/people/steaq/sounds/346328/) | – |

**Shankh: not obtained.**
- Candidate [rsn267 / 746592](https://freesound.org/people/rsn267/sounds/746592/) is listed as CC0 in `naraniwal007/nakshveda-sounds/SOURCES.md`, along with damru 746591, manjira 418152, kartal 65492, tanpura 194435 and others.
- We did **not** download from that repo: its rendered mixes are "© AXIORA GLOBAL SYSTEMS, all rights reserved". Only its *source list* is useful.
- Freesound 439477 (a shankh) is CC BY-NC, so it is **not usable**.

**Not found**
- A CC0 diya or match strike.
- Petals.
- A full aarti recording. The brief already says we must own this one.

More CC0 Commons leads that could not be fetched:
- `File:Bell-ring.flac` (qubodup, CC0)
- `File:415061_gsb1039_clock-chime-tubebells-handbells-vibes.wav` (CC0)

`File:The_sound_of_a_singing_bowl.wav` is CC BY 4.0, so it needs attribution.

### B4. Recommendation

- The 7 sounds and about 10 of the images are good enough to **unblock design and prototyping now**. They are real devotional art and real bells, not vectors.
- Before release:
  - re-fetch the originals from Commons and Freesound on a machine with open network, and archive each file-page licence;
  - commission or license Durga, Surya and Shani, plus a portrait-format single-figure Vishnu and Ram;
  - record the shankh and the aarti ourselves.
- **Image quality note.** Most Ravi Varma works are multi-figure narratives (Yashoda milking a cow, Rama at the sea). Only Lakshmi, Saraswati, Murugan, the Ganesha press print, the Hanuman press print and the Shiva oleograph work as a full-screen frontal "darshan" portrait. Plan crops accordingly.

---

## C. How rivals render the virtual mandir, and what users say

### C1. What the screens are (from descriptions; we could not see screenshots)

- **Sri Mandir.** "Set up your own Virtual Temple in a few clicks". You choose your god(s); then light a diya, offer "varieties of flowers", blow the shankh and ring the bell; plus bhajans, chalisas and aartis. The experience is "customised by choice of deity". A Behance case study by AppsForBharat, "Digital Temple Experience on your phone", says the Mandir is "the core of the product" and documents a temple redesign and a "Temple Anatomy". We saw it only through a search snippet.
  - The newer **Daily Live Puja** puts a YouTube live stream from a ghat at the centre, surrounded by:
    - offering cards (Pranam / Shraddha / Bhakti);
    - a manokamna live chat;
    - a 7-day attendance streak;
    - "Explore Sri Mandir" store cards;
    - a WhatsApp share prompt.

  That is, it is a commerce surface wrapped around a ritual. [verified via npm package / press]
- **Devlok** (iPad): "light a diya, ring the temple bell, offer a variety of virtual flowers, share blessed prasad", plus an aarti library. It has 2 ratings. [App Store listing](https://apps.apple.com/in/app/devlok/id6751346332)
- **Devsthan** (Play): virtual darshan where you "blow the shankh, light the diya, offer flowers", next to puja and chadava booking. [Play listing](https://play.google.com/store/apps/details?id=com.devsthan)
- **Aarti App, Little Ganesha / Lord Shiva / Maa Ambe "Virtual Temple"** apps: bell, conch, flowers and "animations". This is the older single-deity genre, typically ad-funded. [unverified, from store listing snippets]
- **Meta Quest Ganesha Temple** (VR) sets the interaction bar: pick and place flowers, offer modaks, pour milk for abhishek, light diyas, ring the bell, wave the aarti lamp.
- **Temple Dekho**: a reviewer says the virtual darshans "make me feel like I'm participating in rituals, even from home".

### C2. What users praise and complain about

Evidence here is **thin**. Play Store review pages were blocked, and only aggregators (Kimola, JustUseApp, sample size about 30–250) and press quotes were reachable.

**Complaints, ranked by how often they appear in what we could see**
1. **Price and upselling.**
   - "Ultra-premium app, not for everyone with a low budget". An NRI said it "just translates rupees into dollars and costs a whole lot of money" (TechCrunch).
   - Kimola tags "Pricing Concerns" as the main negative theme.
   - "Not allowed to change temples without paying" (JustUseApp).
2. **Fulfilment trust.**
   - A puja video that "didn't show where the puja was performed".
   - Coupons not arriving.
   - Wrong puja details.
   - A broken payment redirect (Kimola, JustUseApp).
3. **Notifications.** "Notifications have also been a source of frustration" (Kimola, Sri Mandir).
4. **Ads.** No Sri Mandir-specific ad complaints were found. Ads are a feature of the small single-deity "virtual temple" apps. The general claim is unverified.
5. **"Childish / cartoon vs real" and "too much text"**: **no direct review evidence found** for or against. This remains our hypothesis from the brief. It is not a measured finding.

**Praise**
- Ease of use and religious content (Kimola, Hindi and English Play reviews).
- The feeling of taking part from far away (Temple Dekho).
- For Sri Mandir, the store averages 4.4–4.6. JustUseApp counts 66.6% positive and 33.4% negative across 251 reviews.

### C3. Takeaways for our mandir screen

- Rivals' virtual mandirs are free hooks, and the money is in the store around them. Users notice and resent the sell. Our §7 "never in the middle of a puja" rule directly answers the top complaint.
- When something is paid, proof and transparency matter most: where the ritual happened, whose name was spoken, when the video arrives.
- Nobody we found claims a *photographic, lamplit, physically animated* mandir. Rival copy talks about features (diya, bell, flowers), not craft. That gap is consistent with brief §6, but we have no review data proving users want it.

---

## Sources

Every press figure above has its source linked inline. Main sources:

**Sri Mandir and AppsForBharat**
- [TechCrunch 2024](https://techcrunch.com/2024/09/09/sri-mandir-is-on-a-quest-to-digitize-indias-devotional-journey/)
- [TechCrunch 2025](https://techcrunch.com/2025/06/30/sri-mandir-keeps-investors-hooked-as-digital-devotion-grows/)
- [Inc42 FY25](https://inc42.com/?p=541144)
- [Inc42 feature](https://inc42.com/startups/can-appsforbharat-build-the-uber-or-airbnb-for-indias-spiritual-tech-market/)
- [Entrackr](https://entrackr.com/news/appsforbharat-raises-20-mn-in-series-c-round-9451578)
- [YourStory Series C](https://yourstory.com/2025/07/sri-mandir-appsforbharat-secures-series-c-round-susquehanna-asia-vc)
- [NewsBytes](https://www.newsbytesapp.com/news/science/everything-we-know-about-sri-mandir-devotional-app/story)
- [Sri Mandir App Store](https://apps.apple.com/app/id1637621461)
- [srimandir.com/aboutus](https://www.srimandir.com/aboutus/en)
- [Behance case study](https://www.behance.net/gallery/182830727/Digital-Temple-Experience-on-your-phone)
- [npm @srimandir/daily-live-puja](https://www.npmjs.com/package/@srimandir/daily-live-puja)

**Other apps**
- VAMA: [Outlook Business](https://www.outlookbusiness.com/start-up/investors/spiritual-tech-start-up-vama-raises-22-cr-in-pre-series-a-funding-round)
- Utsav: [Inc42](https://inc42.com/buzz/spiritual-tech-startup-utsav-raises-₹36-cr-to-expand-temple-network/)
- Dharmayana: [Tribune](https://www.tribuneindia.com/news/business/dharmayana-daily-hindu-app-raises-usd-500k-in-pre-seed-after-a-strong-bootstrapped-year)
- VR Devotee: [YourStory](https://yourstory.com/2018/05/vr-devotee-gets-gods-closer-image-processing-vr)

**Reviews**
- [JustUseApp](https://justuseapp.com/en/app/1637621461/sri-mandir-puja-chadhava/reviews)
- [Kimola report](https://kimola.com/reports/unlock-insights-sri-mandir-app-customer-feedback-report-google-play-en-gb-155777)

**Asset repos** (read via raw.githubusercontent.com)
- `harsha-kadekar/citta`
- `naraniwal007/nakshveda-sounds`
- `vamshikrishna-1234/magic-ar`
- `Samir-Khadka/bholeynath`
- `neel-jay/rajaravivarma`
- `bhaavatech-source/medhaa`
- `dwgx/designers-brain`
