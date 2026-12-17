# Spare Brain review-access INDEX

Source: jamesroy2584-max/spare-brain, branch main, commit 24c92a029b1e0ca35facbef448259e78d9a2147e ("Update from next-move-source v301").
App version: APP_VER "Dec 12, 2026 (301)", service worker nm-v301. GitHub Pages serves this commit. The mynextmove.pplx.app copy differs only in the app's own URL inside index.html and app.js. The user's phone copy is not verified.

## How to read
- Every first-party text file (81 files) is split into chunks of at most 9,800 bytes, at line ends. Chunks contain only file content, with no headers. Join a file's chunks in number order, with nothing between them, to rebuild it exactly. Every file was checked against its SHA-256 after rebuilding.
- One exception: sw.js line 4 (the image list) is 13,979 bytes on a single line. It is split after a comma into 2 pieces (chunks sw_js_002 and sw_js_003; sw_js_001 is lines 1-3). Joining them still rebuilds the file exactly.
- app.js and food.js chunks sit directly in review-access/ (made earlier, same commit, same method). All other chunks are in review-access/chunks/. Chunk names: the original path with / replaced by __ and . replaced by _, then _NNN.txt.
- Small files are chunked too, as a single chunk each, so every file can be read the same way.
- MANIFEST.md is the earlier app.js/food.js manifest. It is still accurate.

## Index parts
- INDEX_files_NN.md: each source file's path, size, line count, SHA-256, and its ordered chunks with line ranges.
- EXCLUDED_NN.md: binary files that were not chunked, with size and SHA-256.
- NAVIGATION.md: where key features live in the code.

Index has 4 file parts (INDEX_files_01.md to INDEX_files_04.md) and 10 excluded-file parts (EXCLUDED_01.md to EXCLUDED_10.md).

## Excluded (binary, not reviewable as text)
- 804 .webp and 8 .png images (guide pictures, exercise flip-book frames, icons). They affect what users see, not the app's logic.
- 3 .woff2 font files.
- These are full-size originals on main; they are not copied into review-access.

## Also included
- review-access/tests_from_next-move-source/: the existing Playwright test scripts and README, taken unchanged from the development repo jamesroy2584-max/next-move-source (commit 3814ed69146d3be6192999b8bb449fffcf2dd912, v301). That repo is private, and these tests are not on main here. All are under 9,800 bytes. They use synthetic data. One test image, mole.jpg, was left out because it is binary.

## Not included
- No credentials beyond what main already contains. food.js and share.js contain two public client-side keys, exactly as on main (USDA api.data.gov key; Supabase publishable key).
- No personal backups and no user health records.
- No Supabase server-side schema, RLS policies, or functions. They are not in any repository; they exist only in the Supabase dashboard (used only by the old shared list, share.js).
- No package.json or lockfile: the app has no build step and no dependencies.

