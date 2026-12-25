"""Writes the two pages, which share art.js, player.js and style.css:  python3 make/pages.py [hindi-url] [west-url]
The URLs are what the share buttons send. Pass new ones if the pages move; an empty one hides the buttons."""
import json, os, sys
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); URL = sys.argv[1:3] if len(sys.argv) > 2 else ['https://claude.ai/artifact/Ss5AJidzKXYsW8WPJNvF1W', 'https://claude.ai/artifact/HAbBiT8nxuQcGxE6L94Ged']
HI = '''hi: { name: 'हिन्दी', hook: 'जा, तुझे मौत को दिया!', start: 'कहानी सुनिए', resume: (n) => `भाग ${n} से आगे सुनिए`, meta: () => '2 भाग, डेढ़ मिनट, आवाज़ के साथ', part: (n) => `भाग ${n}`, play: 'चलाएँ', pause: 'रोकें',
      question: 'आप होते, तो क्या लेते?', offers: ['सोना', 'पूरा राज', 'लंबी उम्र', 'जवाब'],
      none: 'आपने कुछ नहीं चुना। नचिकेता ने जवाब चुना था।', verdict: ['आपने सोना चुना था। नचिकेता ने कहा: ये तो कल तक का है।', 'आपने राज चुना था। नचिकेता ने कहा: ये तो कल तक का है।', 'आपने लंबी उम्र चुनी थी। नचिकेता ने कहा: पूरी उम्र भी छोटी ही है।', 'आपने वही चुना, जो नचिकेता ने चुना था।'],
      clue: 'पर मौत क्या छुपा रही थी? जवाब भाग 3 में, जल्द।', again: 'फिर से देखिए', send: 'WhatsApp पर भेजिए', copy: 'लिंक कॉपी करें', copied: 'कॉपी हो गया', share: 'गुस्से में पिता ने बेटे को मौत को दे दिया, और बेटा सच में चल पड़ा। अंत तक देखना:', src: 'ये कहानी कहाँ से आई?',
      dl: 'डाउनलोड', dlName: 'रील डाउनलोड कीजिए', back: 'वापस', wait: 'वीडियो तैयार हो रहा है…', saved: 'वीडियो सेव के लिए भेज दिया।', no: 'डाउनलोड नहीं हुआ। फिर से दबाइए।', cant: 'यहाँ डाउनलोड नहीं हो सकता। इस पेज को कंप्यूटर के ब्राउज़र में खोलिए।',
      about: '<p>कठ उपनिषद: पिता और दान 1.1.1–4, तीन रातें और वरदान 1.1.9–10, सवाल 1.1.20, लालच और इनकार 1.1.21–29। दूसरा वरदान, स्वर्ग की अग्नि (1.1.12–19), कहानी छोटी रखने के लिए यहाँ नहीं है।</p><p>आवाज़ AI से बनाई गई है।</p>' }'''
EN = '''en: { name: 'English', hook: 'The question Death refused to answer', start: 'Watch the story', resume: (n) => `Continue from part ${n}`, meta: (m) => `5 parts, ${m} minutes, with sound`, part: (n) => `Part ${n}`, play: 'Play', pause: 'Pause',
      question: 'What would you have taken?', offers: ['The gold', 'The kingdom', 'A longer life', 'The answer'],
      none: 'You did not choose. The boy chose the answer.', verdict: ['You took the gold. The boy said: this only lasts until tomorrow.', 'You took the kingdom. The boy said: this only lasts until tomorrow.', 'You took a longer life. The boy said: even a whole life is short.', 'You chose what the boy chose.'],
      clue: 'The flame was in every scene. Had you noticed it?', again: 'Watch again', send: 'Send on WhatsApp', copy: 'Copy link', copied: 'Copied', share: 'There is one question that Death himself refused to answer. Watch it to the end:', src: 'Where does this story come from?',
      dl: 'Download', dlName: 'Download the reel', back: 'Back', wait: 'Getting the video ready…', saved: 'The video was handed over to save.', no: 'It did not download. Tap again.', cant: 'Downloads do not work here. Open this page in a browser on a computer.',
      about: '<p>From the Katha Upanishad, a Sanskrit text from India, usually dated to the first millennium BCE. The father and his gifts: 1.1.1–4. Three nights and three wishes: 1.1.9–19. The question: 1.1.20. The offers and the refusal: 1.1.21–29. The answer: 1.2.18. The flame without smoke, the size of a thumb: 2.1.12–13.</p><p>In the original, Death is the god Yama. The buffalo he rides comes from later tradition. Comparing the answer to the lamp behind a puppet screen is our own idea.</p><p>The voice is computer-generated.</p>' }'''
DE = '''de: { name: 'Deutsch', hook: 'Die Frage, die der Tod nicht beantworten wollte', start: 'Geschichte ansehen', resume: (n) => `Weiter mit Teil ${n}`, meta: (m) => `5 Teile, ${m} Minuten, mit Ton`, part: (n) => `Teil ${n}`, play: 'Abspielen', pause: 'Pause',
      question: 'Was hätten Sie genommen?', offers: ['Das Gold', 'Das Königreich', 'Ein längeres Leben', 'Die Antwort'],
      none: 'Sie haben nichts gewählt. Der Junge wählte die Antwort.', verdict: ['Sie haben das Gold genommen. Der Junge sagte: Das hält nur bis morgen.', 'Sie haben das Königreich genommen. Der Junge sagte: Das hält nur bis morgen.', 'Sie haben ein längeres Leben genommen. Der Junge sagte: Selbst ein ganzes Leben ist kurz.', 'Sie haben gewählt, was der Junge gewählt hat.'],
      clue: 'Die Flamme war in jeder Szene. Hatten Sie sie bemerkt?', again: 'Noch einmal ansehen', send: 'Per WhatsApp senden', copy: 'Link kopieren', copied: 'Kopiert', share: 'Es gibt eine Frage, die selbst der Tod nicht beantworten wollte. Bis zum Ende ansehen:', src: 'Woher stammt diese Geschichte?',
      dl: 'Herunterladen', dlName: 'Reel herunterladen', back: 'Zurück', wait: 'Das Video wird vorbereitet…', saved: 'Das Video wurde zum Speichern übergeben.', no: 'Das hat nicht geklappt. Bitte noch einmal tippen.', cant: 'Hier geht das nicht. Öffnen Sie die Seite im Browser am Computer.',
      about: '<p>Aus der Katha-Upanishad, einem Sanskrit-Text aus Indien, meist ins erste Jahrtausend v. Chr. datiert. Der Vater und seine Gaben: 1.1.1–4. Drei Nächte und drei Wünsche: 1.1.9–19. Die Frage: 1.1.20. Angebote und Ablehnung: 1.1.21–29. Die Antwort: 1.2.18. Die Flamme ohne Rauch, groß wie ein Daumen: 2.1.12–13.</p><p>Im Original ist der Tod der Gott Yama. Der Büffel, auf dem er reitet, stammt aus späterer Überlieferung. Der Vergleich mit der Lampe hinter der Leinwand ist unsere eigene Idee.</p><p>Die Stimme ist computergeneriert.</p>' }'''
# Offered by the Download button. The MP4s are not in git: make them with render_reel.mjs and publish them beside the page.
def hindi():  # the Hindi page plays the reels' own narration, one part per reel
    import re
    parts = [json.loads(re.search(r'\] = (.*);', open(f'{H}/story.{k}.js').read()).group(1))['parts'][0] | {'id': i + 1} for i, k in enumerate(['reel-hindi', 'reel-hindi-2'])]
    for l in parts[1]['lines']:
        if l['s'] == 'land': l['choice'] = 1  # Death has offered everything: the page asks what you would take
    open(f'{H}/story.hi.js', 'w').write(f'// Written by make/pages.py from the reels. Do not edit.\n(window.STORIES ||= {{}})["hi"] = {json.dumps({"id": "nachiketa", "lang": "hi", "title": "मौत का जवाब", "parts": parts}, ensure_ascii=False)};\n')
hindi()
REELS = [{'file': f'reels/{f}.mp4', 'save': f'nachiketa-{l}.mp4', 'name': n} for f, l, n in [('reel-hindi', 'hindi-1', 'हिन्दी, भाग 1'), ('reel-hindi-2', 'hindi-2', 'हिन्दी, भाग 2'), ('reel-en', 'english', 'English'), ('reel-de', 'german', 'Deutsch')]]
def page(file, title, desc, kind, langs, words, subs, url, reels=[]):
    langs = [l for l in langs if os.path.exists(f'{H}/story.{l}.js')]  # a language appears once its narration is built
    if not langs: return print('skipped', file, '(no narration yet)')
    scripts = ''.join(f'<script src="story.{l}.js"></script>\n' for l in langs)
    open(f'{H}/{file}', 'w').write(f'''<!DOCTYPE html>
<html lang="{langs[0]}" data-story="{kind}">
<head>
<meta charset="utf-8">
<title>{title}</title>
<meta name="claude:search" content="{desc}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Yatra+One&family=Tiro+Devanagari+Hindi&family=Gloock&family=Alegreya:wght@400;500&display=swap">
<link rel="stylesheet" href="style.css">
</head>
<body>
<main id="stage">
  <canvas id="art" aria-hidden="true"></canvas>
  <button id="tap" hidden></button>
  <div id="bar" hidden></div>
  <div id="cap" class="zone" aria-live="off"></div>
  <div id="tools" hidden><button id="pp"></button><span id="where" class="meta"></span><button id="sub">English</button></div>
  <section id="poster" class="zone card"><h1 id="hook"></h1><button id="start" class="go"></button><div id="parts"></div><p id="meta" class="meta"></p><div id="foot"><div id="langs"></div><button id="dl" hidden></button></div></section>
  <section id="get" class="zone card" hidden><h2 id="getname"></h2><div id="files"></div><p id="getmsg" class="meta" role="status"></p><button id="getback"></button></section>
  <section id="inter" class="zone card" hidden><p id="no" class="meta"></p><h2 id="name"></h2></section>
  <section id="ask" class="zone card" hidden><h2 id="q" style="font-size:24px"></h2><div class="grid"><button></button><button></button><button></button><button></button></div><u></u></section>
  <section id="end" class="zone card" hidden><h2 id="verdict" style="font-size:26px"></h2><p id="clue"></p><div class="row"><button id="again" class="go"></button><a id="wa" class="alt btn" target="_blank" rel="noopener"></a><button id="copy" class="alt"></button></div><details><summary id="src"></summary><div id="about"></div></details></section>
</main>
<script>
window.PAGE = {{ langs: {json.dumps(langs)}, subs: {json.dumps(subs)}, url: {json.dumps(url)}, reels: {json.dumps(reels, ensure_ascii=False)}, words: {{
    {words}
}} }};
</script>
{scripts}<script src="art.js"></script>
<script src="player.js"></script>
</body>
</html>
''')
page('hindi.html', 'मौत का जवाब', 'A two-part narrated story in Hindi, told with Indian shadow puppets on a glowing cloth: a boy asks Death the one question Death will not answer. Tap to play, choose what you would have taken, and see what the boy chose. Each part can be downloaded as a short vertical video. From the Katha Upanishad. Like an Instagram story or a short animated film.', 'hindi', ['hi'], HI, True, URL[0], REELS)
page('west.html', 'The boy who asked Death', 'A five-part narrated story in English and German, told with Indian shadow puppets on a glowing cloth: a boy asks Death the one question Death will not answer. Tap to play, choose what you would have taken, and watch to the end for the twist. Part 1 can be downloaded as a short vertical video in Hindi, English or German. From the Katha Upanishad. Like an Instagram story or a short animated film.', 'west', ['en', 'de'], EN + ',\n    ' + DE, False, URL[1], REELS)
