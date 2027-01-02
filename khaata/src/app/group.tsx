import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { photoForPick } from '../data/photos';
import { askText, CARDS, hasVoted, names, owed, result, sampleVotes, tableDiet, tellText, YOU, type GroupSession, type Member, type Vote } from '../engine/group';
import { deckOut, type Rejection } from '../engine/picks';
import type { Diet } from '../engine/types';
import { dayName, daypart, norm, rupees } from '../engine/util';
import { newId, useFood } from '../store/food';
import { BackBtn, Btn, Card, Chip, Chips, Field, Icon, Line, RoundBtn, Screen, T } from '../ui/kit';
import { openWhatsApp } from '../ui/links';
import { Match } from '../ui/Match';
import { Photo } from '../ui/Photo';
import { PickFace } from '../ui/PickFace';
import { SwipeCard, UnderCard, type Direction, type SwipeHandle } from '../ui/SwipeCard';
import { useTheme } from '../ui/theme';

const DIETS: { v: Diet; label: string }[] = [{ v: 'none', label: 'Any' }, { v: 'veg', label: 'Veg' }, { v: 'pure_veg', label: 'Pure veg' }, { v: 'jain', label: 'Jain' }];
const BUDGET = [500, 1000, 1500, 2500];
const SAMPLE_FRIENDS = ['Riya', 'Aman', 'Kabir'];
const VOTE: Record<Direction, Vote> = { left: 'no', right: 'yes', up: 'love' };

const Top = ({ title, sub }: { title: string; sub?: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
    <BackBtn />
    <View style={{ flex: 1 }}>
      <T s="title" w="semi" numberOfLines={1}>{title}</T>
      {sub ? <T s="small" c="soft">{sub}</T> : null}
    </View>
  </View>
);

export default function Group() {
  const { group } = useFood();
  return group ? <Deciding session={group} /> : <Setup />;
}

function useDeal() {
  /** Opened from Likes: the group decides between places you already like. */
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { places, learned, state, now, skips } = useFood();
  return (members: Member[], budget: number | null, seen: string[]) => {
    const rejected: Rejection[] = [...seen, ...Object.keys(skips).filter((k) => !k.includes('|'))].map((k) => ({ key: k, restaurant: k, craving: null, km: null, price: null, reason: 'other' }));
    return deckOut(places, learned, state, now, { occasion: 'friends', diet: tableDiet(members), maxPriceForTwo: budget, savedOnly: from === 'likes', rejected }, CARDS);
  };
}

function Setup() {
  const { state, now, sample, pastGroups, setGroup, places } = useFood();
  const deal = useDeal();
  const known = [...new Set([...[...pastGroups].reverse().flatMap((g) => g.members), ...(sample ? SAMPLE_FRIENDS : [])])].filter((n) => n !== YOU).slice(0, 10);
  const [members, setMembers] = useState<Member[]>(() => [{ name: YOU, diet: state.prefs.diet }, ...(sample ? SAMPLE_FRIENDS : []).map((name): Member => ({ name, diet: 'none' }))]);
  const [name, setName] = useState('');
  const [budget, setBudget] = useState<number | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const toggle = (n: string) => setMembers((m) => (m.some((x) => x.name === n) ? m.filter((x) => x.name !== n) : [...m, { name: n, diet: 'none' }]));
  const add = () => {
    const n = name.trim().slice(0, 20);
    if (!n) return;
    if (members.some((m) => norm(m.name) === norm(n))) return setProblem(`${n} is already in`);
    setProblem(null);
    setMembers((m) => [...m, { name: n, diet: 'none' }]);
    setName('');
  };
  const start = () => {
    const cards = deal(members, budget, []);
    if (cards.length < 2) return setProblem(places.length ? 'Too few places fit everyone. Loosen the budget or diet' : 'Choose your city first, so there are places to swipe');
    setGroup({ id: newId('g'), date: now.date, when: now.hour < 5 || now.hour >= 23 ? 'tomorrow' : now.hour < 11 ? 'today' : now.hour < 15 ? 'for lunch' : `on ${dayName(now.date)} ${daypart(now.hour) === 'snack' ? 'evening' : 'night'}`, members, budget, cards, votes: {}, seen: cards.map((c) => c.key) });
  };
  return (
    <Screen footer={<><Btn kind="primary" label={members.length > 1 ? 'Deal the cards' : 'Add at least one friend'} disabled={members.length < 2} onPress={start} />{problem ? <T s="small" c="bad" style={{ textAlign: 'center' }}>{problem}</T> : null}</>}>
      <Top title="Who is eating?" />
      {known.length ? <Chips>{known.map((n) => <Chip key={n} label={n} on={members.some((m) => m.name === n)} onPress={() => toggle(n)} />)}</Chips> : null}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Field label="Friend’s name" hideLabel placeholder="Add a friend’s name" value={name} onChangeText={setName} onSubmitEditing={add} submitBehavior="submit" returnKeyType="done" /></View>
        <Btn label="Add" onPress={add} disabled={!name.trim()} />
      </View>
      <Card>
        {members.map((m, i) => (
          <View key={m.name} style={{ gap: 12 }}>
            {i ? <Line /> : null}
            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 32 }}>
                <T w="medium" style={{ flex: 1 }}>{m.name}</T>
                {m.name === YOU ? null : <Remove name={m.name} onPress={() => toggle(m.name)} />}
              </View>
              <Chips>{DIETS.map((d) => <Chip key={d.v} label={d.label} on={m.diet === d.v} onPress={() => setMembers((ms) => ms.map((x) => (x.name === m.name ? { ...x, diet: d.v } : x)))} />)}</Chips>
            </View>
          </View>
        ))}
      </Card>
      <T s="small" c="soft">The strictest need decides for the table, so nobody has to ask for it at the restaurant</T>
      <View style={{ gap: 8 }}>
        <T s="small" c="soft">Budget for two</T>
        <Chips>{BUDGET.map((b) => <Chip key={b} label={`Under ${rupees(b)}`} on={budget === b} onPress={() => setBudget(budget === b ? null : b)} />)}</Chips>
      </View>
    </Screen>
  );
}
function Remove({ name, onPress }: { name: string; onPress: () => void }) {
  const t = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${name}`} hitSlop={8} onPress={onPress} style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}><Icon name="x" color={t.mute} /></Pressable>;
}

type View_ = { k: 'lobby' } | { k: 'pass'; name: string } | { k: 'swipe'; name: string } | { k: 'reply'; name: string } | { k: 'result' };
function Deciding({ session }: { session: GroupSession }) {
  const { setGroup, pastGroups, addPastGroup, setPending, sample, now } = useFood();
  const t = useTheme();
  const deal = useDeal();
  const [view, setView] = useState<View_>({ k: 'lobby' });
  const [place, setPlace] = useState(0);
  const [end, setEnd] = useState(false);
  const r = result(session, pastGroups);
  const due = owed(session.members.map((m) => m.name), pastGroups);
  const save = (name: string, votes: Record<string, Vote>) => {
    const next = { ...session, votes: { ...session.votes, [name]: votes } };
    setGroup(next);
    setPlace(0);
    setView(next.members.every((m) => hasVoted(next, m.name)) ? { k: 'result' } : { k: 'lobby' });
  };

  if (view.k === 'pass')
    return (
      <Screen footer={<Btn kind="primary" label={view.name === YOU ? 'Start swiping' : `I’m ${view.name}`} onPress={() => setView({ k: 'swipe', name: view.name })} />}>
        <Top title={view.name === YOU ? 'Your turn' : `Pass the phone to ${view.name}`} />
        <View style={{ alignItems: 'center', paddingVertical: 48 }}><View style={{ width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center', backgroundColor: t.raised }}><Icon name="smartphone" size={44} color={t.text} /></View></View>
        <T s="head" style={{ textAlign: 'center' }}>Right if you would go, left if not, up if you really want it</T>
        <T c="soft" style={{ textAlign: 'center' }}>Nobody sees anyone’s answers until the result</T>
      </Screen>
    );
  if (view.k === 'swipe') return <Swiping session={session} name={view.name} onDone={(v) => save(view.name, v)} />;
  if (view.k === 'reply') return <Reply session={session} name={view.name} onDone={(v) => save(view.name, v)} onCancel={() => setView({ k: 'lobby' })} />;

  const win = r.ranked[place];
  if (view.k === 'result' && win) {
    const others = r.ranked.filter((_, i) => i !== place).slice(0, 3);
    const why = [
      win.everyone ? `${win.yes.length === 2 ? 'Both' : `All ${win.yes.length}`} of you said yes` : `${win.yes.length} of ${r.voters.length} said yes${win.no.length ? `. ${names(win.no)} did not` : ''}`,
      win.love.length ? `${names(win.love)} really ${win.love.length === 1 && win.love[0] !== YOU ? 'wants' : 'want'} this one` : null,
      place === 0 && r.tieBreak.length ? `It was a tie, and ${names(r.tieBreak)} gave way last time, so this one goes their way` : null,
      r.waiting.length ? `Still waiting for ${names(r.waiting)}` : null,
    ].filter(Boolean).join('. ');
    const lock = () => {
      addPastGroup({ id: session.id, date: now.date, members: r.voters, restaurant: win.pick.restaurant, gaveWay: win.no });
      const friends = r.voters.filter((n) => n !== YOU);
      setPending({ restaurant: win.pick.restaurant, dish: null, mode: 'dine_in', date: now.date, companions: friends.length ? friends.join(', ') : null });
    };
    return (
      <Match pick={win.pick} mode="dine_in" headline={win.everyone ? 'It’s a match' : 'Closest match'} why={why} diet={tableDiet(session.members)} onGo={lock}>
        <Btn label="Tell the group" icon="message-circle" onPress={() => { lock(); openWhatsApp(tellText(session, win)); }} />
        {others.length ? (
          <Card style={{ paddingVertical: 4, gap: 0 }}>
            {others.map((o, i) => (
              <View key={o.pick.key}>
                {i ? <Line /> : null}
                <Pressable accessibilityRole="button" accessibilityLabel={`Choose ${o.pick.title} instead`} onPress={() => setPlace(r.ranked.indexOf(o))} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 }}>
                  <Photo src={photoForPick(o.pick).src} style={{ width: 44, height: 44, borderRadius: 10 }} />
                  <T w="medium" style={{ flex: 1 }}>{o.pick.title}</T>
                  <T s="small" c="soft">{o.yes.length} of {r.voters.length}</T>
                </Pressable>
              </View>
            ))}
          </Card>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn style={{ flex: 1 }} kind="quiet" label="Who answered" onPress={() => setView({ k: 'lobby' })} />
          <Btn style={{ flex: 1 }} kind="quiet" label="Done" onPress={() => { setGroup(null); router.replace('/'); }} />
        </View>
      </Match>
    );
  }
  if (view.k === 'result')
    return (
      <Screen>
        <Top title="No match this time" />
        <Card>
          <T>Nobody said yes to any of these. Better to know now than after 40 minutes of messages</T>
          <Btn kind="primary" label={`Deal ${CARDS} more`} onPress={() => {
            const cards = deal(session.members, session.budget, session.seen);
            if (cards.length < 2) return setEnd(true);
            setGroup({ ...session, cards, votes: {}, seen: [...session.seen, ...cards.map((c) => c.key)] });
            setView({ k: 'lobby' });
          }} />
          {end ? <T s="small" c="bad">That was everything that fits. Start over with a bigger budget or fewer limits</T> : null}
          <Btn label="Start over" onPress={() => setGroup(null)} />
        </Card>
      </Screen>
    );

  const next = r.waiting[0];
  return (
    <Screen footer={next ? <Btn kind="primary" label={next === YOU ? 'Swipe yours' : `Pass the phone to ${next}`} icon="smartphone" onPress={() => setView({ k: 'pass', name: next })} /> : <Btn kind="primary" label="See the result" onPress={() => setView({ k: 'result' })} />}>
      <Top title="Your group" sub={`${r.voters.length} of ${session.members.length} have answered the same ${session.cards.length} places`} />
      <View style={{ flexDirection: 'row', gap: 4, height: 72 }}>{session.cards.map((c) => <Photo key={c.key} src={photoForPick(c).src} style={{ flex: 1, borderRadius: 8 }} />)}</View>
      <Card>
        {session.members.map((m, i) => {
          const done = hasVoted(session, m.name);
          return (
            <View key={m.name} style={{ gap: 12 }}>
              {i ? <Line /> : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 40 }}>
                <View style={{ flex: 1 }}>
                  <T w="medium">{m.name}</T>
                  {due.includes(m.name) ? <T s="small" c="soft">Gave way last time, so wins a tie</T> : null}
                </View>
                {done ? <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}><Icon name="check" size={16} color={t.accent} /><T s="small" c="accent">Answered</T></View> : m.name === YOU ? <T s="small" c="soft">Not yet</T> : <Btn small kind="quiet" label="Add reply" onPress={() => setView({ k: 'reply', name: m.name })} />}
              </View>
            </View>
          );
        })}
      </Card>
      {r.waiting.some((n) => n !== YOU) ? (
        <Card>
          <T w="medium">Not in the same room?</T>
          <T s="small" c="soft">Send the list on WhatsApp. They answer with numbers and need no app. Then tap Add reply next to their name</T>
          <Btn label="Ask on WhatsApp" icon="message-circle" onPress={() => openWhatsApp(askText(session))} />
        </Card>
      ) : null}
      {sample && r.waiting.some((n) => SAMPLE_FRIENDS.includes(n)) ? (
        <Card>
          <T w="medium">Trying this alone?</T>
          <T s="small" c="soft">Riya, Aman and Kabir are made up, so the app can answer for them</T>
          <Btn label="Let them swipe" onPress={() => {
            const s = { ...session, votes: { ...session.votes, ...Object.fromEntries(r.waiting.filter((n) => SAMPLE_FRIENDS.includes(n)).map((n) => [n, sampleVotes(session, n)])) } };
            setGroup(s);
            if (s.members.every((m) => hasVoted(s, m.name))) setView({ k: 'result' });
          }} />
        </Card>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {next && r.voters.length > 1 ? <Btn style={{ flex: 1 }} kind="quiet" label="Result so far" onPress={() => setView({ k: 'result' })} /> : null}
        <Btn style={{ flex: 1 }} kind="quiet" label="Cancel this plan" onPress={() => setGroup(null)} />
      </View>
    </Screen>
  );
}

function Swiping({ session, name, onDone }: { session: GroupSession; name: string; onDone: (v: Record<string, Vote>) => void }) {
  const [votes, setVotes] = useState<Vote[]>([]);
  const card = useRef<SwipeHandle>(null);
  const i = votes.length;
  const top = session.cards[i];
  const answer = (d: Direction) => {
    const next = [...votes, VOTE[d]];
    setVotes(next);
    if (next.length === session.cards.length) onDone(Object.fromEntries(session.cards.map((c, k) => [c.key, next[k]])));
  };
  return (
    <Screen fixed>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <T s="title" w="semi" numberOfLines={1} style={{ flexShrink: 1 }}>{name === YOU ? 'Would you go?' : `${name}, would you go?`}</T>
        <T s="small" c="mute" style={{ fontVariant: ['tabular-nums'] }}>{Math.min(i + 1, session.cards.length)} of {session.cards.length}</T>
      </View>
      <View style={{ flex: 1, marginBottom: 12 }}>
        {session.cards[i + 1] ? <UnderCard key={`u${i}`}><PickFace plain pick={session.cards[i + 1]} /></UnderCard> : null}
        {top ? <SwipeCard key={top.key} ref={card} labels={{ right: 'Like', left: 'Nope', up: 'Super like' }} onSwipe={answer}><PickFace plain pick={top} /></SwipeCard> : null}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
        <RoundBtn icon="rotate-ccw" label="Undo last swipe" disabled={!i} onPress={() => setVotes((v) => v.slice(0, -1))} />
        <RoundBtn big tone="bad" icon="x" label="Nope" onPress={() => card.current?.swipe('left')} />
        <RoundBtn big accent icon="heart" label="Like" onPress={() => card.current?.swipe('right')} />
        <RoundBtn tone="star" icon="star" label="Super like" onPress={() => card.current?.swipe('up')} />
      </View>
    </Screen>
  );
}

/** For answers that came back as numbers in a chat. */
function Reply({ session, name, onDone, onCancel }: { session: GroupSession; name: string; onDone: (v: Record<string, Vote>) => void; onCancel: () => void }) {
  const t = useTheme();
  const [on, setOn] = useState<string[]>([]);
  return (
    <Screen footer={<><Btn kind="primary" label={on.length ? `Save ${name}’s reply` : `${name} said no to all`} onPress={() => onDone(Object.fromEntries(session.cards.map((c): [string, Vote] => [c.key, on.includes(c.key) ? 'yes' : 'no'])))} /><Btn kind="quiet" label="Cancel" onPress={onCancel} /></>}>
      <View style={{ gap: 4 }}>
        <T s="title" w="semi">Which did {name} say?</T>
        <T s="small" c="soft">Tap every number in the reply</T>
      </View>
      <Card style={{ paddingVertical: 4, gap: 0 }}>
        {session.cards.map((c, i) => {
          const picked = on.includes(c.key);
          return (
            <View key={c.key}>
              {i ? <Line /> : null}
              <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: picked }} accessibilityLabel={`${i + 1}, ${c.title}`} onPress={() => setOn((x) => (picked ? x.filter((k) => k !== c.key) : [...x, c.key]))} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }}>
                <View style={{ width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: picked ? t.accent : t.raised }}><T w="medium" c={picked ? 'onAccent' : 'text'}>{i + 1}</T></View>
                <T w={picked ? 'medium' : 'regular'} style={{ flex: 1 }}>{c.title}</T>
                {picked ? <Icon name="check" color={t.accent} /> : null}
              </Pressable>
            </View>
          );
        })}
      </Card>
    </Screen>
  );
}
