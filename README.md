# Arcadian Builders LLC

This is a static website. Open `index.html` for a local preview, or run
`python -m http.server 8000 --bind 127.0.0.1` from this directory and visit
[localhost](http://127.0.0.1:8000/). The site needs no build step.

## Editing the site

- Edit the service descriptions, process, contact links, and search metadata in
  `index.html`. Keep the phone number and email in the structured data in sync
  with the visible links.
- The project gallery uses Arcadian’s photos. Original media stays in `media/`.
  The smaller WebP covers in `assets/covers/` load on the page. The viewer loads
  the corresponding photos from `assets/projects/` when someone opens an album.
- To add an album, copy a project link in `index.html`, give it a unique
  `data-project` key, and update the cover, title, and full-size link. Add its
  captions to `albums` in `script.js`. The viewer pairs the first caption with
  `assets/projects/<key>-1.webp`, the second with `<key>-2.webp`, and so on.
  Update the total in the gallery button.
- The three `assets/oregon-*.webp` banners and `assets/home-sketch.webp` are
  AI-generated design illustrations. Keep these separate from project photos.
- DM Sans and Newsreader are hosted locally with their licenses in
  `assets/fonts/`. Keep `CNAME` at the site root for the custom domain.
