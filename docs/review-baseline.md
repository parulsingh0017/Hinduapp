# Baseline review: the current (pre-redesign) Sankalp build

Reviewer B, 15 Dec 2026. I scored against `docs/brief-v1-mandir.md` §0, §1, §4, §6, §8 and §9, and checked the anti-AI rules in `dayone/docs/design-rules.md` and the darshan direction in `jain-app/DESIGN.md`.

Sources: 390 × 844 screenshots in the scratchpad (`shots/`, `shots2/`, `sankalp-screens.png`), Hindi unless noted. File names in brackets point to the evidence.

**Verdict in one line:** this is a maroon-and-cream utility dashboard about religion, with letters where God should be. Not one screen passes the §0 test. Only Japa gets close (AI-look 5). Every screen that shows deity art scores 8–10 on "looks AI-made". The brief's target is ≤ 3.

Scale: 1–10 for everything. On "AI" (looks AI-made), lower is better. On every other axis, higher is better. Anything below 7, or AI above 3, fails.

---

## 1. Per-screen scores

### 1.1 Language picker (`shots/01-onboarding-lang`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 3 | The only sacred cue is a small clip-art diya above a wordmark, set on a maroon field with a faint mandala line drawing. |
| Usable without reading | 5 | Two big buttons and a yellow "आगे" work by position, but the language could be detected from the phone (brief §5.1), so this screen should not exist. |
| Return pull | 1 | Nothing here makes anyone want to come back. |
| Honesty | 8 | It makes no claims. |
| Craft | 5 | The mandala is almost invisible, and the subtitle "आपकी दैनिक साधना का साथी" is a tagline nobody asked for. |
| Accessibility | 7 | Big targets, good contrast on the white selected pill, though the "English" outline pill is thin cream on maroon. |
| AI | 7 | Gradient + mandala line art + centred emoji-style diya + wordmark is the stock splash template. |

### 1.2 Onboarding slides (`shots/02-onb1`, `03-onb2`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 2 | Slide 1 is an orange disc with a mandala and the letter "ग": Ganesh reduced to an initial. |
| Usable without reading | 2 | Each slide is a headline plus a feature list ("पंचांग, प्रार्थना, ई-पूजा और मंदिर पूजा बुकिंग"), the text tutorial §8 forbids. |
| Return pull | 2 | It pitches features instead of giving a moment. |
| Honesty | 4 | It promises "सटीक पंचांग", but this slide shows षष्ठी while Home, the same evening, headlines सप्तमी. |
| Craft | 4 | Four slides with a progress bar, and the second slide floats a white card in empty space. |
| Accessibility | 6 | Body text is light cream on near-black at about 14 px, and "छोड़ें" is a tiny top-right target well under 48 dp. |
| AI | 9 | "Gradient circle with a letter, bold headline, one-line benefit, yellow Next" is the canonical generated onboarding. |

### 1.3 Home (`shots/04-home`, `05`, `06`, `f-12-home-after`, `g-1-home-miniplayer`, `s1`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 2 | No deity anywhere: the stack is a date header, story circles, two promo cards, a notification permission card, a festival list and a ₹101 booking card. That is the dashboard §2.1 condemns. |
| Usable without reading | 2 | Every element is a label, the story circles hold text inside text ("अभिजीत मुहूर्त" in the circle, "मुहूर्त" under it), and the deity on the e-puja card is the word "हनुमान". |
| Return pull | 3 | The "🔥 0" pill top right is an unexplained counter that greets a new user with zero. |
| Honesty | 4 | The header says "सप्तमी 10:46 PM तक", but the Panchang table says तिथि षष्ठी until 09:20 PM. It also advertises a ₹101 puja the brief says we cannot fulfil. |
| Craft | 3 | The e-puja card has a clipped grey image fragment poking in from its right edge. The fourth story circle is cut ("राशिफ"). The mini-player covers the "आने वाले त्योहार" heading, and the floating tab bar sits on top of list rows. |
| Accessibility | 4 | Labels inside the story circles are about 11 px white on saturated green, navy and maroon. "सभी देखें" is thin orange on cream (fails AA). The rows under the tab bar can't be tapped. |
| AI | 8 | Story circles, bento promo cards with pill chips, gold-diamond section bullets and a floating pill tab bar: a 2024 template kit. |

### 1.4 Bhakti hub (`shots/07-bhakti`, `shots2/01-bhakti`, `02-bhakti-scroll`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 2 | A 3 × 4 grid of pastel tiles with thin line icons: a phone for e-puja, an office building for puja booking, a leaf for dhyan, an empty circle for japa. |
| Usable without reading | 3 | The icons don't mean anything without their labels (what is an empty circle?), so the grid only works for readers. |
| Return pull | 2 | It is a menu, not a reason to come. |
| Honesty | 4 | Red "● LIVE" badges sit on temple thumbnails that are mandala placeholders, with no live-status check behind them (`02-bhakti-scroll`). The darshan detail itself admits the stream may be offline. |
| Craft | 4 | It repeats the Home promo cards verbatim at the top, the tile tints are random (lavender, mint, peach), and the meditation thumbnails are ghost silhouettes. |
| Accessibility | 6 | Big tiles, 13 px labels, but the "गीता जयंती" card bleeds under the tab bar. |
| AI | 9 | The pastel rounded-square line-icon grid is the single most recognisable AI-app tell. |

### 1.5 Jyotish + rashifal reading (`shots/08-jyotish`, `f-8-jyotish-reading`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 2 | Emoji zodiac signs (♈ ♉ in Apple-emoji colour bubbles) on white cards: an astrology widget, not a sanctum. |
| Usable without reading | 4 | The zodiac glyphs help recognition, but "अपनी राशि जानें" appears twice on one screen (big maroon button and outline button). |
| Return pull | 5 | A daily rashifal is a real return habit for Sneha and Kamla ji. It is the strongest pull in the app. |
| Honesty | 4 | "★★★★☆", "शुभ रंग सिंदूरी" and "शुभ अंक 2" are presented as fact. The grey footnote explaining it is moon-transit based is good but sits at 12 px under the claims. |
| Craft | 4 | Emoji glyphs clash with the brand palette. The bottom outline buttons are half hidden behind the tab bar. |
| Accessibility | 6 | Reading text is fine, but the 12 px grey footnote fails comfortable reading. |
| AI | 7 | Emoji zodiac grid plus a stat panel ("ध्यान दें / शुभ रंग / शुभ अंक"). |

### 1.6 Rashi finder (`shots/18-rashi`, `f-7-rashi`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 1 | It is a form. |
| Usable without reading | 2 | DD / HH inputs, a "समय नहीं पता" toggle and city chips: Kamla ji stops here. |
| Return pull | 2 | Used once. |
| Honesty | 7 | The result is computed, and the nakshatra pada is shown. |
| Craft | 2 | The date and time rows overflow the screen: the month, year and minute fields are cut off at the right edge, and "चेन्नई" is clipped. |
| Accessibility | 3 | Labels are about 12 px grey, the disabled button is washed pink with near-invisible white text, and half the inputs can't be reached. |
| AI | 6 | Generic form, but the broken layout looks unreviewed rather than generated. |

### 1.7 Panchang (`shots/09-panchang`, `g-4-panchang-en`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 3 | A data sheet of rows. The only warmth is a custom half-moon graphic. |
| Usable without reading | 3 | Value pairs need reading, and the sunrise and moonrise icons are mixed emoji (☀️, a 🌇 photo-emoji, 🌙). |
| Return pull | 4 | People who check tithi daily will come back, and this is the engine's real strength. |
| Honesty | 3 | On one screen, the top card reads "सप्तमी … 10:46 PM 16 दिसंबर तक" and the table reads "तिथि षष्ठी, 09:20 PM तक, फिर सप्तमी". Two tithis and two end times. |
| Craft | 5 | Clean tables, but the emoji sit next to a hand-drawn moon, and the progress bar under सप्तमी has no meaning. |
| Accessibility | 6 | Values are bold and large, labels 13 px grey. |
| AI | 6 | Card stack with emoji icons. |

### 1.8 Festivals (`shots/10-festivals`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 3 | A calendar list, with no festival imagery (no diya row for Diwali, no bel patra for Shivratri). |
| Usable without reading | 4 | The red date tiles read at a glance. |
| Return pull | 4 | Useful before festivals. |
| Honesty | 7 | Dates come from the engine. |
| Craft | 4 | Thumbnails are the same mandala in three colours and carry no information. Some rows (दत्तात्रेय जयंती) have none, so the right column is ragged. |
| Accessibility | 6 | Good date contrast, 12 px meta lines. |
| AI | 7 | Coloured mandala squares as "festival art". |

### 1.9 Puja booking detail (`shots/11-puja`, Lakshmi panel in `sankalp-screens.png`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 2 | The hero, where a photo of the chola or the temple belongs, is an orange gradient with "ह". |
| Usable without reading | 3 | Three text tabs ("मूल्य विकल्प / यह कैसे काम करता है / लाभ"), a paragraph and option cards. |
| Return pull | 3 | A one-off purchase. |
| Honesty | 2 | It sells "₹101" at "सहयोगी हनुमान मंदिर, वाराणसी" with "48 घंटे में वीडियो" and "अनुभवी पंडित" badges. The brief says there are no operations behind any of these. "+ कर और शुल्क" hides the real price, and Checkout later shows ₹532 against ₹451. |
| Craft | 4 | It is an e-commerce product-page template: tabs, an option card with "चुना गया ✓" and a sticky price bar. |
| Accessibility | 6 | Readable, big CTA. |
| AI | 8 | Product-page template with letter art. |

### 1.10 Login / OTP (`shots/f-1-login`, `g-2-login`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 1 | A phone icon in a pastel square. |
| Usable without reading | 2 | It requires typing a phone number and an OTP, and the title says "पूजा शुरू करने के लिए लॉग इन करें". A login wall before puja is the exact thing that breaks Kamla ji. |
| Return pull | 1 | It is a gate. |
| Honesty | 6 | It discloses that name, gotra, rashi and nakshatra are collected. |
| Craft | 2 | In `f-1`, the card is shoved off the left edge and the input overflows the right edge. |
| Accessibility | 5 | Helper text is 13 px grey, and the disabled button is pink on pink. |
| AI | 7 | Pastel icon tile + card form. |

### 1.11 Sankalp details / checkout (`shots/f-2-checkout`, `f-3-checkout-filled`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 3 | "पंडित जी इन्हीं नामों और गोत्र से संकल्प लेंगे" is the right idea, but it is buried in a six-field form. |
| Usable without reading | 2 | Six text fields and a textarea. |
| Return pull | 2 | Once only. |
| Honesty | 5 | "गोत्र नहीं पता? 'कश्यप' लिखें, यह सर्वमान्य है" is a real practice but is stated as rule, and the prasad add-on is "+₹99". |
| Craft | 5 | Tidy, but identical "पूरा नाम" ×4. |
| Accessibility | 5 | Labels are about 12 px, and the orange helper text on cream fails AA. |
| AI | 5 | Generic form. |

### 1.12 Booking success (`shots/f-4-success`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 2 | A green tick, the visual language of a delivery app. |
| Usable without reading | 5 | The tick is universal. |
| Return pull | 3 | "मेरी बुकिंग" offers nothing to look forward to. |
| Honesty | 1 | "पूजा बुक हो गई … पूजा के बाद वीडियो आपको भेजा जाएगा", with booking ID #BKMXOXXHM5 and ₹532, for a puja nobody will perform. Shipping this would be fraud in the user's eyes. |
| Craft | 5 | Clean but generic. |
| Accessibility | 7 | Big buttons, good contrast. |
| AI | 6 | Stock success template. |

### 1.13 All deities grid (`shots/12-deities`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 1 | Twelve gradient squares, each with a mandala and one letter ("ग", "शि", "वि" …), and not one face. |
| Usable without reading | 3 | A low-literacy devotee recognises Hanuman ji by his face and colour, not by "ह". The letters are useless to exactly the people who need pictures. |
| Return pull | 1 | Nothing to return to. |
| Honesty | 5 | Placeholder shown as a finished feature. |
| Craft | 3 | Arbitrary colours: Saraswati's grey-beige tile looks disabled, and Shani and Shiva are near-identical navy. |
| Accessibility | 6 | Big targets, labels 14 px. |
| AI | 10 | The defining tell named in brief §2.3 and §8. |

### 1.14 Deity detail (`shots/13-deity`, Kartikeya)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 2 | The hero is a giant "स्कं" on a red gradient, and the prayer thumbnail below repeats the same glyph. |
| Usable without reading | 3 | Two buttons, then a paragraph of "अन्य नाम" and backstory. |
| Return pull | 2 | Only the heart icon. |
| Honesty | 6 | The facts are fine. |
| Craft | 3 | A 300 px letter as hero art. |
| Accessibility | 6 | Readable body. |
| AI | 9 | Same letter-art template. |

### 1.15 Wallpapers (`shots/14-wallpapers`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 1 | "Wallpapers" of the letter "ग". Nobody sets an initial as their lock screen. |
| Usable without reading | 4 | The visual grid is clear. |
| Return pull | 1 | Zero. |
| Honesty | 3 | It advertises a wallpaper feature that has no wallpapers, and the first two tiles are the same "ग" side by side. |
| Craft | 2 | The "आज के देवता" hero is the Home e-puja card again. |
| Accessibility | 6 | — |
| AI | 10 | Pure placeholder art presented as content. |

### 1.16 E-puja (`shots/15-epuja`, `f-5-epuja-mid`, `f-6-epuja-done`, Hanuman panel in `sankalp-screens.png`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 4 | The only screen that tries to be a puja (bell top right, four offerings), but the deity is a giant "ह" or "शि". |
| Usable without reading | 5 | Four round buttons with one word each (पुष्प / आरती / घंटी / भोग), close to the brief's tray. The "चारों अर्पण पूरे करें · 0/4" instruction is text. |
| Return pull | 4 | A streak modal gives a reason, though the wrong one. |
| Honesty | 6 | "साधना स्ट्रीक · दिन 1" and "मिट्टी का दीप" levels gamify devotion. Not shaming yet, but heading there. |
| Craft | 3 | Emoji flowers (🌸 🌺 🌼) float randomly across the sky, including over the back button and the deity pill, instead of falling to the feet. The bell is 🔔, bhog is a 🍯 honey-pot emoji, and the diya is emoji. In `15-epuja`, a dead near-black band separates the art from the tray. The "अभी नहीं" pill wraps onto two lines in `f-6`. |
| Accessibility | 5 | Tray targets are fine, but the instruction line is 13 px grey, and nothing indicates reduced motion. |
| AI | 8 | Emoji confetti over letter art. |

### 1.17 Prayers list + search (`shots/16-prayers`, `shots2/17-prayers`, `18-prayers-search`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 2 | Seven weekday chips, five filter chips and a list with letter thumbnails. |
| Usable without reading | 3 | Everything is text. |
| Return pull | 3 | A favourites heart, at least. |
| Honesty | 7 | — |
| Craft | 4 | On search focus, a hard black rectangular ring sits misaligned inside the rounded pill, and the typed "karpur" touches the left edge (`18`). |
| Accessibility | 6 | Chips about 40 dp tall, under the 48 dp floor. |
| AI | 7 | Chip rows + letter thumbnails. |

### 1.18 Player: audio, text, sheet (`shots/f-9-player`, `f-10-player-text`, `shots2/19-player`, `20-player-sheet`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 3 | The text mode, with Chalisa verses on a warm translucent panel, is the most devotional surface in the app. Audio mode is album art of a letter. |
| Usable without reading | 4 | The media controls are universal, but the row of four unlabelled icon circles (mortarboard, loop, speech bubble, "1×") is not (`19`). |
| Return pull | 2 | "हनुमान चालीसा … 00:48", and what plays is a tanpura drone ("नमूना ऑडियो (तानपुरा)। रिकॉर्डिंग जल्द आएगी"). A devotee presses play and gets no chalisa. |
| Honesty | 6 | The disclaimer is honest, but it is 11 px grey under a full player that implies a recording. |
| Craft | 5 | A Spotify clone ("अभी चल रहा है", "विवरण / आपके लिए" tabs). In the sheet, the "बोल" toggle has an orange track and a teal knob, two unrelated colours. |
| Accessibility | 5 | 11 px grey disclaimer on a dark gradient. |
| AI | 7 | Music-app template with letter cover art. |

### 1.19 Bhajans (`shots2/06-bhajans`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 2 | An accordion list with letter thumbnails. |
| Usable without reading | 3 | It expands into four text chips. |
| Return pull | 2 | It pushes people out to YouTube, YT Music, Spotify and JioSaavn, explicitly forbidden by §2.5 and §8. |
| Honesty | 6 | Correct artist credits (हरिहरन, अनुराधा पौडवाल, लता मंगेशकर). |
| Craft | 4 | Coloured dots used as brand logos. |
| Accessibility | 6 | — |
| AI | 7 | Letter thumbnails again. |

### 1.20 Live darshan list (`shots2/03-darshan`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 3 | Every temple, from Tirumala to Kashi to Mahakal, has the same blue mandala thumbnail. |
| Usable without reading | 4 | Rows with play / external icons. |
| Return pull | 4 | This is Anil's reason to install. |
| Honesty | 8 | "आधिकारिक चैनल की पुष्टि नहीं" on unverified channels is exactly right. |
| Craft | 4 | Seven identical thumbnails. |
| Accessibility | 6 | — |
| AI | 8 | Placeholder thumbnails. |

### 1.21 Darshan detail (`shots2/04-darshan-tirumala`, `05-darshan-somnath`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 2 | Tirumala is a black rectangle with no poster. Somnath is a "YouTube में खोलें" button. |
| Usable without reading | 4 | One obvious button. |
| Return pull | 3 | No aarti schedule and no "अभी आरती" timing. |
| Honesty | 7 | "मंदिर अभी लाइव न हो तो प्लेयर 'ऑफ़लाइन' दिखाएगा" is candid. |
| Craft | 3 | Somnath's card shows a giant cropped "शि" peeking off its right edge, a rendering leak. |
| Accessibility | 6 | — |
| AI | 6 | — |

### 1.22 Learn pronunciation (`shots2/07-learn-gayatri`, `08-learn-chalisa`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 3 | A cream reading sheet. |
| Usable without reading | 3 | Reading is the point. |
| Return pull | 5 | The syllable tiles with laghu ◡ / guru — marks are original and useful for Meera and Sneha's children. |
| Honesty | 5 | A pronunciation guide whose audio is a tanpura drone ("नमूना ऑडियो") teaches no pronunciation. |
| Craft | 6 | The best-made component in the build. The faded tiles (schwa deletion in "चरन") have no legend, and in "भु / rbhu" the tile's script and roman disagree. |
| Accessibility | 6 | Roman italic at about 13 px grey. |
| AI | 4 | It looks hand-thought. |

### 1.23 Japa (`shots2/09-japa`, `10-japa-12`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 5 | Deep maroon, the mantra in gold Devanagari, a 108-bead ring: the only screen with stillness. |
| Usable without reading | 7 | "Tap anywhere" works, and the beads fill visibly. |
| Return pull | 5 | Totals invite a habit. |
| Honesty | 8 | — |
| Craft | 6 | The beads are flat dots, not rudraksha or tulsi. The big count numeral is in a different typeface from the UI. The stats bar ("माला / कुल जप · माला / कुल जप") is confusing. |
| Accessibility | 7 | Big targets, high contrast. |
| AI | 5 | Generic, but restrained. |

### 1.24 Meditation list (`shots2/11-meditation`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 1 | Seven identical glowing grey faceless figures, differing only in background gradient. |
| Usable without reading | 4 | Big tiles. |
| Return pull | 3 | — |
| Honesty | 7 | — |
| Craft | 2 | The same figure seven times. |
| Accessibility | 6 | — |
| AI | 10 | Purple-blue radial gradients plus glow, explicitly banned in §8, and the look of every AI wellness app. |

### 1.25 Meditation detail (`shots2/12-med-detail`, `13-med-detail-bg`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 1 | A Calm knock-off. |
| Usable without reading | 3 | Five chips, a paragraph and four setting cards. |
| Return pull | 3 | — |
| Honesty | 4 | It sells "यह कोमल निर्देशित ध्यान", then admits "निर्देश आपके फ़ोन की आवाज़ में बोले जाते हैं": robotic text-to-speech for a "gentle" meditation. |
| Craft | 3 | The "निर्देशित" chip appears twice in the same row. |
| Accessibility | 6 | — |
| AI | 9 | Duplicated tags, gradient silhouette, settings-card grid. |

### 1.26 Meditation session: breath and trataka (`shots2/14`, `15`, `16-med-flame`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 3 | Breath screens are flat blue-purple and teal. Trataka at least has a flame on dark brown (it alone would get 5). |
| Usable without reading | 6 | A timer ring and pause are self-evident. |
| Return pull | 3 | — |
| Honesty | 7 | — |
| Craft | 4 | The trataka "diya" is a vector teardrop on a flat orange semicircle. Its instruction is in English inside a Hindi session ("Hold the phone at eye level …"). |
| Accessibility | 6 | White text on a mid-tone gradient. |
| AI | 8 | Gradient field + ring timer (trataka alone: 6). |

### 1.27 Profile (`shots/17-profile`, `f-11-profile`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 2 | The app icon used as an avatar, then a "साधना स्ट्रीक" card. |
| Usable without reading | 3 | Milestone dots (1 · 7 · 21 · 51 · 108) mean nothing without reading "6 दिन और: पीतल का दीप…". |
| Return pull | 4 | The diya-levels idea could work if it became §8's "diya dims kindly" instead of a streak. |
| Honesty | 5 | "0 दिन / सर्वश्रेष्ठ: 0" greets a new user with a zero, and streak language invites the shame §8 bans. |
| Craft | 4 | Login CTA inside the streak card, "शेयर करें" card cut off. |
| Accessibility | 5 | Milestone numbers about 10 px grey. |
| AI | 7 | Gamification card template. |

### 1.28 More / settings (`shots/19-more`, `shots2/22-more`, `g-3-home-en`)
| Axis | Score | Evidence |
|---|---|---|
| Mandir | 1 | iOS Settings. |
| Usable without reading | 3 | Fifteen text rows. |
| Return pull | 1 | — |
| Honesty | 8 | — |
| Craft | 6 | Clean, but the tab bar overlaps the last row. |
| Accessibility | 7 | — |
| AI | 6 | — |

### 1.29 Studio (bol sync) (`shots2/21-studio`)
Not scored. It is gated behind `__DEV__` (`src/app/(tabs)/more.tsx:78`). It does appear in dev builds handed to testers ("ट्रैक की JSON में 'timings' में डालें"), so never demo a dev build to a user.

### Summary table
| Screen | Mandir | Read-free | Return | Honest | Craft | A11y | AI ↓ |
|---|---|---|---|---|---|---|---|
| Language | 3 | 5 | 1 | 8 | 5 | 7 | 7 |
| Onboarding | 2 | 2 | 2 | 4 | 4 | 6 | 9 |
| Home | 2 | 2 | 3 | 4 | 3 | 4 | 8 |
| Bhakti hub | 2 | 3 | 2 | 4 | 4 | 6 | 9 |
| Jyotish | 2 | 4 | 5 | 4 | 4 | 6 | 7 |
| Rashi finder | 1 | 2 | 2 | 7 | 2 | 3 | 6 |
| Panchang | 3 | 3 | 4 | 3 | 5 | 6 | 6 |
| Festivals | 3 | 4 | 4 | 7 | 4 | 6 | 7 |
| Puja booking | 2 | 3 | 3 | 2 | 4 | 6 | 8 |
| Login | 1 | 2 | 1 | 6 | 2 | 5 | 7 |
| Checkout | 3 | 2 | 2 | 5 | 5 | 5 | 5 |
| Booking success | 2 | 5 | 3 | 1 | 5 | 7 | 6 |
| Deities grid | 1 | 3 | 1 | 5 | 3 | 6 | 10 |
| Deity detail | 2 | 3 | 2 | 6 | 3 | 6 | 9 |
| Wallpapers | 1 | 4 | 1 | 3 | 2 | 6 | 10 |
| E-puja | 4 | 5 | 4 | 6 | 3 | 5 | 8 |
| Prayers | 2 | 3 | 3 | 7 | 4 | 6 | 7 |
| Player | 3 | 4 | 2 | 6 | 5 | 5 | 7 |
| Bhajans | 2 | 3 | 2 | 6 | 4 | 6 | 7 |
| Darshan list | 3 | 4 | 4 | 8 | 4 | 6 | 8 |
| Darshan detail | 2 | 4 | 3 | 7 | 3 | 6 | 6 |
| Learn | 3 | 3 | 5 | 5 | 6 | 6 | 4 |
| Japa | 5 | 7 | 5 | 8 | 6 | 7 | 5 |
| Meditation list | 1 | 4 | 3 | 7 | 2 | 6 | 10 |
| Meditation detail | 1 | 3 | 3 | 4 | 3 | 6 | 9 |
| Meditation session | 3 | 6 | 3 | 7 | 4 | 6 | 8 |
| Profile | 2 | 3 | 4 | 5 | 4 | 5 | 7 |
| More | 1 | 3 | 1 | 8 | 6 | 7 | 6 |

Pass count: **0 of 28** screens pass all seven axes. Only "Read-free" on Japa and a handful of honesty and accessibility scores reach 7.

### Cross-cutting failures, by severity
1. **Selling what we can't deliver.** A ₹101–₹532 puja with booking ID, "video in 48 h" and "experienced pandit" (1.9, 1.12). Remove before any public build.
2. **The panchang contradicts itself.** Home and the Panchang header say सप्तमी until 10:46 PM. The Panchang table says षष्ठी until 09:20 PM, then सप्तमी. Onboarding says षष्ठी. For an app whose engine is its one real asset, this is the worst possible bug to be visible. (Likely one line shows tithi at sunrise and the other the current tithi; label which is which, or show one.)
3. **No God on any screen.** Twelve letters instead.
4. **Every audio item is the same 48-second tanpura drone**, including Hanuman Chalisa, Om Jai Jagdish Hare and the Gayatri pronunciation guide.
5. **Layout bugs visible in screenshots.** Login card off-screen (`f-1`), Rashi inputs clipped, e-puja card image fragment, mini-player over a heading, tab bar over content.
6. **The login wall sits in front of puja** ("पूजा शुरू करने के लिए लॉग इन करें").
7. **People are sent out to YouTube and Spotify.**
8. **No state for a bad day, a festival day, offline or abroad.** City defaults to Delhi, times are IST, prices only in ₹.

---

## 2. Persona walkthroughs (first 60 seconds)

### Kamla ji, 62, Jaipur
**Tries:** opens the phone her son set up, wants to see Thakurji and play the morning aarti.
**Path:** She taps "हिन्दी" (she can read it, slowly), then "आगे" four times past slides she can't follow ("पंचांग, प्रार्थना, ई-पूजा और मंदिर पूजा बुकिंग"). On Home she recognises "मार्गशीर्ष शुक्ल सप्तमी" and feels briefly at home. She looks for Bhagwan, finds an orange card with the word "हनुमान" and a letter, and taps it: a giant "ह" on orange. She taps the flower button and cartoon flowers scatter across the sky. Then she tries to find the aarti: there is no aarti button on Home, the Bhakti grid's icons mean nothing to her, and if her son finds "ॐ जय जगदीश हरे" for her, it plays a drone for 48 seconds and stops.
**Stuck at:** a letter where Thakurji should be. Aarti cannot be found and does not exist. Any purchase hits a login wall asking for a phone number and OTP.
**In her voice:** "बेटा, इसमें भगवान कहाँ हैं? बस एक अक्षर लिखा है, जैसे बच्चों की किताब। आरती लगाई तो गाना ही नहीं आया, सिर्फ़ सुर बजता रहा।"
**Would pay?** No, not for this. Through her son, she would pay ₹499/yr for a mandir with *her* Thakurji's photo, a real aarti she can start with one tap at the same time every morning, and festival days that change the mandir. She would pay per puja for a seva at a temple she knows (Khatu Shyam, Govind Devji), with video.

### Rohit, 29, Bengaluru, Hanuman photo in his wallet, Tuesday vrat
**Tries:** a 90-second puja before his cab, in front of *his* Hanuman ji.
**Path:** He skips onboarding (one tap on a tiny "छोड़ें"). Home is a dashboard. He spots "मंगलवार प्रार्थना" (good, it knows it's Tuesday) and "ई-पूजा करें · हनुमान". The e-puja screen shows "ह". He hunts for "add my photo" and it doesn't exist anywhere: not in the deity screen, profile or settings. He taps the four offerings in order, hears a bell (good), and gets a streak modal "दिन 1" plus a daily reminder prompt. He wants Tuesdays, not daily.
**Stuck at:** no way to use his own photo. That is the entire reason he would install.
**In his voice:** "Bhai, pehle chaar onboarding screens, phir ek 'ह' ke saamne emoji phool? Meri wallet waali photo lagane ka option hi nahi hai. Bell achhi thi, baaki sab ek game jaisa laga, puja jaisa nahi."
**Would pay?** Yes, ₹99/mo or ₹499/yr, the day he can (a) put his own photo in a wooden mandir frame, (b) set a Tuesday-only reminder, and (c) keep an akhand jyoti lit for his 40-day vrat. None of those exist.

### Sneha, 34, Pune, son's exams, mother-in-law's health
**Tries:** "What should I do for this worry?"
**Path:** Nothing on Home speaks to worry. She tries Jyotish and gets "मन प्रसन्न और ऊर्जावान … शुभ अंक 2" with four stars. Generic, and it says she's happy when she's not. She goes back to "पूजा बुक करें": "मंगलवार हनुमान चोला ₹101 + कर और शुल्क". The page feels like Amazon. She hits the OTP login, then six name fields, and the gotra hint tells her "कश्यप लिखें". The success screen says booked, with a video in 48 hours, ₹532.
**Stuck at:** there is no "मन भारी है". Her worry has nowhere to go except a purchase. If the video never arrives, the app is finished for her and for her WhatsApp group.
**In her voice:** "मुझे ये नहीं जानना कि मेरा शुभ अंक 2 है। मुझे बताओ बेटे के पेपर के लिए क्या करूँ। पूजा बुक की तो ऐसा लगा जैसे ऑनलाइन कुछ ऑर्डर कर दिया, पंडित जी कौन हैं, पता ही नहीं।"
**Would pay?** She has the highest willingness of the five. ₹151–₹501 per named puja at a recognisable temple, *after* a free three-minute "चिंता" ritual (Mahamrityunjaya + bowl) has earned her trust. She would also pay for Plus if family puja lets her mother-in-law join from her own phone.

### Anil, 46, New Jersey, NRI
**Tries:** live aarti from his hometown temple, and a puja for his parents.
**Path:** He switches to English. The city is "Delhi", and sunrise reads 07:06 AM, Delhi time. He finds Live darshan: Tirumala is a black box (offline at his hour), Somnath is a "YouTube में खोलें" button that throws him to YouTube. Puja booking is in ₹ "+ tax and fees", with no pandit name or temple photo.
**Stuck at:** wrong timezone, rupees only, and a darshan that is a YouTube link with no aarti schedule. All three are his §4 break conditions.
**In his voice:** "It thinks I'm in Delhi. 'Live darshan' is a black rectangle or a YouTube link, and I already have YouTube. I'm not paying rupees-plus-fees to someone I can't see for my parents' puja."
**Would pay?** $19.99/yr for live aarti that tells him *when* in Eastern time and plays inside the app, plus festival dates in US time. $25–$50 per seva for his parents' temple, with video proof and a named priest.

### Meera, 22, Delhi student
**Tries:** something calm before an exam, and something beautiful to post.
**Path:** Maroon, mandala, gold: "this is my mom's app." She goes to Dhyan: purple gradients and a ghost silhouette, Calm without the polish. Starting a session, the "gentle guided" voice turns out to be phone text-to-speech. The Gayatri pronunciation screen is genuinely interesting (laghu and guru tiles), but play gives a drone, not a voice. She looks for a shareable shloka and finds wallpapers of the letter "ग".
**Stuck at:** nothing is worth screenshotting, and the only original feature has no audio.
**In her voice:** "Honestly it looks like a template. The meditation part is a cheaper Calm. The syllable thing is cool, but nobody actually says the mantra. There's nothing here I'd put on my story."
**Would pay?** Barely. Maybe ₹499/yr for real recorded mantras with pronunciation coaching and beautiful daily shloka cards with meaning, made to share. She will not pay for streaks or rashifal.

---

## 3. The 10 visual tells that make it look AI-built

| # | Tell (where) | Fix |
|---|---|---|
| 1 | **Gradient square or circle + faint mandala + one Devanagari initial as deity art**: deities grid, deity detail, Home e-puja card, booking hero, player cover, wallpapers, prayer and bhajan thumbnails, onboarding "ग". | Real devotional art: public-domain Ravi Varma oleographs, temple photos with permission, or commissioned paintings. Until an image exists for a deity, *hide that deity*. Never show a letter. |
| 2 | **The same semi-transparent mandala line pattern on every surface**: splash, Home header, onboarding disc, e-puja background, player art, festival and darshan thumbnails. | Delete it everywhere. Texture comes from photography: wood grain of the mandir, marble, red cloth, brass. |
| 3 | **Pastel rounded-square tiles with thin line icons in a 3 × 4 grid** (Bhakti hub), with meaningless icons: a phone for e-puja, a building for booking, an empty circle for japa. | Remove the grid. Secondary features go in a swipe-up drawer, each shown with a photographed object (mala for japa, a diya for dhyan, the temple gopuram for darshan). |
| 4 | **Instagram-story circles** ("आज के अपडेट") with text inside the circle and repeated below it. | Remove. One quiet line under the deity: "मंगलवार · शुक्ल सप्तमी". Tap to open panchang. |
| 5 | **Gold diamond bullet before every section heading, plus an orange "सभी देखें" link on the right**, on every list screen. | Drop the bullets and most sections. Headings stand on size and weight alone, with one section per screen where possible. |
| 6 | **Bento promo cards**, each with a pill chip top-left ("दैनिक प्रार्थना", "आज की ई-पूजा"), title, sub-line and a white circle arrow bottom-left, duplicated on Home and Bhakti. | No promo cards. The mandir is the home, and the one next action glows in the ritual tray under the thumb. |
| 7 | **Emoji as sacred objects and signs**: 🌸 🌺 🌼 flower confetti, a 🔔 bell, a 🍯 honey pot for bhog, an emoji diya as logo, avatar and modal art, ♈–♓ zodiac bubbles, ☀️🌇🌙 in panchang. | Photographed transparent PNGs of real brass, marigold and prasad, shot under one light. Draw the zodiac and panchang icons as one consistent set, or use words. |
| 8 | **Glowing grey faceless meditation figure on purple-blue, teal and violet radial gradients, repeated seven times**, and full-screen blue-purple gradient sessions. | Banned palette (§8). Use dark warm screens with a real flame video, or a dawn ghat or still-water photograph. One image per practice, not one figure recoloured. |
| 9 | **Spotify-clone player**: square letter album art, scrubber, five transport buttons, "अभी चल रहा है", "विवरण / आपके लिए" tabs, and a row of unlabelled icon circles. | The player is the mandir: deity stays full-screen, diya lit, verses scroll on a solid strip at the bottom, one large play button. Repeat and speed go into a long-press sheet with labels. |
| 10 | **Off-the-shelf commerce and success templates**: puja page with "मूल्य विकल्प / यह कैसे काम करता है / लाभ" tabs, option cards with "चुना गया ✓", a sticky price bar, and a green-tick "बुक हो गई" screen. | Until seva can be fulfilled, remove it. When it can be: a photo of the actual temple and priest, the full price in ₹ or $ including fees, and a confirmation shown as a sankalp card ("आपके नाम से संकल्प मंगलवार को लिया जाएगा") rather than a tick. |

Smaller tells worth fixing in the same pass: the "निर्देशित" chip twice in one row (generated tags); the floating pill tab bar with a tinted active capsule overlapping content; random pastel tints per tile; identical thumbnails in a list (darshan ×7, festivals ×3 colours); the orange-track, teal-knob toggle; and English instructions leaking into a Hindi session (trataka).

---

## 4. Visual and audio assets the founder should supply (ranked)

Rules for all of them: the founder owns them or they are explicitly licensed, with creator, source, licence and permission recorded per file (as `jain-app/DESIGN.md` requires). **No AI-generated deity images, ever.** §6 forbids them, and a devotee who spots one will uninstall and tell others.

### Rank 1: deity images (blocks everything)
- **Subjects, in this order.** Hanuman, Shiva, Krishna, Ganesha first (Tuesday and Monday deities plus the most-chosen). Then Lakshmi, Durga, Ram (Ram darbar acceptable), Vishnu, Saraswati. Then Surya, Shani, Kartikeya / Murugan.
- **Source.** Raja Ravi Varma Press oleographs, public domain in India, but check each scan's own licence (museum scans are sometimes restricted; Wikimedia Commons scans are usually PD-marked). Ravi Varma has no good Shani; use a commissioned painting or a temple photo with trust permission (e.g. Shani Shingnapur's shila).
- **Framing.** Portrait. Full figure *including the feet*, because petals must land at the feet. Face in the upper third and unobstructed. Allow 10–15 % margin on all sides for cropping to 9:16 and to 360 × 640.
- **Background.** The original painted background, plus a version with the figure masked (PNG with alpha) so the image can sit inside a mandir frame.
- **Resolution.** At least 2160 × 3840 px. Absolute minimum 1440 × 2560. Colour-corrected warm, with no visible print dots or scanner glare.
- **Extra.** A note of the focal point (face centre coordinates) per image, for automatic cropping.

### Rank 2: recorded audio (the current audio is one tanpura drone)
- **Aarti.** One full "ॐ जय जगदीश हरे" and one Hanuman aarti that we own: singer plus harmonium and manjira, work-for-hire contract, 48 kHz / 24-bit WAV.
- **Hanuman Chalisa.** Full length (about 8–10 min) with line timings. Gayatri and Mahamrityunjaya chanted slowly by a trained voice, for the pronunciation screen.
- **Object sounds.** Temple bell, three separate strikes, each with full decay of 6 s or more. Shankh, three blows (2 s, 4 s, 8 s). Singing bowl, struck and rimmed. Diya match strike. Petal drop. All recorded dry and close-mic'd, in a quiet room.

### Rank 3: brass diya, unlit and lit pair (the first 20 seconds depend on it)
- One brass or clay diya with ghee wick, **photographed twice with the camera locked**: same tripod, same manual exposure, white balance and focus. Unlit, then lit. Shoot on black or a mid-grey seamless and mask to transparent PNG.
- 3000 × 3000 px.
- Plus a 5-second flame loop video, 60 fps, on black, for the flicker.
- Plus a dimmed-flame frame for the "diya dims kindly" state (§8).

### Rank 4: mandir frames (portrait 9:16, 2160 × 3840)
1. **Empty wooden home mandir** (sheesham or teak), front-on at eye level, doors open, an empty inner sanctum lit evenly so a deity image can be composited in. Shoot one plate with a small warm lamp glow from below.
2. **White marble temple-style frame**, front-on, empty.
3. **Temple garbhagriha with oil lamps**, dark warm edges. This needs trust permission; otherwise use a set-built sanctum.

### Rank 5: ritual objects, all on transparent background under one light
Light setup: key light upper left, warm, around 3200 K. Lens height and angle matched to the tray. 2000 × 2000 PNG each.
- **Aarti thali** with lit flame (front view plus 45°), for the drag-circle interaction.
- **Marigold**: a garland, plus 30–50 *individual* petal cutouts for the particle fall. **Rose petals**: 20 individual cutouts.
- **Brass bell**: hanging, plus 3 sway frames (or a short video).
- **Shankh**, side view.
- **Agarbatti with rising smoke**, as video on black.
- **Kalash** with mango leaves and coconut.
- **Prasad plate**: laddu, mishri, banana.
- **Festival dressing**: bel patra (Shivratri), tulsi leaves, a row of 7–9 diyas (Diwali), rangoli shot top-down, a small jhula (Janmashtami), nine Navratri colour cloths.

### Rank 6: temple photographs for darshan and seva
- One per partner temple, 16:9, 1920 × 1080: gopuram or shikhara at dawn, or the deity if the trust allows.
- Only with trust permission or the trust's official imagery under written consent. These replace the seven identical mandala thumbnails.

### Rank 7: mala beads and texture plates
- A single rudraksha bead and a single tulsi bead, macro, transparent, 512 × 512, for the japa ring.
- Texture plates (red cotton cloth, sandalwood paste smear, marble, wood grain), 2048 × 2048 tileable, to replace the mandala pattern.

### Rank 8: meditation and bad-day backgrounds
- Dawn ghat, still water, a single flame in a dark room, a banyan at dusk. 9:16, 2160 × 3840.
- Licensed stock is acceptable here (Unsplash or Pexels licence, recorded per file).

### Rank 9: name and logo
"Sankalp" is a working name. The logo must not be the emoji-style diya currently used for the splash, Home header and profile avatar.

### What can be made in-house, acceptably
| Asset | In-house? | How / why |
|---|---|---|
| Diya unlit/lit pair + flame loop | **Yes** | A ₹150 brass diya, a phone on a tripod in manual mode, a black cloth backdrop. Locking the camera matters more than having a pro. |
| Petals, marigold, rose, tulsi, bel patra cutouts | **Yes** | Lightbox or window light plus a black backdrop, masked by hand. |
| Bell, shankh, kalash, thali, prasad, agarbatti | **Yes** | Same setup and same light across the whole set. Consistency is the quality bar. |
| Rudraksha and tulsi bead, texture plates | **Yes** | Macro on a phone is enough. |
| Object sounds (bell, shankh, bowl, match, petals) | **Yes** | Buy a real ghanti and shankh (about ₹500 each). Record in a quiet room with a USB or lavalier mic at 48 kHz, close-mic'd, no reverb added. |
| Meditation backgrounds | **Yes / stock** | Licensed stock, or a founder photo of a ghat at dawn. |
| Rangoli, Diwali diya row | **Yes** | Top-down phone photos. |
| **Deity images** | **No** | Public domain (verified per scan), commissioned or trust-licensed. Never generated, never vector, never cartoon. |
| **Aarti, chalisa, mantra recordings** | **No** | Hire a singer or pandit under a work-for-hire contract we own. Commercial recordings (Hariharan, Anuradha Paudwal) are not ours to embed offline. |
| **Temple and garbhagriha photos** | **No** | Need trust permission. |
| **Name and logo** | **No** | Founder decision, then a designer. |
