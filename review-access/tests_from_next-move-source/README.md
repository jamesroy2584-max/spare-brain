# Next Move tests

Playwright scripts. Each prints PASS or FAIL and exits non-zero on failure.

1. Serve the app: `cd public && python3 -m http.server 8777`
2. Make the screenshot folder: `mkdir -p /tmp/wq3`
3. Run all: `cd tests && for t in *.cjs; do [ "$t" = live51.cjs ] || timeout 150 node $t >/dev/null 2>&1 || echo FAIL $t; done`

`live51.cjs` checks the published site; copy it and swap the version number to check a new publish.
Scripts expect Playwright at `/home/user/node_modules/playwright`.
- fig.cjs: every exercise has an animated figure, pause works, reduced motion shows still steps. fig-sheet.html + fgshot.cjs: contact sheet of all key poses (copy the sheet into public/ to run).
- strk.cjs: everyday numbness notes go to the relapse check; sudden, one-sided, face, speech, or vision notes still bring up the stroke check.
- toys.cjs: fidget toy links (#click #wrap #bubble #tap #toys), toy page, copy link, fidget-break task auto-checks, brief/guide/search/More entry points, manifest shortcuts. toyshot.cjs: phone screenshots.
- t2.cjs: calm toys (fake clock). Box breathing phases and rounds, focus light catches, spinner flick and decay, rock garden rake/stone drag, away-time shifts (leaves, rolled stones, night marks), tidy → settled + streak, night pixel mode, fidget-break task via breathing, new hash links. t2shot.cjs: phone screenshots.
- gn.cjs: rock garden nudge on Today (shows after shift, skip for today, clears after tending, hidden when trapped or never used)
- isit.cjs: Is it...? triage guides: section, plates, note matching, SOS chest pain, search (v77)
- v78.cjs: pet SOS branch, Health check button, When to call 911 note, mole photo checker (uses mole.jpg)
- mus.cjs: calm toy music: offline render levels per style, picker, persists, follows calm toys, stops on close (v79)
- sb.cjs / sb2.cjs: clicker soundboard: every sound renders and is level-matched, picker, shuffle per pack, surprise me (v80)
- gob.cjs / gobwav.cjs: bubble wrap goblins: screams render and are level-matched, goo, log, odds, off (v81)
- g17.cjs: v82 guide sets render, 26 plates load, guides open
- g18.cjs / g18s.cjs: v83 Home tech guides (13 ids, plates, section, routes, phone screenshot).
- cr.cjs: Bubble Crawl RPG flow
- spk.cjs: spinner designs picker
- spsnd.cjs: spinner sound levels
- ach.cjs: Bubble Crawl achievements
- hol.cjs: holiday visitors (season windows, log, off switch, holiday boss)
- vis.cjs: visitor art sheet and sound levels
- nav.cjs: v87 tabs, header Back, swipe-back steps (dialog, check-in, exercise, stack, root toast)
- pain.cjs: v88 DVPRS-style pain scale in check-in, plan note, pain check, Exercise banner, doctor summary
- trk.cjs: v89 opt-in trackers, yes/no follow-ups, list link, patterns, doctor summary
- mood.cjs: mood and stress trackers (v90)
- sleep.cjs: sleep quality rating tracker (v91)
- slpmerge.cjs: quick-log sleep ratings feed health history patterns (v92)
- crfight.cjs: Bubble Crawl goblins fight back, knockout, off switch, new dungeon panel (v93)
- snack.cjs: Bubble Crawl mid-fight snack heal (v94)
- weak.cjs: Bubble Crawl weak spot, triple damage within 3 pops (v96)
- story.cjs: Bubble Crawl stairwell stories (v97)
- sockq.cjs: Bubble Crawl odd sock quest (v98)
- feudq.cjs: Bubble Crawl sock feud quest (v99)
- hol.cjs: holiday stories for the 4 fan holidays (fake date) (v100)
- holboss.cjs: new holiday bosses on floor 10 (v100)
- hw.cjs: Halloween story with Bramble, Old Mother Murk on even boss floors (v101)
