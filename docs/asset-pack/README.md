# Sankalp asset prompts, v2

Same 105 assets as v1 (97 to generate, 8 licensed photos). What changed:

1. **Murtis (12):** v1 opened every murti prompt with the "temple-calendar painting" style and then asked for a photographed brass murti; generators blend the two. v2 uses a studio product-photography style instead.
2. **Murti colours:** v1 asked brass murtis for "blue skin", "sindoor-orange complexion", "blue-black" or "golden-red" complexion. v2 puts those colours on the silk vastra (and sindoor or oil on the brass, as offered in temples).
3. **Murti backgrounds:** Krishna and Radha-Krishna asked for a Vrindavan background on a transparent cut-out. v2 asks for no scenery.
4. **Surya murti:** a seven-horse chariot does not fit the tall altar frame. v2 keeps Surya standing, with the horses and Aruna as a relief on the pedestal.
5. **Murti alpha:** generators rarely output true transparency. v2 asks for a plain light-grey background; the background is removed afterwards (Claude can do this step).
6. **Vishnu:** v1 said "shankh upper left" without saying whose left. v2 says his own upper right hand (viewer's left) holds the chakra and his own upper left (viewer's right) the shankh. Still have a practitioner confirm.
7. **App icon and splash:** v1 used the painting style. v2 uses a simple icon style in the app's maroon (#5A0F1E).

Still true from v1: generate each file separately, approve a style on Durga, Vishnu, Surya, Shani and the Ganesha murti inside the app before the rest, check every image's iconography with someone who does daily puja, and keep the generator's terms. Most generators output 1–2 k pixels: Claude can upscale to the master sizes.

**Delivering:** name files exactly as in `asset_manifest.csv` and send them in one folder or zip (WeTransfer works). They are imported into the app by `npm run import-assets`.
