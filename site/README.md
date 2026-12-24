# Portfolio (v2): the Ames room

A static site, no build step. GitHub Actions uploads this folder to GitHub Pages as it is.

- `content.js`: every word on the site, and the notes behind "Ask this portfolio".
- `room.js`, `props.js`, `themes.js`: the 3D room, the objects in it and their colours.
- `widgets.js`, `gyaan.js`, `more.js`, `audio.js`: the interactive demos.
- `wallpaper/`: the live wallpaper maker on the Landscapes page. Uses no AI and no keys. Add saved scene files to `wallpaper/scenes.json` to ship them with the site.
- `Parv_Nangalia_Resume.pdf`: replace this file, same name, to update the resume button.

Preview: `python3 -m http.server 8080` in this folder, then open http://localhost:8080
three.js (jsDelivr) and the fonts (Google Fonts) load from the web.

## Publishing

Pushing a branch only saves work. The website changes when the `live` tag moves:

```
git push origin v2
git tag -f live && git push -f origin live
```

To go back, put the tag on an older commit: `git tag -f live <commit>`, then push the tag again.
