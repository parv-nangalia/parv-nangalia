# Portfolio (v2): the Ames room

A static site, no build step. GitHub Actions uploads this folder to GitHub Pages as it is.

- `content.js`: every word on the site, and the notes behind "Ask this portfolio".
- `room.js`, `props.js`, `themes.js`: the 3D room, the objects in it and their colours.
- `widgets.js`, `gyaan.js`, `more.js`, `audio.js`: the interactive demos.
- `Parv_Nangalia_Resume.pdf`: replace this file, same name, to update the resume button.

Preview: `python3 -m http.server 8080` in this folder, then open http://localhost:8080
three.js (jsDelivr) and the fonts (Google Fonts) load from the web.
