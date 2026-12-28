# Building the product in 3D

One model, built in code from `PRODUCT.md`, gives the live scene, every still and the picture for browsers without WebGL. Read [product.md](product.md) first: it decides whether 3D is the right way at all.

**Live or rendered?** three.js when the visitor moves it. Blender when they only look: real soft shadows, glass and cream come almost free there, and the page loads a picture instead of an engine. Both can share the same measurements.

## 1. Shape

- Set a scale and write it down, for example 1 unit = 24 mm, with y = 0 under the foot. Take every number from the sheet. Guessed proportions look wrong first.
- Give each real part its own named mesh or group. It must be possible to colour it, hide it, lift it out and price it.
- Turned parts are a lathe over a real profile, with wall thickness, a lip and a foot. Flat parts are an extruded outline. Soft packs are a loft through changing cross-sections. A plain box, sphere or capsule is a stand-in, not a part.
- **Every edge has a bevel** that catches light, about 2 to 4% of the part's width. Nothing made by a machine has a perfect corner.
- Show how it was made: the seam between lid and body, the ribs of a grip, the thread, the fold where a tube is crimped. Two or three of these are enough.
- Hide the joins that would give it away: no part floats, sinks into another or shares a surface with it.

## 2. Surface

- Use physical materials. Roughness stays between 0.25 and 0.8. Fully smooth and fully matt both look like plastic toys.
- **No surface is one flat value.** Draw a small texture in a canvas (speckle for powder coat, fine lines for turned steel, grain for wood) and use it as a bump map, and for metal as a roughness map as well. Keep it weak: you notice it when it is missing.
- Metal is `metalness: 1` with a light grey, and it needs something bright to reflect. In an empty scene it turns black.
- Lettering is drawn in SVG or canvas from the real label at 400 px per unit or more, then placed as a texture. A little more gloss than the body makes it read as print.
- Clear glass over a transparent canvas: use `glass()` in the stage file. Standard transmission turns milky there.

## 3. Light

An environment map alone leaves each flat face one flat tone, and that is what makes web 3D look cheap. Use all four:

1. An environment of a few soft boxes, uneven in size and strength.
2. A lamp close to the object, so that a flat face runs from light to dark.
3. One light that throws a soft shadow from part to part and onto the ground: `createKeyLight(stage, object)`. It fits itself to every pose; a light or floor sized by hand cuts shadows off with a straight edge.
4. A contact shadow under the foot, dark and tight at the edge and lighter further out: `createContactShadow(stage)`.

Lens 24 to 35 degrees. A wider one bulges the object like a phone camera held too close. Tone mapping changes colours, so compare the brand colour on the screen with the sheet and correct it.

## 4. Prove the object before the page

Do not start the page until the model stands on its own. The foot touches the ground, the shadow meets the foot, and every joint stays closed in every pose.

`assets/model-sheet.html` photographs a scene from eight sides on one page. Copy it and `assets/three-stage.js` next to `scene.js`, serve the folder (`npx vite`, or `python3 -m http.server`) and open it: `model-sheet.html?scene=./scene.js`. It needs the handle described in section 5.

Look at it at full size beside a photograph of a real object of the same kind, and write down the five things that look least real: proportion, edges, flat faces, joins, material. Fix them and repeat, at least two rounds. The usual list after round one: edges too sharp, everything equally shiny, no seam, the label too large, the shadow detached.

Then cover the page idea and ask: would someone take this for a photograph at 400 px? **Time:** try at 600px with few samples; one full render last. After 15 minutes, stop and use the best. If the answer is no after three rounds, render in Blender or change to an image model, and keep 3D for the part that has to move.

## 5. The live scene

`assets/three-stage.js` holds what every scene needs: renderer, soft-box light, glass, contact shadow, resize, a pixel ratio of at most 2, still pictures, and drawing only while something moves. Copy it into the project; its header explains the calls.

Give the scene one function and one handle, and let the page know nothing else about it:

```js
import * as THREE from "three";
import { createStage, createContactShadow, damp } from "./three-stage.js";

export default function createProduct(container, options = {}) {
  const stage = createStage(container, { fov: 28, label: "What the picture shows, in words" });
  if (!stage) return null;               // no WebGL: the poster in the container stays
  // … build the parts, lamps and shadow, then:
  return { setPose, getPose, settle, show, snapshot: stage.snapshot, dispose: stage.dispose };
}
```

- **A pose is data:** `{ x, y, view, yaw, pitch, roll, open, … }`: where it sits in the window as 0 to 1, how many units of height the window shows, how it is turned, how far it is open. `setPose` changes the goal and the scene eases there. `settle()` jumps to it.
- **The page picks poses, never angles per frame.** A scroll film is a list of poses with a hold after each. The object arrives, then the text appears. Scrolling up must pass through the same poses as scrolling down.
- Compose the wide and the phone version as separate lists of poses. In the first window of both, 1440 x 900 and 390 x 844, the whole object is inside the frame, foot and shadow included. Picture both, and each end of every slider, and measure them: `node scripts/check-picture.mjs shot.png 0.45,0.1,1,0.9`, the numbers being the part of the window with the product and no words. It finds cut off, too dark and too small, not broken shadows.
- When a drag turns it, set `touch-action: pan-y` so the page still scrolls, and offer the same change as a real control: a slider, a list of parts, a button.
- **Load it after the text.** Put a poster `img` in the container, import the scene after first paint, and swap when the first frame is drawn. The poster is a `snapshot()` of the opening pose at the same size, so nothing jumps.
- Reduced motion: one still pose per scene. No WebGL: each scene is a normal section with its own still.
- Limits: 60 frames a second on an ordinary laptop, under 150 draw calls, one canvas per page, nothing drawn while it rests or is off screen. Measure while scrolling, not at rest.

**A single HTML file.** Browsers refuse to import a local module from a page opened as a file. Put the stage and the scene in one inline `<script type="module">` and load three through an import map with a fixed version, or bundle everything into one classic script.

## 6. Stills from Blender

```sh
blender -b --factory-startup -P product.py -- shots.json
```

- Write the model and the lights once in `product.py`, and keep each picture as one entry in `shots.json`: which parts, camera, sun, size, samples, file. A new picture is then a new line, not a new scene.
- Cycles with denoising. Try at 16 samples and a third of the size, finish at 48 to 128.
- View transform `Standard` keeps brand colours close to their hex. The default transform greys them.
- One sun, slightly soft, plus a weak sky and one or two long soft boxes for the highlights. The plain ground bends up into the wall without a visible line.
- For a cut-out that keeps its shadow: transparent film, ground set as shadow catcher.
- Find shader nodes by `type`, not by name; names change with the language of the program.
- A gesture: render 16 to 24 frames of about 20 KB each and show them by scroll position or drag. Load them after the first picture, and keep one frame for reduced motion.
