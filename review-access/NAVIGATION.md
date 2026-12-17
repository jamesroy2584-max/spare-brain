# Spare Brain navigation map (v301, commit 24c92a0)

Labels: [V] verified by reading the code at that line. [A] an assumption or an inferred connection that has not been traced.
Line numbers are original-file lines; use INDEX_files_*.md to find the chunk.

## Tasks
- [V] Task shape and creation: app.js newTask() line 2895. Task editor: openEditor() line 2952. Task screen: vTask() line 2608, bTask() line 2627.
- [V] Complete: app.js complete() line 295. It routes meal and routine tracking to the Quick log via NMT.auto (line 299).
- [V] Skip: app.js skip() line 310 (adds to t.skips and t.log). Snooze: snooze() line 311.
- [V] Routines and rest: routines.js. rest() line 207, unrest() line 213, undo() line 222, tidy() line 183, turnOn() / turnOff() lines 169 / 178, edit() line 348, record() line 195.
- [A] "Taking a break" on the task screen calls the routines rest or snooze paths. Not traced.
- [V] Automatic care: care.js (window.NMCare). run(sr) line 55 creates care from the check-in; tidy() line 50 cleans it up.
- [A] Whether care tidy() or a later "Better" answer can remove a task the user edited is not traced. This is review priority 2.
- [V] Coach: coach.js. Top 3 ranking and stats: app.js stats(t) line 61.
- [V] Navigation and rendering: app.js go() line 451, render() line 332, view table const V line 339.

## Exercise
- [V] Exercise module: fit.js (window.NMFit, wired in app.js line 4014). Set logging: fit.js logSet() line 174.
- [V] Exercise creates linked tasks through H.addLinked / H.hasLinked (fit.js lines 569 and 783; app.js addLinked() line 3988).

## Movement and Quick log
- [V] Quick log: trackers.js. auto() line 140, kindOf() line 139 (task-to-tracker matching; EAT_RE line 138), showPop() line 91, stats() line 230. Log caps LOG_MAX and ANS_MAX at line 14.
- [V] Movement: steps.js (window.NMSteps, wired in app.js line 4040). It reads Quick log crash and flare entries (steps.js line 28).
- [A] Movement does not appear to write to the Quick log itself; no NMT.auto call for movement was found. Not fully traced.

## History, statistics, and medical sharing
- [V] health.js: patterns() line 43, summary() line 68 (doctor summary text), the "at a glance" charts from line 104, and the "For your doctor" section around line 264.
- [V] Daily health check: dailycheck.js. Pain: pain.js. Sleep and can't-sleep: night.js. Period: period.js. Meds: meds.js.
- [A] How each report counts days (days in the window, days with app use, or days with records) has not been traced. This is review priority 3.

## Food
- [V] food.js: calc() line 181 (calories, protein, floors, eligibility), goals() line 207 (the user's own target overrides), add() line 230, unTa() line 226 (food-to-Quick-log link), nextPlan() line 252 (what to do next), sugList() line 272 (portioned ideas from logged foods), sugCard() line 289, vGuide() line 361 (Your numbers), vHome() line 406.
- [V] Meal links: app.js, around the mealAsk and mealOffer code above function toast; trackers.js EAT_RE and EAT_NOT.

## Storage, backup, restore, migrations, and updates
- [V] store.js: localStorage key "nextmove" with a memory-only fallback, and the IndexedDB "wdidn" photos store.
- [V] app.js: state load at lines 20-21 (also reads the old key "wdidn"), save() line 25, doBackup() line 3288, restore handler #m-import around line 2873, erase #m-reset just after it.
- [V] Migrations: there are no versioned migrations. Fix-up functions run on load and after restore: dtFix line 1364, clkFix line 1586. Feature modules also fill in missing fields as they run (for example trackers.js T()).
- [V] Updates: sw.js (cache name VER, CORE files, image cache, nm-redo one-time picture refresh).
- [V] Old shared list (Supabase): share.js, NMSH.init at app.js line 3930. It only runs if S.sh exists.
