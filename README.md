NIXEX7 - MYDRAMALIST LIVE WATCHING WIDGET
========================================

WHAT THIS DOES
- Hosts a responsive dark emerald + gold version of your MyDramaList widget.
- Loads your existing MDL widget feed (widget ID DvJQ2p).
- Refreshes the page every 30 minutes so the MDL feed is requested again.
- Links viewers to your public Watching list.

IMPORTANT LIMITATIONS
- The 30-minute refresh reloads the MDL widget script; it does not force MyDramaList to update its own data sooner.
- The MyDramaList widget feed must remain publicly accessible and work on external websites.
- MyDramaList may strip iframe tags from Biography fields. If it does, use the hosted page URL as a normal biography link instead.
- No MDL API key or password is included in these files. Do not put private credentials in public HTML.

PUBLISHING
This repository is intended for GitHub Pages. In the repository, open Settings > Pages, choose "Deploy from a branch", select branch "main" and folder "/ (root)", then Save.
Once Pages is enabled, the site URL is:
https://nixex7.github.io/mdl-live-widget/

MYDRAMALIST BIOGRAPHY EMBED
The iframe snippet is in mdl-embed.html. If MyDramaList does not accept iframe HTML, use this normal link:
https://nixex7.github.io/mdl-live-widget/

FILES
- index.html: hosted live widget page
- mdl-embed.html: biography iframe snippet
- .nojekyll: GitHub Pages helper file
