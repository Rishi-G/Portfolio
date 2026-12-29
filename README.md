# Rishi Gautam, portfolio

A portfolio you fly through. My name stands in water at sunset, a parking kiosk comes apart on a rainy street, one screen splits into four sheets, six products turn on a wheel, a cube solves itself, six doors open on recordings of my games, and a ring of song covers plays at the end.

**Live:** https://rishi-g.github.io/Portfolio/

## Update it

There is no build step. Edit a file on GitHub, commit, and the page updates in a minute or two. Browsers can hold an old copy for about ten minutes. If you change `style.css` or anything in `js`, also raise every `?v=5` in `index.html` to the next number, so visitors get the new files together.

| To change | Edit |
| --- | --- |
| Products, games, songs, career, skills, earlier work, profile links | `content.js` |
| Headings, kiosk text, email | `index.html` |
| Colours and type of the page | `style.css` |
| Product and game stills | `assets/img/` |
| Game recordings (short, silent, 576 x 480) | `assets/clips/` |
| Song covers, named by video id | `assets/songs/` |
| Earlier work: covers, and one folder of numbered pictures per project | `assets/early/` |
| A 3D scene | `js/sets/` |

Keep six products and six worlds: the wheel has six cards and the cube has six sides. The other lists can be any length. To add a Naukri link, fill in the empty address at the end of `content.js`.

## How the picture is made

| Effect | Where |
| --- | --- |
| Procedural geometry and instancing: street, letters, trees, towers, bars | `js/sets/`, `js/kit.js` |
| PBR textures: asphalt, paint, steel, rust, brick, concrete, paper | `assets/tex/`, `pbr()` in `js/kit.js` |
| Alpha-cut leaves and perforated metal | `foliage()` in `js/kit.js` |
| Atmospheric scattering and volumetric clouds | `js/sets/shore.js` |
| Planar reflections on water and wet floors | `reflect()` in `js/post.js` |
| Volumetric light, cut by real shadows | `volume` in `js/post.js` |
| GPU particles: rain, snow, embers, sparks, dust | `particles()` in `js/kit.js` |
| Depth of field, bloom, motion blur, colour grading | `js/post.js` |

Each scene has a `style` line near its top with its light, haze, focus and grading numbers.

The page picks a quality level for the device and lowers it by itself if frames come slowly. Add `?q=0` to `?q=3` to the address to force a level. Visitors who ask for less motion, or have no WebGL, get a still version of the same content.

## Run it on a computer

```sh
python3 -m http.server 8000
```

## Client work

ParkEngage appears as text only. The valet kiosk screens made for Icon Parking are shown with its logo removed. The kiosk, car and street are original models made for this page.

## Made with

[three.js](https://threejs.org) (MIT), [GSAP](https://gsap.com) with ScrollTrigger and SplitText (GSAP standard licence, free to use), and the Anybody and Hanken Grotesk typefaces (SIL Open Font License).
