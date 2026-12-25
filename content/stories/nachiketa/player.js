/* Plays the parts back to back on one audio element. The picture and the captions follow the audio clock,
   so pausing, seeking and slow phones never pull them apart. PAGE (set in the html) holds the languages and words. */
{
  const $ = (id) => document.getElementById(id), Art = window.Art, P = window.PAGE, mem = { get(k) { try { return localStorage.getItem('nachiketa.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('nachiketa.' + k, v); } catch { /* private window */ } } };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; Art.calm(calm);
  const audio = new Audio(); audio.preload = 'auto';
  const hash = location.hash.slice(1), nav = (navigator.language || '').slice(0, 2), pick = [hash, mem.get('lang'), nav].find((l) => P.langs.includes(l));
  let lang = pick || P.langs[0], part = 0, mode = 'poster', choice = null, asked = false, timer = 0, sub = mem.get('sub') === '1', clock = 0, stamp = 0, shown = '';
  const story = () => window.STORIES[lang], W = () => P.words[lang], cur = () => story().parts[part], N = () => story().parts.length;

  // ---- picture ----
  const cv = $('art'), g = cv.getContext('2d'); let vw = 0, vh = 0;
  const fit = () => { const r = $('stage').getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2, 1500 / r.height); vw = r.width; vh = r.height; cv.width = Math.round(vw * k); cv.height = Math.round(vh * k); };
  const ro = new ResizeObserver(fit); ro.observe($('stage')); fit();
  function scenes(p) { // neighbouring lines in one scene become one shot
    if (p.shots) return p.shots; const out = [];
    p.lines.forEach((l, i) => { const last = out[out.length - 1]; if (last && last.key === l.s) last.lines.push(l); else out.push({ key: l.s, t: i ? l.t - .3 : 0, lines: [l] }); });
    out.forEach((s, i) => { s.end = i + 1 < out.length ? out[i + 1].t : p.dur; }); return (p.shots = out);
  }
  function draw(now) {
    const s = cv.height / 1920, half = cv.width / s / 2; g.setTransform(s, 0, 0, s, cv.width / 2 - 540 * s, 0);
    const T = now / 1000; let c; if (mode === 'inter') return Art.lone(g, T, 540 - half, 540 + half);
    if (mode === 'poster') c = { key: 'hook', t: 2 + T % 1000, d: 9, n: 0, u: 2, T };
    else if (mode === 'end') c = { key: 'you', t: 6 + T % 1000, d: 9, n: 0, u: 6, T };
    else {
      const sh = scenes(cur()), i = Math.max(0, sh.findLastIndex((x) => clock >= x.t)), x = sh[i]; let n = Math.max(0, x.lines.findLastIndex((l) => clock >= l.t - .05));
      const extra = mode === 'ask' ? (now - stamp) / 1000 : 0; c = { key: x.key, prev: i ? sh[i - 1].key : null, t: clock - x.t + extra, d: x.end - x.t, n, u: Math.max(0, clock - x.lines[n].t) + extra, T };
    }
    Art.frame(g, c, 540 - half, 540 + half);
  }

  // ---- words ----
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  function caption() {
    let line = null, beat = null; if (mode === 'play' || mode === 'pause') for (const l of cur().lines) for (const b of l.b) if (clock >= b.t - .04) { line = l; beat = b; }
    if (line && clock > line.e + .9) beat = null;
    const id = beat ? part + ':' + beat.t + sub + lang : ''; if (id === shown) return; shown = id; $('cap').replaceChildren(); if (!beat) return;
    const d = el('div', null, line.w ? 'death' : ''), p = el('p'), k = line.k && beat.x.includes(line.k) ? line.k : null;
    if (k) { const at = beat.x.indexOf(k); p.append(beat.x.slice(0, at), el('em', k), beat.x.slice(at + k.length)); } else p.textContent = beat.x;
    d.append(p); if (beat.y && sub) d.append(el('small', beat.y)); $('cap').append(d);
  }
  const bars = () => [...$('bar').children].forEach((b, i) => { b.querySelector('b').style.width = (mode === 'end' || i < part ? 100 : i > part || mode === 'poster' ? 0 : Math.min(100, clock / cur().dur * 100)) + '%'; });
  function ui() {
    const w = W(); document.documentElement.lang = lang;
    $('poster').hidden = mode !== 'poster'; $('inter').hidden = mode !== 'inter'; $('ask').hidden = mode !== 'ask'; $('end').hidden = mode !== 'end'; $('tools').hidden = !['play', 'pause'].includes(mode);
    $('bar').hidden = mode === 'poster'; $('tap').setAttribute('aria-label', mode === 'pause' ? w.play : w.pause); $('tap').hidden = !['play', 'pause'].includes(mode);
    $('pp').setAttribute('aria-label', mode === 'pause' ? w.play : w.pause); $('pp').innerHTML = mode === 'pause' ? '<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>';
    $('sub').hidden = !P.subs; $('sub').setAttribute('aria-pressed', sub);
    $('hook').textContent = w.hook; const at = +(mem.get('part') || 0); $('start').textContent = at > 0 && at < N() ? w.resume(at + 1) : w.start;
    $('where').textContent = W().part(part + 1) + ' / ' + N(); [...$('parts').children].forEach((b, i) => { b.setAttribute('aria-label', w.part(i + 1) + ': ' + story().parts[i].title); b.setAttribute('aria-current', i === (at < N() ? at : 0)); });
    $('meta').textContent = w.meta(Math.round(story().parts.reduce((a, p) => a + p.dur, 0) / 60));
    $('q').textContent = w.question; [...$('ask').querySelectorAll('button')].forEach((b, i) => { b.textContent = w.offers[i]; });
    $('langs').hidden = P.langs.length < 2; [...$('langs').children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === lang));
    [...$('bar').children].forEach((b, i) => b.setAttribute('aria-label', story().parts[i].title));
    $('verdict').textContent = choice == null ? w.none : w.verdict[choice]; $('clue').textContent = w.clue; $('again').textContent = w.again; $('src').textContent = w.src; $('about').innerHTML = w.about;
    if ($('dl').lastChild) $('dl').lastChild.textContent = w.dl; $('getname').textContent = w.dlName || ''; $('getback').textContent = w.back || '';
    const msg = w.share + (P.url ? '\n' + P.url : ''); $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(msg); $('wa').textContent = w.send; $('copy').textContent = w.copy; $('wa').hidden = $('copy').hidden = !P.url;
  }

  // ---- playing ----
  const set = (m) => { mode = m; ui(); };
  function load(i, from = 0) { part = i; clock = from; asked = false; mem.set('part', i); audio.src = cur().audio; if (from) audio.addEventListener('loadedmetadata', () => { audio.currentTime = from; }, { once: true }); }
  const play = () => { set('play'); audio.play().catch(() => { if (mode === 'play') set('pause'); }); };
  function open(i, from = 0) { // the title card between parts; the first play() must sit inside the tap itself
    clearTimeout(timer); audio.pause(); load(i, from); if (from) return play();
    $('no').textContent = W().part(i + 1); $('name').textContent = cur().title; audio.load(); set('inter'); audio.muted = true; audio.play().then(() => { if (mode === 'inter') { audio.pause(); audio.currentTime = 0; } }).catch(() => {}).finally(() => { audio.muted = false; }); timer = setTimeout(play, 1500);
  }
  function ask() { audio.pause(); clock = audio.currentTime; asked = true; stamp = performance.now(); set('ask'); const u = $('ask').querySelector('u'); u.getAnimations().forEach((a) => a.cancel()); u.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 14000, fill: 'both' }); clearTimeout(timer); timer = setTimeout(play, 14000); }
  audio.addEventListener('ended', () => { if (part < N() - 1) open(part + 1); else { mem.set('part', 0); set('end'); } });
  const toggle = () => { if (mode === 'play') { audio.pause(); set('pause'); } else if (mode === 'pause') play(); };
  function tick(now) {
    if (mode === 'play') {
      const t = audio.currentTime; clock = Math.abs(t - clock) > .25 || audio.paused ? t : Math.max(clock, clock + (t - clock) * .2 + Math.min(.05, (now - tick.last) / 1000) * .8);
      const c = cur().lines.find((l) => l.choice); if (c && !asked && t >= c.e - .06 && t < c.e + 1) ask(); else if (c && t > c.e + 1) asked = true;
    }
    tick.last = now; draw(now); caption(); if (mode !== 'inter') bars(); requestAnimationFrame(tick);
  }
  tick.last = 0;

  // ---- hands ----
  for (let i = 0; i < N(); i++) { const b = el('button'); b.append(el('i')); b.firstChild.append(el('b')); b.onclick = () => open(i); $('bar').append(b); }
  for (let i = 0; i < N(); i++) { const b = el('button', i + 1); b.onclick = () => { choice = null; open(i); }; $('parts').append(b); }
  $('start').onclick = () => { const at = +(mem.get('part') || 0); choice = null; if (at > 0 && at < N()) { load(at); play(); } else open(0); };
  $('tap').onclick = $('pp').onclick = toggle; $('again').onclick = () => { choice = null; open(0); };
  $('sub').onclick = () => { sub = !sub; mem.set('sub', sub ? '1' : '0'); ui(); };
  $('ask').querySelectorAll('button').forEach((b, i) => { b.onclick = () => { choice = i; clearTimeout(timer); play(); }; });
  $('copy').onclick = () => navigator.clipboard.writeText(W().share + '\n' + P.url).then(() => { $('copy').textContent = W().copied; }).catch(() => { $('copy').textContent = P.url; });
  for (const l of P.langs) { const b = el('button', P.words[l].name); b.dataset.l = l; b.lang = l; b.onclick = () => { lang = l; mem.set('lang', l); ui(); }; $('langs').append(b); }
  // Downloads go through the viewer's own save prompt; where that is missing, the button never appears.
  if (P.reels?.length && window.claude?.use) window.claude.use('downloads').then((downloads) => {
    if (!downloads) return; const say = (t) => { $('getmsg').textContent = t; }, icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/></svg>'; let busy = false;
    $('dl').innerHTML = icon; $('dl').append(el('span')); $('dl').hidden = false; ui();
    $('dl').onclick = () => { say(''); $('get').hidden = false; $('files').firstChild.focus(); }; $('getback').onclick = () => { $('get').hidden = true; $('dl').focus(); };
    for (const r of P.reels) {
      const b = el('button'); b.append(el('strong', r.name)); $('files').append(b);
      b.onclick = async () => {
        if (busy) return; busy = true; const w = W(); say(w.wait);
        try { const res = await fetch(r.file); if (!res.ok) throw new Error(res.status); await downloads.save({ filename: r.save, data: await res.blob() }); say(w.saved); }
        catch (e) { say(e?.code === 'declined' ? '' : ['unavailable', 'host_unavailable', 'not_granted', 'capability_disabled', 'capability_removed', 'extension_not_enabled'].includes(e?.code) ? w.cant : w.no); }
        busy = false;
      };
    }
  }).catch(() => {});
  addEventListener('keydown', (e) => { if (e.target.closest('button,a,summary') && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; if (e.key === ' ') { e.preventDefault(); toggle(); } if (['play', 'pause'].includes(mode)) { if (e.key === 'ArrowRight' && part < N() - 1) open(part + 1); if (e.key === 'ArrowLeft') open(Math.max(0, clock < 3 ? part - 1 : part)); } });
  addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') toggle(); });
  window.NACHIKETA = { open, seek: (i, t) => open(i, t), state: () => ({ mode, part, clock, choice, lang }) };
  ui(); requestAnimationFrame(tick);
}
