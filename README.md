# Port Noarlunga • Flight & Dive

Open dist/index.html on a desktop with WebGL 2. All assets are local. For a web server use `python -m http.server 8000 --directory dist` and visit http://localhost:8000/. Deploy the contents of dist to any static host. On GitHub Pages with the repository root as the publishing folder, the root index redirects to dist.

The simulation uses metres, Y up, positive X north and negative Z west. Use WASD to move, Q/E for down/up, Shift for speed, drag or arrows to look around, Space for dive/surface, C for first person, H to hide instruments, R for reset. Locations offers preset views. The question mark opens controls and field notes. Sound is optional.

To modify the simulation run `npm install` then `npm run build` after editing the source modules. HTML, the provided shield, the seven fallback renders and the Three.js licence are in dist. See dist/notes.html for the historical and environmental sources and modelling limitations. The shield artwork is user supplied. No licence to reuse university branding is implied.
