MAHJONG TRIPLE SORT 1.4
=================

A lightweight, original shelf-matching puzzle designed for AMOLED displays.

PLAY
On Windows, double-click Start_Mahjong_Triple_Sort.bat (Python 3 required).
It launches a local server and opens http://localhost:8091/ in your browser.
Keep its terminal open while playing; press Ctrl+C to stop the server.
Alternatively, open index.html directly to play locally on a desktop. Tap one tile and
then an empty slot on another shelf, or drag between shelves. Tiles visibly
travel to their destination; dragging follows the pointer until release. Three matching
tiles on a shelf clear automatically. When a shelf is empty the next layer
appears. The small stacks preview the next layer and show actual tile backs
underneath. Undo restores previous moves.
Hints follow the guaranteed solution when you are on its path; otherwise they
are heuristic suggestions. New randomly seeded puzzles are solvable at the
start, but your own moves can create dead ends. Undo or restart to recover.

INSTALL AS A PWA (INCLUDING iPHONE)
All files in this archive belong in ONE directory. No subfolders. Python 3 is required only for the Windows localhost launcher.
1. Extract all ZIP files into a single folder.
2. For installation, host that folder over HTTPS (or localhost on desktop).
   Opening a file:// URL supports local desktop gameplay but not PWA installation.
   On Windows, double-click Start_Mahjong_Triple_Sort.bat to launch the game.
   Or run python serve_local.py from the extracted folder.
3. On iPhone, open the HTTPS URL in Safari, tap Share, Add to Home Screen,
   and open the added icon. On Chrome/Edge/Android, use Install app or
   Add to Home screen from the browser menu if offered.
4. Wait for "Offline ready". The app caches all required game files once.
   Internet is not needed after a successful cache install, subject to the
   operating system/browser retaining the stored files.

BATTERY AND PRIVACY
True #000000 background; dark tile surfaces; no canvas, continuous animation,
audio, analytics, ads, external fonts or network assets. The always-visible
elapsed timer pauses when the page is hidden, while confirmation dialogs are
open, and after level completion. Progress is stored on-device via
localStorage; clearing browser/site data removes it. Actual battery impact
depends on hardware, screen brightness, browser and system settings.

Use the + button to start a fresh game. It asks for confirmation before
replacing your current puzzle. Restart resets the same puzzle and its time.

There is one difficulty: 15 shelves in a 3-by-5 grid, with the center shelf
empty at the beginning. Every new puzzle has a mixture of one, two and three
tiles per shelf and per hidden layer. Tiles are dealt from a shuffled deck
for every layer, with unique unordered combinations on all shelves holding
two or three tiles. Shelf occupancy patterns, slot positions and stack depths
are randomized. Existing older puzzles keep their original generator on restart;
new games and levels use the varied generator. Level completion
unlocks a fresh puzzle. No payment, account or subscription is required.
