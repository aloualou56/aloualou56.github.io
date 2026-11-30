# Personal site

Plain HTML, CSS and JavaScript. No build step and no dependencies, so you can open `index.html` in a browser to preview it.

## Files

- `index.html`: the whole site (styles, content and script).
- `terminal.js`: the drop-down terminal.
- `og.jpg`, `tools/og.html`, `tools/make-og.mjs`: the link-preview image and the template and script that make it.
- `assets/`: screenshots and photos.
- `play/nebula-web.html`: the original single-file web edition of Nebula Requiem, copied from its repository. The "play in browser" button on its card opens this page.
- `assets/aegis/cover.jpg`: a screenshot of the live Aegis game. `assets/rogic-esp/cover.jpg`: the 3D render of the carrier PCB v1.4 from the rogic_to_esp repository.
- `rogic/index.html`: the screenshots page of Rogic Reworked. The "screenshots" link on its card (the `shots` field in `PROJECTS`) opens it. The images and their English and Greek captions are in the `SECTIONS` list at the top of its script, and the images themselves are in `assets/rogic/`, the same ones as in the repository's `docs/screenshots`, plus `cover.jpg` for the card.

## Edit

- **Projects:** change the `PROJECTS` list at the top of the `<script>` in `index.html`. The cards, the filter counts, the timeline and the numbers in the hero are all built from it. Set `visibility: "private"` to show a lock and no link. When you add or remove a project, also check the tools list (`STACK`), the three cards in the About section (`like_games`, `like_web`, `like_hw`) and the project counts written in the HTML and in `EL.lead` and `EL.v_code`. The counts are replaced by the real numbers when the page loads, but the written ones are what a visitor without JavaScript sees.
- **Dates:** each project has `started` and `updated` ("YYYY-MM"). They come from each repository's first and latest commit on GitHub, so correct them if a project was really started earlier.
- **Greek:** texts that exist in both languages are written `L("English", "Ελληνικά")`. The Greek for the fixed parts of the page is in the `EL` object, and the English for those parts is in the HTML itself. The site opens in English, remembers the choice from the EN/ΕΛ button, and `…/#el` or `…/#en` opens a specific language. The Greek is written without masculine or feminine forms ("σπουδάζω", "διδάσκω"), so it works for any reader.
- **Headline words:** the words the "I build…" headline types are in `HEADLINE`, one list per language. Keep each word under 18 characters so the line never wraps. Visitors who prefer reduced motion see a plain sentence instead.
- **Email:** the addresses are in the "mail --project" section of `index.html` (two `mailto:` links). A plain address on a public page can be picked up by spam bots.
- **Distinctions:** the `AWARDS` list in the same script, newest first. Each entry has a `when` ("YYYY-MM", or "YYYY" when the month is unknown) that places it in the timeline with a ★, a `rank` (the big mark on the left), a `rankNote`, a `date`, a `title`, a `role`, a `text` and optional `links`; `top: true` gives it the highlighted border. A project with an `award` field gets a badge on its card that links to this section. The short summary in the hero (`v_awards`) and the `<noscript>` line in the section are written by hand, so update them too.
- **Tools list:** edit `STACK` in the same script.
- **Images:** `assets/`. The Nebula Requiem screenshots come from that repository's `docs/media`.
- **Terminal:** `terminal.js` is the drop-down terminal. It opens with `~` (or `` ` ``), the `>_` button in the header, or a link to `…/#terminal`. It reads `PROJECTS`, `AWARDS`, `STACK` and `KINDS`, so new projects and awards appear in it by themselves. To add a command, add an entry to `COMMANDS` in `terminal.js`: `name: { help: L("English", "Ελληνικά"), run: (args) => "html" }`. Pass every text through `esc()`, add `hidden: true` for an easter egg, and add `args: () => [...]` to let Tab complete its argument. Its styles are under "the drop-down terminal" in the `<style>` block.
- **Link preview:** the `og:` tags in `<head>` and `og.jpg` (1200×630) are what Instagram, Viber, Discord, Messenger and LinkedIn show when someone shares the link. To change the image, edit `tools/og.html` and run `node tools/make-og.mjs` (you only need to install Playwright the first time: `npm i -D playwright && npx playwright install chromium`). Apps cache previews, so a new image can take a while to appear. Facebook's Sharing Debugger can refresh it.
- **Colors and fonts:** the tokens at the top of the `<style>` block. The page follows the visitor's light or dark setting, and the button in the header overrides it.

## Publish on GitHub Pages

1. Create a public repository named `aloualou56.github.io`.
2. Push these files to its `main` branch.
3. In the repository, open Settings, then Pages, and choose "Deploy from a branch" with `main` and `/ (root)`.
4. The site appears at https://aloualou56.github.io within a minute or two.

Then add that address to the Website field on your GitHub profile and link it from your profile README.
