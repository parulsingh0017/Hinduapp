# Khaata (working name)

"What should I eat?", answered by something that remembers. Keeps every meal out and every order in, with what you thought of it, and suggests where to go and what to order next. No restaurant can pay to be suggested.

It is a separate app that lives in this folder for now. It shares no code with Sankalp and can move to its own repository as is.

```bash
cd khaata
npm install
npx expo start                                   # phone or simulator
npm test && npm run typecheck && npm run lint
npm run backtest -- path/to/food_history.json    # does the engine beat "most frequent"?
npm run preview:web                              # one-file browser version in preview/
```

## What is here (Phase 1)

| Area | Status |
|---|---|
| Import, review, duplicate removal | Works. Reads `food_history.json`; export uses the same format |
| Quiz | Works. Up to 10 questions on the orders that teach the most |
| Going out | Works. Never suggests a visited place. Who, budget, mood, area and diet filters |
| Ordering in | Works. The usual, a new kitchen, something different. Hands off to Swiggy or Zomato search |
| Explore, want to go, taste profile, patterns | Works |
| Swipe deck | Works. Right to go or order, left to skip for a week, up to save. Every swipe also has a button, and can be undone |
| "Did you go?" card | Works. Shown about 45 minutes after acting on a pick, so logging takes one tap |
| Restaurants | OpenStreetMap, tested with fixed sample responses only. **Not yet run against the live service** |
| Phone storage (SQLite) | Written for iOS and Android. **Only the browser version has been run so far** |
| Photos on meals | Not built |
| Groups, accounts, friends, badges, taste twins | Later phases |

## Rules the code keeps

- **An order is not a verdict.** One rating outweighs any number of repeat orders. Group-sized orders teach nothing until confirmed.
- **Every reason is traceable.** `Reason.evidence` holds the ids behind it, or the reason says it is a guess.
- **Hard filters come first.** Diet and "never again" apply before scoring. An unknown place fails pure veg and Jain.
- **A late delivery is not a bad dish.** It rules out ordering there, not the food.
- **Private.** History stays on the device. Only a city centre is sent, to OpenStreetMap. `food_history*.json` is git-ignored.

## Known limits

- OpenStreetMap has no prices, popularity or atmosphere, so budget and mood only work where the source knows them.
- Flavours are estimates from dish names (`src/engine/flavours.ts`).
- Branches of a chain count as one restaurant.
- The offline check only measures repeats. It cannot tell whether a new suggestion would be liked.

## Layout

```
src/engine/   pure TypeScript: import, learning, picks, signals, quiz, offline check
src/data/     restaurant sources (PlaceProvider) and sample data (all made up)
src/store/    on-device storage and app state
src/ui/       theme, parts, the flavour plate
src/app/      screens (Expo Router)
```
