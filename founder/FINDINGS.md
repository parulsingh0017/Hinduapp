# Will people pay? Founder-skill run on Sankalp, 21 December 2026

These skills ran on the app as it stands today:
- **founder-consumer:** 20 simulated buyers;
- **founder-pricing:** price sensitivity;
- **founder-cfo:** unit economics;
- **founder-launch:** a cheap real-world test.

The panel buyers are simulated, and all costs are estimates until a temple gives a quote.

Files in this folder:
- the panel: `customer.json`, `pitch.md`, `panel/results.md`;
- pricing: `pricing-vw.md`;
- unit economics: `cfo-india-151.md` and `cfo-abroad-1100.md`, with inputs `numbers.json` and `numbers-abroad.json`.

## The headline

**0 of 20 buyers would pay.** 17 said trust; 3 said they already use Sri Mandir. Nobody's main reason was price. Simulated buyers lean agreeable, so in reality the buy rate would be lower, not higher. A 0 % here is a strong signal.

## What exactly is wrong

1. **The temple has no name.** The app shows "Partner Shiva temple, Ujjain" and "Partner Hanuman temple, Varanasi". These are placeholders in `src/data/pujas.ts`, and 20 of 20 buyers named them as a reason not to pay. *"I won't give my UPI to a new app with no reviews when it doesn't even name the temple or the pandit."*
2. **"A video afterwards" isn't proof.** Almost everyone suspects one recording sent to many people. Their test is specific: **the pandit saying my name and gotra (and my parents'), on camera, on that day's tithi**, live or timestamped. That's also the opposite of how ₹151 pujas are usually made affordable (many names in one group sankalp).
3. **Nobody vouches for it.** There are no reviews, and 19 of 20 "what would change my mind" answers include *someone I know*: a relative, the family WhatsApp group, the satsang, their panditji. Trust spreads through people, not through the app's listing.
4. **₹151 is affordable in India, but loses money, and abroad it looks fake.**
   - India: the acceptable range is ₹72–499 (median "getting expensive" ₹351), so ₹151 fits. But after estimated temple, samagri, video, fees and GST, it leaves **₹18 per puja**, needs **158 pujas a day to break even**, and loses money every month of year 1.
   - Abroad: buyers call ₹151 a *bargain to the point of suspicion* ("too cheap to pay a real priest"). Their "getting expensive" point is about ₹1,300, and "too expensive" is about ₹3,750. At ₹1,100 abroad, each puja leaves about ₹955, and **break-even is about 3 pujas a day.**
5. **Mandir Plus sells the wrong thing.** Nobody wanted it. Devout buyers said paying for a virtual diya "feels wrong" because they light a real one every morning. This matches the earlier research: nobody in this market earns from virtual items.
6. **No reason to switch from Sri Mandir.** Its users see the same offer. The one thing buyers asked for that the pitch didn't have: **stories for their children** (2 of 20 named it; both were young parents, whose persona included wanting their children to know the stories, so it's a hint, not a finding). That's what your Instagram story channel is building.
7. **People buy at moments, not in a "normal week."** The yeses were all conditional on an occasion: an exam, a parent's health, a birthday, Navratri or Shivratri. A puja is bought for a reason on a date, not browsed.

## What to change, in order

1. **Sign one real temple and name it**, with the pandit's name and photo, the temple's address and a letter from the temple trust. Until that exists, hide the booking screen or mark it "coming soon". Selling against a placeholder is the fastest way to a refund and a one-star review.
2. **Make proof the product:** an individual sankalp where the pandit says the name, gotra and tithi on camera, plus a short live slot. Show a **sample video** on the booking page, from a real puja with the family's permission.
3. **Re-price by market:**
   - **India: ₹251 for one person** (₹118 left per puja, break-even about 25 a day), or ₹551 for a premium individual sankalp with a live slot.
   - **Abroad: about ₹1,100–1,251 ($13–15)**, still well under Sri Mandir's $51.
   - Run the what-ifs again once real costs are known.
4. **Sell for an occasion:** "a puja for an exam / for your parents' health / for a birthday / for Maha Shivaratri", not a generic catalogue. Tie it to the panchang the app already computes.
5. **Make sharing the growth loop:** after each puja, a WhatsApp-ready clip of "my family's sankalp at [named temple]". That's the "someone I know" every buyer asked for.
6. **Drop or rename Plus.** Keep the free single-God mandir. If there's a subscription, make it a real-world one: a monthly puja in your name at the named temple, not a virtual jyoti.
7. **Put the children's stories in the app.** It's the one difference from Sri Mandir the panel hinted at, and the Instagram reels already produce it.

## The cheap real-world test (founder-launch, step 1)

**The test:** pre-bookings for **Maha Shivaratri, Saturday 6 March 2027** (from the app's panchang; check against Drik Panchang). It's a **Rudrabhishek at one named Shiva temple**, sold through a one-page link shared on WhatsApp and Instagram.
- **Prices:** ₹551 in India, ₹1,251 abroad.
- **What every booking gets:** an individual sankalp with name and gotra spoken on camera, the video within 24 hours, and a full refund if it isn't delivered.

**Success line, written before running it:** 30 paid bookings in 3 weeks, at least 10 of them from abroad, and fewer than 2 refund requests after delivery. Below 10 bookings means the problem is trust or reach, not price. Go back to steps 1–2 above before building more app.

**What must be true first:**
- one temple has agreed in writing;
- a payment link (Razorpay or similar) works for both UPI and international cards;
- someone at the temple can record a sankalp video per booking.

**Countdown:** this needs a target date, and it depends on the temple conversation. Write it once a temple says yes.

## Limits

- **The buyers are AI personas.** They are good at surfacing objections and bad at predicting conversion. Don't quote them as customers.
- **Every cost line in `numbers.json` is an estimate.** The real figures come from the temple, payment-provider and staffing quotes.
- **The tools printed "$" for amounts entered in rupees.** The reports here have been corrected to ₹.
- **The CFO's what-ifs keep GST fixed at ₹23,** so higher-price runs slightly overstate the margin.
- This is not financial, tax or legal advice. An accountant should check GST treatment (especially on payments from abroad) before money moves.
