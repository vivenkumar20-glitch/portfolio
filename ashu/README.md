# Ashu: A Curious Mind, An Ongoing Adventure

A pixel-art autumn portfolio built with React, TypeScript, Vite and Canvas.

## Run it

Needs Node 22.18 or newer.

    npm install
    npm run dev           # local preview while editing
    npm run build         # website in dist/
    npm run build:single  # one self-contained HTML file in dist-single/

## Fill in the real details

All the words are in `src/content/portfolio.ts`.

- Entries with `sample: true` show a "Sample" tag. Replace the text, then remove `sample`.
- `profile.contact` takes `email`, `github` and `linkedin`. Empty ones read "Not linked yet".
- Each project takes `repo` and `demo` links.
- The four finished quests are the portfolio itself and the three toys inside it.
  Keep them only if Ashu is happy to present them as his or her own projects.
- To add a project screenshot, put the image in `src/assets/shots/`, then import it in
  `src/components/panels.tsx` and add it to `SHOTS`.

## Put it on GitHub Pages

1. Create a repository and push this folder to its `main` branch.
2. In the repository, open Settings, then Pages, and set Source to "GitHub Actions".
3. The workflow in `.github/workflows/deploy.yml` builds and publishes on each push.

## Where things are

| Folder | Contents |
| --- | --- |
| `src/art` | Pixel rasteriser and every tree, building, sprite and logo, drawn in code |
| `src/scenes` | The title screen, valley map, rooms and summit |
| `src/components` | Stage, menus, dialogue box, panels and the three toys |
| `scripts` | Builds the sprite sheet and button frames; `preview.ts` renders a scene to PNG |

## Art and fonts

The pixel art and sprites were made for this project, with no stock images.
Fonts come from the Fontsource packages under the SIL Open Font License 1.1:
Press Start 2P, Pixelify Sans and Atkinson Hyperlegible. Each licence is in
`licenses/`.
