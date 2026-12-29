# Rishi Gautam, portfolio

A scroll-driven 3D portfolio. My mark breaks into its 24 pieces, a parking kiosk comes apart to show what I design, one screen splits into its four layers, six products turn on a wheel, and a cube solves itself into six worlds.

**Live:** https://rishi-g.github.io/Portfolio/

## Update it

There is no build step. Edit a file on GitHub, commit, and the page updates in a minute or two.

| To change | Edit |
| --- | --- |
| Products, games, career, old work and every link | `content.js` |
| Headings, kiosk text, email, social links | `index.html` |
| Colours and type | `style.css` |
| Pictures on the wheel and the cube | `assets/img/` (`.webp`, 1280 x 800 for products, square for cube sides) |
| The 3D models and their movement | `js/stage.js` |
| The screens drawn on the kiosk and layers | `js/draw.js` |

Keep six products and six worlds: the wheel has six cards and a cube has six sides. The other lists can be any length.

## Run it on a computer

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Client work

Client names appear as text only. No client logo, screenshot or artwork is in this repository. The kiosk and its screens are original models made for this page.

Visitors who ask their device for less motion, or whose browser has no WebGL, get a still version of the same content.

## Made with

[three.js](https://threejs.org) (MIT), [GSAP](https://gsap.com) with ScrollTrigger and SplitText (GSAP standard licence, free to use), and the Anybody and Hanken Grotesk typefaces (SIL Open Font License). Photograph by Rishi Gautam.
