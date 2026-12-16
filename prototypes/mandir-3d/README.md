# 3D garbhagriha test

A first test of a real 3D sanctum, like the one in the reference recording, built in
three.js with no outside models: every object (shivling, yoni, samai lamps,
bells, kalash, thali, trishul) is turned from a profile in code. Lamps light one
by one, petals fall and stay where they land, water drips from the kalash, the
bell swings, and the thali circles three times for aarti. You can tap the
objects themselves, not only the buttons.

Build (from this folder):

    npm i three esbuild
    npx esbuild main.js --bundle --minify --format=iife --outfile=out/main.js
    cp index.html out/ && mkdir -p out/sfx && cp ../../assets/sfx/*.mp3 out/sfx/

Not yet in the app. Moving it in means react-three-fiber on expo-gl, or this
page inside a WebView; see the notes in the chat that produced it.
