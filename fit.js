/* Spare Brain: Move. Exercise library by category, with set and rep tracking, a rep pacer, hold timer, and rest timer.
   Everything stays on the device. Uses helpers from app.js at runtime. Not medical advice. */
window.NMFit = function (H) {
"use strict";
const { $, $$, esc, uid, isoOff, save, render, toast } = H;

const FCAT = [
  ["seat", "Seated & adaptive", "Chair, bed, or wheelchair. Good for bad days and low energy."],
  ["bal", "Balance", "Fewer falls. Always next to a counter, with a chair behind you."],
  ["body", "Bodyweight", "No gear. Wall and counter versions first."],
  ["sh", "Shoulders & wall moves", "Gentle shoulder and upper back movement at a wall, table or counter."],
  ["kb", "Kettlebell", "Start lighter than you think. Form first, weight later."],
  ["band", "Bands", "Light, cheap, and kind to joints. Most work sitting down."],
  ["yoga", "Yoga & stretch", "Slow holds. Stretch to mild pull, never pain."],
  ["cardio", "Easy cardio", "Get the heart going without the heat. Short bouts count."],
  ["pt", "Lying down (physical therapy style)", "Common physical therapy home moves. All lying down, and a firm bed works. If your PT gave you a sheet, their numbers win."],
];
const POS = { seat: "Seated", stand: "Standing", bed: "Bed or floor", floor: "Floor" };
// [id, cat, name, type, sets, amount, position, steps, easier, watch]
// type: r = reps, rs = reps each side, h = hold seconds, hs = hold seconds each side
const EX = [
  ["smarch", "seat", "Seated march", "r", 2, 20, "seat", "Sit tall near the front of the chair. Lift one knee, then the other. Count each lift.", "Smaller lifts, or hold the seat.", ""],
  ["slegext", "seat", "Seated leg lift", "rs", 2, 10, "seat", "Sit tall. Straighten one knee until the leg is level, hold a second, lower slowly.", "Lift partway.", ""],
  ["sarm", "seat", "Overhead arm raise", "r", 2, 10, "seat", "Feet flat. Raise both arms out front and up over your head, then lower slowly.", "Raise to shoulder height only.", "Stop short of any shoulder pinch."],
  ["spunch", "seat", "Seated punches", "r", 2, 20, "seat", "Sit tall, fists at your chest. Punch forward, alternating arms. Count each punch.", "Slow it down.", ""],
  ["scatcow", "seat", "Seated cat-cow", "r", 2, 8, "seat", "Hands on knees. Breathe in and arch, chest forward. Breathe out and round your back.", "Smaller range.", ""],
  ["sankle", "seat", "Ankle circles", "rs", 1, 10, "seat", "Lift one foot a little. Draw slow circles with your toes, then switch direction halfway.", "Rest your heel on the floor.", ""],
  ["shand", "seat", "Hand squeeze", "rs", 2, 12, "seat", "Squeeze a soft ball or rolled towel for 2 seconds, then open your hand wide.", "Use a softer ball.", "Optional. If your hands are sore from gripping a phone, mouse or controller, this repeats the gripping. Pick an opening or gliding move first."],
  ["sroll", "seat", "Shoulder rolls", "r", 2, 10, "seat", "Lift shoulders toward your ears, roll them back and down. Slow.", "", ""],
  ["slean", "seat", "Seated lean-back", "h", 3, 10, "seat", "Sit near the front, arms crossed. Lean back a few inches with a straight back and hold.", "Lean back less, or keep hands on the seat.", ""],
  ["sdip", "seat", "Chair push-up", "r", 2, 5, "seat", "Hands on sturdy armrests. Press down to lift your weight a little, then lower slowly.", "Take only some of your weight.", "Skip if your shoulders or wrists hurt."],
  ["shover", "seat", "Seated hover", "r", 2, 5, "seat", "Scoot to the front of the chair, feet back a little. Lean forward and lift your seat an inch, hold a second, sit softly.", "Just lean forward and press your feet down.", "Chair against a wall so it can't slide."],
  ["stoe", "seat", "Toe raise", "r", 2, 10, "seat", "Heels on the floor. Lift your toes and the front of your feet as high as you can, lower slowly.", "One foot at a time.", ""],
  ["sheel", "seat", "Seated heel raise", "r", 2, 10, "seat", "Feet flat. Press through the balls of your feet to lift your heels, lower slowly. Hands on knees adds weight.", "", ""],
  ["spalm", "seat", "Palm press", "h", 2, 10, "seat", "Palms together at chest height, elbows out. Press hard and keep breathing.", "Press lighter.", "Don't hold your breath."],
  ["sknee", "seat", "Knee squeeze", "h", 2, 10, "seat", "Pillow or folded towel between your knees. Squeeze and hold, then relax.", "Squeeze lighter.", ""],
  ["sblade", "seat", "Shoulder blade squeeze", "r", 2, 8, "seat", "Sit tall, arms bent at your sides. Pull your elbows back and squeeze your shoulder blades together for 2 seconds.", "", ""],
  ["spress", "seat", "Seated arm press", "r", 2, 8, "seat", "Hands at shoulders, holding water bottles or nothing. Press straight up, lower slowly.", "No bottles, or press to the front.", "Stop short of any shoulder pinch."],
  ["heelslide", "seat", "Heel slides", "rs", 2, 10, "bed", "Lie on your back. Slide one heel toward your seat, then slide it back out.", "Shorter slides.", ""],
  ["bstand", "bal", "Feet-together stand", "h", 3, 20, "stand", "Hands on the counter. Feet together, stand tall. Lighten your grip if you're steady.", "Feet a little apart.", "Counter in front, chair behind. Cane or a person nearby."],
  ["bone", "bal", "One-foot stand", "hs", 2, 10, "stand", "Hold the counter. Lift one foot a few inches and hold.", "Toe touch the floor.", "Counter in front, chair behind."],
  ["bheel", "bal", "Heel-to-toe walk", "r", 2, 10, "stand", "Along the counter, step so your heel touches the toes of the other foot. Count steps.", "Small gap between feet.", "One hand on the counter the whole way."],
  ["bside", "bal", "Side leg raise", "rs", 2, 10, "stand", "Hold a chair back. Lift one leg out to the side, toes forward. Lower slowly.", "Lift lower.", "Keep your trunk upright."],
  ["bback", "bal", "Back leg raise", "rs", 2, 10, "stand", "Hold a chair back. Lift one leg straight back without bending the knee or leaning forward.", "Lift lower.", ""],
  ["bshift", "bal", "Weight shifts", "r", 2, 10, "stand", "Feet hip-width, hands on the counter. Shift your weight to one foot, pause, then the other.", "", ""],
  ["btandem", "bal", "Tandem stand", "hs", 2, 15, "stand", "Hold the counter. One foot right in front of the other, heel to toe. Hold, then switch.", "Stagger the feet a little.", "Counter in front, chair behind."],
  ["wallpush", "body", "Wall push-up", "r", 2, 10, "stand", "Hands on the wall at shoulder height. Bend your elbows to lean in, then push back.", "Stand closer to the wall.", ""],
  ["cpush", "body", "Counter push-up", "r", 3, 8, "stand", "Hands on a sturdy counter. Body straight, lower your chest toward it, push back.", "Wall push-up.", ""],
  ["pushup", "body", "Push-up", "r", 3, 8, "floor", "Hands under shoulders, body straight. Lower until your chest is close, push up.", "Knees down, or counter push-up.", ""],
  ["sit2stand", "body", "Sit-to-stand", "r", 3, 10, "stand", "Sit on a sturdy chair. Lean forward, stand up, then sit back down slowly.", "Push off the armrests.", "Chair against a wall so it can't slide."],
  ["squat", "body", "Squat", "r", 3, 10, "stand", "Hold the counter. Sit your hips back and down like there's a chair, then stand.", "Sit-to-stand.", ""],
  ["split", "body", "Split squat", "rs", 2, 8, "stand", "Hold a chair back. One foot forward, one back. Lower your back knee a little, then rise.", "Shorter range.", ""],
  ["bridge", "body", "Glute bridge", "r", 3, 10, "bed", "On your back, knees bent, feet flat. Squeeze your seat and lift your hips. Lower slowly.", "Lift partway.", "Works on a firm bed."],
  ["calf", "body", "Calf raise", "r", 2, 12, "stand", "Hold the counter. Rise up onto your toes, pause, lower slowly.", "Seated: lift heels from a chair.", ""],
  ["stepup", "body", "Step-up", "rs", 2, 8, "stand", "Bottom stair, hand on the rail. Step up with one foot, bring the other up, step down.", "Lower step.", "Hold the rail every time."],
  ["plank", "body", "Plank", "h", 3, 20, "floor", "Forearms down, body straight from head to heels. Breathe and hold.", "Knees down, or hands on a counter.", ""],
  ["deadbug", "body", "Dead bug", "rs", 2, 6, "bed", "On your back, arms up, knees bent in the air. Slowly lower the opposite arm and leg, return.", "Move legs only.", "Keep your low back down."],
  ["kbdead", "kb", "Kettlebell deadlift", "r", 3, 8, "stand", "Bell between your feet. Push hips back with a flat back, grab it, stand by driving hips forward.", "Set the bell on a step so you bend less.", "If your back rounds, it's too heavy."],
  ["kbgob", "kb", "Goblet squat", "r", 3, 8, "stand", "Hold the bell by the horns at your chest. Sit down between your heels, then stand.", "Squat to a chair.", ""],
  ["kbswing", "kb", "Two-hand swing", "r", 3, 10, "stand", "Hike the bell back between your legs, then snap your hips forward to float it to chest height.", "Deadlifts until the hinge feels easy.", "It's a hip move, not an arm lift. Clear space around you."],
  ["kbrow", "kb", "One-arm row", "rs", 3, 8, "stand", "One hand on a chair or bench, flat back. Pull the bell to your hip, lower slowly.", "Lighter bell.", ""],
  ["kbpress", "kb", "Overhead press", "rs", 3, 6, "stand", "Bell at your shoulder, wrist straight. Press straight up, lower with control.", "Seated press.", "Skip if overhead hurts."],
  ["kbspress", "kb", "Seated press", "rs", 3, 8, "seat", "Sit tall with the bell at your shoulder. Press up, lower slowly.", "Press partway.", ""],
  ["kbcurl", "kb", "Kettlebell curl", "r", 3, 10, "seat", "Sit tall. Hold the bell with one hand on each side of the handle, bell hanging below your hands. Start just above your lap, elbows at your sides. Curl it to your chest, lower slowly.", "Lighter bell.", ""],
  ["kbhold", "kb", "Suitcase hold", "hs", 3, 30, "stand", "Hold the bell at your side like a suitcase. Stand tall without leaning. Walk only if steady.", "Lighter bell, standing still.", "Keep your cane hand free if you need it."],
  ["kbhalo", "kb", "Halo", "r", 2, 6, "seat", "Hold the bell upside down by the horns. Circle it slowly around your head. Alternate directions.", "Lighter bell.", ""],
  ["bdrow", "band", "Band row", "r", 3, 12, "seat", "Band around your feet or a closed door. Pull handles to your ribs, squeeze shoulder blades.", "Lighter band.", ""],
  ["bdpull", "band", "Pull-apart", "r", 3, 12, "seat", "Arms out front, band in both hands. Pull it apart to your chest, return slowly.", "Hands farther apart.", ""],
  ["bdpress", "band", "Band chest press", "r", 3, 10, "seat", "Band behind your back, ends in each hand. Press forward, return slowly.", "Lighter band.", ""],
  ["bdcurl", "band", "Band curl", "r", 3, 12, "seat", "Sit tall with the middle of the band flat under both feet and one end in each hand, arms down. Keep your elbows at your sides. Curl your hands to your shoulders, lower slowly. Standing works too.", "", ""],
  ["bdleg", "band", "Band leg press", "rs", 2, 10, "seat", "Sit tall. Put the middle of the band under the middle of one foot and hold both ends at your waist. Start with that knee bent and lifted, then push the foot out until the leg is almost straight. Bend back slowly.", "", ""],
  ["bdside", "band", "Band side step", "r", 2, 10, "stand", "Loop around your legs above the knees. Small steps sideways along the counter.", "No band.", "Hold the counter."],
  ["bander", "band", "Band shoulder outward turn", "rs", 3, 8, "stand", "Loop the band on a doorknob or something that won't move. Stand side-on and hold it in the far hand, elbow bent and tucked at your side. Turn your forearm outward slowly, then return slowly.", "Lighter band, or a smaller turn.", "It shouldn't hurt while you do it. Keep the elbow at your side."],
  ["monster", "band", "Monster walk", "r", 2, 10, "stand", "Loop around your legs just above the knees. Bend your knees a little and stay there. Step forward and out on a diagonal with one foot, then the other. Count each step.", "Smaller steps, or a lighter band. Keep the band above the knees, not lower.", "Keep some tension in the band and don't let your knees fall inward. Walk beside a counter if you need a hand on something."],
  // Shoulder and wall moves. Sources and limits are in INFO below.
  ["wallang", "sh", "Back-to-wall angels", "r", 2, 8, "stand", "Stand with your back on the wall, feet where they feel steady. Rest the backs of your hands and arms on the wall, hands about head height. Slide them up toward the ceiling, then slowly back down.", "Slide only partway.", "Keep your shoulders low, no shrugging."],
  ["wallslide", "sh", "Facing-wall slide", "r", 2, 8, "stand", "Face the wall. Put the little-finger edge of both hands on it at about shoulder height, thumbs toward you. Push gently and slide up and slightly outward. Come back down, still pushing lightly.", "Slide a shorter way. A cloth under your hands can help them glide.", "Don't force it. Your palms don't go flat on the wall."],
  ["tabslide", "sh", "Supported table slide", "r", 2, 8, "seat", "Sit in front of a table with both hands on a towel. Lean forward and slide both hands away from you, then slowly slide back.", "Slide a shorter way.", "Go as far as you can without hiking your shoulders up."],
  ["pend", "sh", "Shoulder pendulum", "rs", 2, 10, "stand", "Lean forward with one hand on a counter or table. Let the other arm hang loose. Swing it gently forward and back, then side to side, then in circles.", "Smaller swings. Bigger circles are harder.", "Don't round your back or lock your knees."],
  ["isoer", "sh", "Still wall press, outward", "hs", 2, 10, "stand", "Stand side-on to a wall. Keep your upper arm at your side and your elbow bent at a right angle. Press the back of your hand into the wall. Nothing moves.", "Press more lightly, or do it sitting beside the wall.", "Your elbow stays at your side."],
  ["wpass", "bal", "One-leg stand with ball pass", "hs", 2, 10, "stand", "Stand next to a counter or in a corner, in flat shoes that grip. Lift one foot, clear of the other leg. Pass a light ball or object slowly around your waist, hand to hand. Look straight ahead. Change direction next time.", "", "Keep the standing knee soft and don't look down. The source says to stay with a supported one-leg stand, and ask a physical therapist first, if you fell in the past year, feel unsteady, have low bone density, or take medicine that makes you drowsy or dizzy. A counter nearby isn't support while both hands are busy."],
  ["catcow", "yoga", "Cat-cow", "r", 2, 8, "floor", "On hands and knees. Breathe in and drop your belly. Breathe out and round your back.", "Seated cat-cow.", ""],
  ["child", "yoga", "Child's pose", "h", 1, 30, "floor", "Knees wide, sit back toward your heels, arms forward. Breathe.", "Pillow under your hips or chest.", ""],
  ["downdog", "yoga", "Down dog", "h", 3, 20, "floor", "From hands and knees, lift your hips up and back. Knees can stay bent.", "Hands on a counter instead.", ""],
  ["mountain", "yoga", "Mountain pose", "h", 1, 30, "stand", "Feet hip-width, weight even, arms by your sides. Stand tall and breathe.", "Hand on the counter.", ""],
  ["warrior", "yoga", "Warrior two", "hs", 2, 20, "stand", "Wide stance, front knee bent over the ankle, arms out long. Hold, then switch.", "Hand on a chair back.", ""],
  ["cobra", "yoga", "Low cobra", "h", 3, 15, "floor", "Lie face down, hands by your ribs. Lift your chest a little using your back.", "Forearms down.", ""],
  ["ham", "yoga", "Hamstring stretch", "hs", 1, 30, "seat", "Sit on the chair edge, one leg straight, heel down. Lean forward with a straight back.", "Lean less.", ""],
  ["fig4", "yoga", "Figure-four stretch", "hs", 1, 30, "seat", "Sit tall, ankle on the other knee. Lean forward gently until you feel the hip.", "Ankle lower on the shin.", ""],
  ["chest", "yoga", "Doorway chest stretch", "h", 2, 20, "stand", "Forearms on the door frame, elbows at shoulder height. Step forward until the chest opens.", "One arm at a time.", ""],
  ["neck", "yoga", "Neck side stretch", "hs", 1, 20, "seat", "Sit tall. Tip your ear toward your shoulder. Don't lift the shoulder.", "", "Gentle. Never roll the neck hard."],
  ["sfold", "yoga", "Seated forward fold", "h", 1, 20, "seat", "Sit on the chair edge, feet flat. Breathe out and fold forward from your hips, hands sliding down your shins.", "Hands on your knees.", "Come up slowly. Sit a moment if you feel dizzy."],
  ["sbend", "yoga", "Seated side bend", "hs", 1, 15, "seat", "Sit tall. Reach one arm up and over, leaning gently to the other side. Breathe.", "Hand on your head instead of reaching.", ""],
  ["twist", "yoga", "Seated twist", "hs", 1, 20, "seat", "Sit tall. Turn from your waist, hand on the chair back. Hips stay still.", "Smaller turn.", ""],
  ["cmarch", "cardio", "March in place", "h", 3, 60, "stand", "Hold the counter and march, lifting knees to a comfy height. Swing your free arm.", "Seated march.", "Fan on, cold water close."],
  ["cside", "cardio", "Side steps", "h", 2, 60, "stand", "Step side to side along the counter, arms swinging.", "Smaller steps.", ""],
  ["cbox", "cardio", "Seated boxing", "h", 3, 45, "seat", "Quick punches forward, up, and across. Keep moving the whole time.", "Slower punches.", ""],
  ["carms", "cardio", "Arm circles", "h", 2, 30, "seat", "Arms out to the sides. Small circles forward, then backward.", "Smaller circles.", ""],
  // v187: common PT home-program moves. Slow, small, controlled. Bed is fine.
  ["pbreath", "pt", "Belly breathing", "h", 1, 180, "bed", "On your back, knees bent. One hand on your chest, one on your belly. Breathe in slowly and let your belly and lower ribs rise. Breathe out slowly. Chest hand stays still.", "Prop your head and knees on pillows, or do it sitting.", "Slow and easy. Stop if you get lightheaded."],
  ["reach", "yoga", "Full-body reach", "r", 1, 3, "bed", "On your back. Sweep both arms up overhead along the bed. Reach long through your fingers and toes while you breathe in, then relax.", "Arms only partway up.", "Stop short of any shoulder pinch."],
  ["kneechest", "yoga", "Knee to chest", "hs", 1, 15, "bed", "On your back, knees bent. Hug one knee gently toward your chest. The other leg rests long, or bent if that is comfier. Breathe slowly.", "Hold behind the thigh, or use a towel around it.", "Gentle. Ease off if your back or hip pinches."],
  ["kneerock", "yoga", "Knee rocks", "r", 1, 10, "bed", "On your back, knees bent and together, feet flat, arms out. Let both knees tip slowly to one side, then the other. Shoulders stay down.", "Smaller rocks.", "Only as far as feels easy."],
  ["clam", "pt", "Clamshell", "rs", 3, 10, "bed", "Lie on your side, hips and knees a little bent, feet together. Squeeze your seat to lift your top knee, pause, lower slowly.", "Lift the knee only partway.", "Hips stay stacked. Don't roll backward."],
  ["sideer", "pt", "Side-lying hip rotation", "rs", 3, 10, "bed", "Lie on your side. Slide the bottom knee forward so that hip and knee are both bent to about a right angle. Rest the top leg straight behind it. Keep the bottom knee and thigh down, squeeze your seat, and lift only the bottom foot toward the ceiling. Pause, lower slowly.", "Smaller lift.", "Thigh stays on the bed. Move slowly."],
  ["sideab", "pt", "Side-lying leg lift", "rs", 2, 8, "bed", "Lie on your side, bottom knee bent for balance, top leg straight. Lift the top leg a little, toes pointing forward, then lower slowly.", "Lift only a few inches.", "Don't roll back or let the toes turn up."],
  ["pretract", "pt", "Face-down shoulder blade squeeze", "r", 3, 10, "bed", "Lie face down, forehead on a towel roll, arms by your sides, palms down. Squeeze your shoulder blades toward your spine, pause, relax.", "Shorter squeeze.", "Arms stay resting down. No shrugging."],
  ["proneY", "pt", "Face-down Y raise", "r", 3, 10, "bed", "Face down, forehead on a towel roll, arms angled overhead in a Y, thumbs up. Keep elbows straight and lift your arms a few inches. Pause, lower slowly.", "Bend the elbows a little, or lift one arm.", "Lead with the shoulder blades. Neck relaxed."],
  ["proneT", "pt", "Face-down T raise", "r", 3, 10, "bed", "Face down, forehead on a towel roll, arms straight out at shoulder height, palms down. Lift your arms a few inches. Pause, lower slowly.", "Bend the elbows a little, or lift one arm.", "Lead with the shoulder blades. Neck relaxed."],
  ["proneI", "pt", "Face-down I raise", "r", 2, 8, "bed", "Face down, forehead on a towel roll, arms by your sides, palms up. Draw your shoulder blades down and lift your hands a few inches. Pause, lower slowly.", "Smaller lift.", "No shrugging."],
  ["cwalk", "cardio", "Easy walk", "h", 1, 600, "stand", "Walk at a pace where you can still talk. Inside or somewhere cool counts.", "Shorter walk.", "Cane if you use one. Turn back before you're tired."],
  ["curlup", "body", "Curl-up", "r", 3, 10, "bed", "On your back, knees bent, feet flat. Hands on your thighs. Breathe out and curl your head and shoulders up until your hands reach your knees, then lower slowly.", "Smaller curl, hands stay on your thighs.", "Chin off your chest. Stop if your neck or low back complains."],
  ["lunge", "body", "Reverse lunge", "rs", 2, 8, "stand", "Stand tall. Step one foot back and bend both knees until the back knee is a few inches off the floor. Push through the front heel to stand. Switch sides.", "Shallower, or hold a counter (that's the split squat).", "Front knee tracks over your toes. Skip if your knees hurt."],
  ["sideplank", "body", "Side plank", "hs", 2, 15, "floor", "Lie on your side, elbow under your shoulder, knees bent or legs straight. Lift your hips so you're in a straight line and hold. Switch sides.", "Knees bent and on the floor.", "Stop if your shoulder hurts."],
  ["brisk", "cardio", "Brisk walk", "h", 1, 600, "stand", "Walk fast enough that talking takes effort but you can still do it. Swing your arms.", "Easy walk instead.", "Somewhere cool and flat. Turn back before you're tired."],
  ["runwalk", "cardio", "Walk-run intervals", "h", 6, 45, "stand", "Jog easy for the timer, then walk during the rest. A jog is barely faster than a walk; that's fine. Each set is one round.", "Shorter jogs, longer walks. Or brisk walk only.", "Good shoes, flat ground, somewhere cool. Stop for chest pain or dizziness."],
  ["quadset", "pt", "Thigh squeeze, leg straight", "rs", 1, 5, "bed", "On your back, one knee bent, the other leg straight. Pull the toes of the straight leg up. Gently press the back of that knee down by tightening the front of your thigh. Hold for a moment, then relax.", "A lighter squeeze.", "Never force a knee that's stuck. Keep breathing."],
  ["ptilt", "pt", "Pelvic tilts", "r", 1, 5, "bed", "On your back, knees bent, feet flat. Gently flatten your lower back toward the bed by tilting your hips back. Then let it tip the other way so your back arches a little. Go slowly between the two.", "Smaller tilts.", "Small and easy. Your hips stay down."],
  ["abset", "pt", "Light belly tighten", "r", 1, 5, "bed", "On your back, knees bent, feet flat. Gently draw your lower belly up and in. Keep breathing normally for a moment, then let go.", "A lighter squeeze.", "Don't hold your breath, and don't let your back arch."],
  ["fglide", "seat", "Finger tendon glides, four shapes", "rs", 1, 3, "seat", "1. Straight: fingers up. 2. Tabletop: bend only at the big knuckles. 3. Hook: curl your fingertips to the top of your palm. 4. Fist: fold your fingers down to the bottom of your palm. Open up again. That's one.", "Do only the shapes that feel easy.", "Gentle. Don't push fingers with your other hand."],
  ["thumbop", "seat", "Thumb to fingertips", "rs", 1, 3, "seat", "Touch your thumb to the tip of your first finger, then straighten your hand. Do the same with each finger, out to the little one. That's one.", "Reach toward the finger. It doesn't have to touch.", "Light touch, no pinching hard."],
  ["wflex", "seat", "Wrist stretch, palm forward", "hs", 5, 15, "seat", "Hold one arm straight out, elbow not locked. Bend that hand back, like a stop sign. Rest your other hand across the palm and draw it back gently. You may feel it along the inside of your forearm.", "Bend your elbow a little, or leave out the other hand.", "A mild pull only. Ease off if you feel pain, tingling or numbness."],
  ["wext", "seat", "Wrist stretch, fingers down", "hs", 5, 15, "seat", "Hold one arm straight out, elbow not locked, palm down. Let the hand drop so the fingers point at the floor. Put your other hand on the back of it and draw it toward you gently. You may feel it along the top of your forearm.", "Bend your elbow a little, or leave out the other hand.", "A mild pull only. Ease off if you feel pain, tingling or numbness."],
  ["mglide", "seat", "Median nerve glide", "rs", 1, 3, "seat", "Start with a loose fist, wrist straight. Open your fingers and thumb. Bend the hand back at the wrist. Move the thumb out to the side. Then turn your palm up. Stay in each position for 3 to 7 seconds, then relax. That's one.", "Stop at whichever position still feels easy.", "Move slowly and never force it. If tingling or numbness builds, or stays after you stop, leave this one alone and ask a doctor or therapist."],
  ["wbend", "seat", "Wrist up and down", "rs", 1, 5, "seat", "Rest your forearm on a table, palm down, hand past the edge, fingers loose. Slowly let your hand bend down, then bend it up.", "A smaller bend.", "Forearm stays on the table."],
  ["wside", "seat", "Wrist side to side", "rs", 1, 5, "seat", "Rest your forearm on a table, palm down. Slowly tilt your hand toward the thumb side, then toward the little finger side.", "A smaller tilt.", "Only the wrist moves. Your forearm doesn't roll."],
  ["frot", "seat", "Palm up, palm down", "rs", 1, 5, "seat", "Elbow bent and tucked at your side, wrist straight. Slowly turn your palm down, then turn it up.", "Turn only partway.", "The turn comes from your forearm. Your wrist stays straight."],
  ["chin", "seat", "Chin slides back", "r", 1, 5, "seat", "Sit tall, looking straight ahead. Slide your chin straight back, like making a double chin. Then let go.", "A smaller slide.", "Keep your face level. This isn't a nod. Stop if you get dizzy."],
  ["nturn", "seat", "Slow head turns", "r", 1, 3, "seat", "Sit tall. Slowly turn your head to one side until you feel a light stretch. Come back to the middle, then turn to the other side.", "Turn only as far as is easy.", "Slow, no pushing with your hand. Stop if you get dizzy."],
  ["apump", "pt", "Foot up, foot down", "rs", 1, 5, "bed", "Leg out straight, resting down. Bend your ankle so your toes come up toward you. Then point your foot away. No weight goes on it.", "A smaller move.", "Slow and easy. The knee stays still."],
  ["ainout", "seat", "Foot tips in and out", "rs", 1, 5, "seat", "Sit with one foot just off the floor. Tip the foot so the sole turns inward, then tip it so the sole turns outward.", "A smaller tip.", "Only the ankle moves. Keep your knee pointing straight ahead."],
].map(([id, cat, name, type, sets, amt, pos, how, easy, watch]) => ({ id, cat, name, type, sets, amt, pos, how, easy, watch }));
/* Card details that don't fit the first view, plus what search and filters use.
   aka = other names people search for, goal = what the movement works on (never a diagnosis or a promise), setup, v = versions you can say you did,
   ld = optional weight field, alt = different moves with their own log, src = where the steps come from, lim = what the source does and doesn't show. */
const EXAMPLE = "The sets and amounts are examples from this app, not a dose from the source.";
const FULLP = [["full", "Full slide"], ["part", "Partway slide"]];
const INFO = {
  quadset: { aka: "quad set, static quads, isometric quads, knee press, thigh tighten", kw: "knee pain", goal: "Working the front of the thigh without bending the knee.", setup: "A bed or mat. Bend the other knee so your back is comfortable.", alt: ["heelslide", "slegext"], src: [["Cambridge University Hospitals, knee exercises", "https://www.cuh.nhs.uk/patient-information/knee-exercises/"]], lim: "The sheet is for people given it after a knee problem or injury. It supports how the move is done, not that it will help your knee. " + EXAMPLE },
  ptilt: { aka: "pelvic tilt, back tilt, lower back rocking", kw: "low back pain, back stiffness", goal: "Small, slow movement in the lower back.", setup: "A bed or mat, with both feet flat.", alt: ["kneerock"], src: [["Cambridge University Hospitals, back mobility exercises", "https://www.cuh.nhs.uk/patient-information/back-mobility-exercises/"]], lim: "The sheet says to ask a physical therapist or doctor if it's painful. It shows how to do the move, not what's causing your pain. " + EXAMPLE },
  abset: { aka: "core contraction, core bracing, deep abs, tummy tighten, transverse abdominis", goal: "Control of the lower belly while you breathe.", setup: "A bed or mat, with both feet flat.", src: [["Cambridge University Hospitals, back mobility exercises", "https://www.cuh.nhs.uk/patient-information/back-mobility-exercises/"]], lim: "The sheet says to ask a physical therapist or doctor if it's painful. It shows how to do the move, not what's causing your pain. " + EXAMPLE },
  fglide: { aka: "tendon glides, finger tendon gliding, finger bends, hook fist, tabletop hand, finger exercises", kw: "hand stiffness phone mouse controller typing repetitive strain", goal: "Moving each set of finger joints in turn.", setup: "Sit with your elbow resting on a table if you like.", alt: ["thumbop", "shand"], src: [["Royal United Hospitals Bath, hand exercises", "https://ruh.nhs.uk/patients/patient_information/HTH021_Hand_Exercises.pdf"]], lim: "The sheet is for people seen in hand therapy. If you have a splint, stitches, a recent injury or your own hand program, that comes first. " + EXAMPLE },
  thumbop: { aka: "thumb opposition, thumb touches, finger taps, thumb exercise", goal: "Thumb movement across the hand.", setup: "Sit with your hand where you can see it.", alt: ["fglide"], src: [["Royal United Hospitals Bath, hand exercises", "https://ruh.nhs.uk/patients/patient_information/HTH021_Hand_Exercises.pdf"]], lim: "The sheet is for people seen in hand therapy. If you have a splint, stitches, a recent injury or your own hand program, that comes first. " + EXAMPLE },
  wflex: { aka: "wrist flexor stretch, forearm flexor stretch, wrist extension stretch", kw: "phone mouse controller typing repetitive strain", goal: "Stretching the inside of the forearm.", setup: "Sit or stand with room to reach one arm out.", alt: ["wext", "wbend"], src: [["American Academy of Orthopaedic Surgeons, hand and wrist program", "https://www.orthoinfo.org/globalassets/pdfs/a00789_therapeutic-exercise-program-for-carpal-tunnel_final.pdf"], ["NHS, repetitive strain injury", "https://www.nhs.uk/conditions/repetitive-strain-injury-rsi/"]], lim: "The 5 holds of 15 seconds come from that program. The program was written for carpal tunnel syndrome and is meant to be done with a doctor or therapist guiding it. It isn't set for you." },
  wext: { aka: "wrist extensor stretch, forearm extensor stretch, wrist flexion stretch", kw: "phone mouse controller typing repetitive strain", goal: "Stretching the top of the forearm.", setup: "Sit or stand with room to reach one arm out.", alt: ["wflex", "wbend"], src: [["American Academy of Orthopaedic Surgeons, hand and wrist program", "https://www.orthoinfo.org/globalassets/pdfs/a00789_therapeutic-exercise-program-for-carpal-tunnel_final.pdf"], ["NHS, repetitive strain injury", "https://www.nhs.uk/conditions/repetitive-strain-injury-rsi/"]], lim: "The 5 holds of 15 seconds come from that program. The program was written for carpal tunnel syndrome and is meant to be done with a doctor or therapist guiding it. It isn't set for you." },
  mglide: { aka: "median nerve gliding, nerve floss, nerve flossing, nerve slider, carpal tunnel glide", kw: "phone mouse controller typing repetitive strain", goal: "Moving the wrist, fingers and thumb through a set of positions, one at a time.", setup: "Sit with your elbow bent and your hand up where you can see it.", alt: ["fglide", "wbend"], src: [["American Academy of Orthopaedic Surgeons, hand and wrist program", "https://www.orthoinfo.org/globalassets/pdfs/a00789_therapeutic-exercise-program-for-carpal-tunnel_final.pdf"], ["Kent Community Health NHS, carpal tunnel syndrome", "https://www.kentcht.nhs.uk/leaflet/carpal-tunnel-syndrome-conservative-management/"]], lim: "The program was written for carpal tunnel syndrome and is meant to be done with a doctor or therapist guiding it. Its last step, pulling the thumb with your other hand, is left out here. " + EXAMPLE },
  wbend: { aka: "wrist flexion, wrist extension, wrist bends", kw: "wrist stiffness", goal: "Bending the wrist both ways.", setup: "A table for your forearm. Resting it there is this app's choice, to keep the rest of the arm still.", alt: ["wside", "frot"], src: [["Royal United Hospitals Bath, wrist exercises", "https://ruh.nhs.uk/patients/patient_information/HTH024_Wrist_Exercises.pdf"]], lim: "The sheet is for people given it by a hospital team. If you have a cast, a splint, a recent injury or your own program, that comes first. " + EXAMPLE },
  wside: { aka: "radial deviation, ulnar deviation, wrist tilt, wrist wave", goal: "Tilting the wrist both ways.", setup: "A table for your forearm. Resting it there is this app's choice, to keep the rest of the arm still.", alt: ["wbend", "frot"], src: [["Royal United Hospitals Bath, wrist exercises", "https://ruh.nhs.uk/patients/patient_information/HTH024_Wrist_Exercises.pdf"]], lim: "The sheet is for people given it by a hospital team. If you have a cast, a splint, a recent injury or your own program, that comes first. " + EXAMPLE },
  frot: { aka: "pronation, supination, forearm rotation, forearm turns, elbow rotation", goal: "Turning the forearm.", setup: "Sit or stand with your elbow against your side.", alt: ["wbend", "wside"], src: [["Royal United Hospitals Bath, wrist exercises", "https://ruh.nhs.uk/patients/patient_information/HTH024_Wrist_Exercises.pdf"]], lim: "The sheet is for people given it by a hospital team. If you have a cast, a splint, a recent injury or your own program, that comes first. " + EXAMPLE },
  chin: { aka: "chin tuck, chin retraction, neck retraction, tech neck, neck posture", goal: "Sliding the head back over the shoulders.", setup: "A chair you can sit tall in.", alt: ["nturn", "neck"], src: [["Cambridge University Hospitals, neck exercises", "https://www.cuh.nhs.uk/patient-information/neck-exercises-and-advice/"]], lim: "The sheet is general neck advice. It also says not to drive if you can't turn your head well enough. A new injury, or new weakness or numbness, needs a check first. " + EXAMPLE },
  nturn: { aka: "neck rotation, head turns, look over shoulder", kw: "stiff neck", goal: "Turning the neck both ways.", setup: "A chair you can sit tall in.", alt: ["chin", "neck"], src: [["Cambridge University Hospitals, neck exercises", "https://www.cuh.nhs.uk/patient-information/neck-exercises-and-advice/"]], lim: "The sheet is general neck advice. It also says not to drive if you can't turn your head well enough. A new injury, or new weakness or numbness, needs a check first. " + EXAMPLE },
  apump: { aka: "ankle pumps, foot pumps, dorsiflexion, plantarflexion", kw: "ankle stiffness", goal: "Moving the ankle up and down.", setup: "A bed, sofa or mat. The sheet holds each end for about 5 seconds.", alt: ["sankle", "ainout"], src: [["Royal Berkshire NHS, ankle exercises", "https://www.royalberkshire.nhs.uk/media/iz3hdgmm/ankle-range-of-movement-exercises_dec25.pdf"]], lim: "The sheet is for after an ankle injury, started when a physical therapist says so. This is loose movement with no weight on the foot. It isn't the same as a standing heel raise. " + EXAMPLE },
  ainout: { aka: "ankle inversion, ankle eversion, ankle side to side, sole in and out", goal: "Moving the ankle side to side.", setup: "A steady chair. Hold the seat if you like.", alt: ["apump", "sankle"], src: [["Royal Berkshire NHS, ankle exercises", "https://www.royalberkshire.nhs.uk/media/iz3hdgmm/ankle-range-of-movement-exercises_dec25.pdf"]], lim: "The sheet is for after an ankle injury, started when a physical therapist says so. This is loose movement with no weight on the foot. It isn't the same as a standing heel raise. " + EXAMPLE },
  wallang: { aka: "wall angels, wall slide, snow angels, scapular wall slide", goal: "Shoulder and upper back movement overhead.", setup: "A clear stretch of wall. Your feet can be a little way out from it.", v: FULLP, src: [["Hinge Health, wall angels", "https://www.hingehealth.dev/resources/articles/how-to-do-wall-angels/"], ["Royal Papworth Hospital NHS leaflet", "https://royalpapworth.nhs.uk/application/files/1316/9349/7414/PI_155_Physiotherapy_information_after_pectus_surgery_vs1.pdf"]], lim: "The hospital leaflet is for people after chest surgery, so it backs up the movement, not a benefit for everyone. " + EXAMPLE },
  wallslide: { aka: "wall slides, forearm wall slide, serratus slide, wall angels facing the wall", goal: "Raising your arms with light pressure through your hands.", setup: "Stand close enough to reach the wall with bent elbows.", v: FULLP, src: [["Wrightington, Wigan and Leigh NHS leaflet, June 2024, review date June 2026", "https://www.wwl.nhs.uk/media/.leaflets/66fa976d7ebee4.97104269.pdf"], ["NHS Ayrshire & Arran, weak and painful shoulder", "https://www.nhsaaa.net/wp-content/uploads/section-1-weak-and-painful-shoulder.pdf"]], lim: "The first leaflet's review date has passed. That alone doesn't mean the move is wrong, or that the hospital still recommends it. " + EXAMPLE },
  tabslide: { aka: "table slides, towel slide, shoulder flexion slide", goal: "Reaching forward with the table holding the weight of your arms.", setup: "A steady chair and a smooth table. A small towel helps your hands glide.", v: [["sit", "Sitting"], ["stand", "Standing"]], src: [["Leicestershire Partnership NHS leaflet", "https://www.leicspart.nhs.uk/wp-content/uploads/2026/09/LPT-CHSMSK31-Soft-Tissue-Injuries-Shoulder.pdf"], ["NHS Dynamic Health, shoulder pain", "https://dynamichealth.nhs.uk/help-and-advice/shoulder-pain/"]], lim: "These are general shoulder leaflets, not advice about your shoulder. " + EXAMPLE },
  pend: { aka: "pendulum, codman, arm swings, hanging arm circles", goal: "Loose shoulder movement with the arm hanging.", setup: "A counter or table that won't move, at a height you can lean on.", src: [["American Academy of Orthopaedic Surgeons, shoulder program", "https://www.orthoinfo.org/bodypart/shoulder/rotator-cuff-and-shoulder-conditioning-program/"], ["NHS Dynamic Health, shoulder pain", "https://dynamichealth.nhs.uk/help-and-advice/shoulder-pain/"]], lim: "The 2 sets of 10 come from the first source's general program, which it says to do with a doctor's guidance. It isn't set for you." },
  isoer: { aka: "isometric external rotation, rotator cuff press, static shoulder rotation", goal: "Working the outward-turning shoulder muscles without moving the arm.", setup: "Stand or sit beside a wall. No wall: hold your wrist with your other hand and press outward against it.", src: [["NHS Ayrshire & Arran, weak and painful shoulder", "https://www.nhsaaa.net/wp-content/uploads/section-1-weak-and-painful-shoulder.pdf"], ["Wrightington, Wigan and Leigh NHS leaflet, June 2024, review date June 2026", "https://www.wwl.nhs.uk/media/.leaflets/66fa976d7ebee4.97104269.pdf"]], lim: "The second leaflet's review date has passed, which alone doesn't show the move is wrong or still recommended. " + EXAMPLE },
  bander: { aka: "external rotation, rotator cuff band, resisted shoulder rotation", goal: "Turning the shoulder outward against light resistance.", setup: "A band about 3 feet long, tied in a loop on something that won't move. Pull on it once to check it holds. A small folded towel under your elbow is shown in the picture and is optional.", src: [["American Academy of Orthopaedic Surgeons, shoulder program", "https://www.orthoinfo.org/bodypart/shoulder/rotator-cuff-and-shoulder-conditioning-program/"]], lim: "The 3 sets of 8 come from that general program, which it says to do with a doctor's guidance. It isn't set for you." },
  monster: { aka: "monster walks, diagonal band walk, zigzag band walk, glute walk", goal: "Hip and buttock muscles while you walk.", setup: "A loop band and a few clear steps of floor.", src: [["2025 research review of banded walks", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12372021/"]], lim: "The review looked at how hard muscles work, not at pain relief. It's a different move from the Band side step, with its own log. " + EXAMPLE },
  wpass: { aka: "single leg pass, around the world, weight pass, ball pass around waist", goal: "Balancing on one leg while your arms are busy.", setup: "A light ball or household object you can hold in one hand.", ld: 1, one: "1leg", alt: ["bone", "btandem", "bstand", "bshift"], src: [["Pocket Physio, single leg balance with ball pass", "https://pocketphysio.app/exercises/single-leg-balance-with-ball-pass/"], ["British Heart Foundation, balance exercises", "https://www.bhf.org.uk/informationsupport/heart-matters-magazine/activity/balance-exercises"]], lim: "The source uses a light ball. It doesn't give a weight to aim for, and this app doesn't suggest one. Versions with a toe down or both feet down aren't here, because no source for them has been checked. " + EXAMPLE },
  bdside: { aka: "lateral band walk, sideways band walk, crab walk" },
  clam: { aka: "clam, hip opener, glute" }, sideab: { aka: "side leg raise lying down, hip abduction" }, bside: { aka: "hip abduction, standing side kick" }, bback: { aka: "hip extension, standing kickback, glute" }, bridge: { aka: "hip bridge, bridges, hip lift" }, sideer: { aka: "hip external rotation" },
  heelslide: { aka: "knee bends lying down, knee flexion", kw: "knee stiffness" },
  slegext: { aka: "seated knee straightening, long arc quad", kw: "knee pain" },
  kneerock: { aka: "knee rolls, lower trunk rotation", kw: "low back stiffness" },
  neck: { aka: "neck side bend, lateral neck stretch, upper trap stretch" },
  sankle: { aka: "ankle rolls", kw: "ankle stiffness" },
  stoe: { aka: "toe lifts, dorsiflexion" },
  sheel: { aka: "seated heel raise, plantarflexion" },
  shand: { aka: "grip squeeze, ball squeeze" },
  bdrow: { aka: "seated row, upper back row" }, bdpull: { aka: "band pull apart, upper back" }, sblade: { aka: "scapular squeeze, scapula retraction, posture" }, pretract: { aka: "scapular retraction, prone" }, chest: { aka: "pec stretch, doorway stretch" }, bone: { aka: "single leg stance, stand on one leg" },
};
const AREAS = { hip: ["Hips", "clam sideab bside bback bridge sideer bdside monster fig4 sknee"], sh: ["Shoulders and upper back", "wallang wallslide tabslide pend isoer bander bdrow bdpull sblade pretract proneY proneT proneI chest sroll scatcow sarm carms wallpush spress"], bal: ["Balance", "bstand bone bheel bside bback bshift btandem wpass"], leg: ["Legs", "quadset smarch slegext shover stoe sheel sknee heelslide sit2stand squat split bridge calf stepup lunge bdleg bdside monster ham kbdead kbgob"], core: ["Core", "abset slean plank deadbug curlup sideplank pbreath"], knee: ["Knee", "quadset heelslide slegext sit2stand bridge ham calf"], foot: ["Ankles and feet", "apump ainout sankle stoe sheel calf"], back: ["Lower back", "ptilt abset kneerock scatcow catcow bridge kneechest"], neck: ["Neck", "nturn chin neck sroll sblade"], hand: ["Hands and wrists", "fglide wflex wext mglide thumbop wbend wside frot shand spalm"], loose: ["Loosen up", "sroll scatcow catcow child downdog cobra ham fig4 chest neck sfold sbend twist reach kneechest kneerock tabslide pend sankle ptilt nturn"] };
const inArea = Object.fromEntries(Object.entries(AREAS).map(([k, [, v]]) => [k, new Set(v.split(" "))]));
const WALLT = new Set("wallang wallslide tabslide isoer wallpush chest wbend wside".split(" ")), LOAD = new Set(["wpass"]), HAND = new Set("bstand bone bheel bside bback bshift btandem wallpush cpush squat split calf stepup bdside cmarch pend wallang wallslide isoer kbrow".split(" "));
const GEAR = { none: "No equipment", wall: "Wall, table or door frame", band: "Band", weight: "Weight or ball" }, SUP = { sit: "Sitting", lie: "Lying or on the floor", hold: "Standing, touching something steady", free: "Standing without holding on" };
const gearOf = (e) => e.cat === "band" ? "band" : e.cat === "kb" || LOAD.has(e.id) ? "weight" : WALLT.has(e.id) ? "wall" : "none";
const supOf = (e) => e.pos === "seat" ? "sit" : e.pos !== "stand" ? "lie" : HAND.has(e.id) ? "hold" : "free";
const vers = (e) => INFO[e?.id]?.v || [];
const vName = (e, v) => ((vers(e).find(([k]) => k === v) || [])[1] || "").toLowerCase();
const norm = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const HAY = Object.fromEntries(EX.map((e) => [e.id, norm([e.name, INFO[e.id]?.aka || "", INFO[e.id]?.kw || "", INFO[e.id]?.goal || "", e.how, ...Object.entries(AREAS).filter(([k]) => inArea[k].has(e.id)).map(([, v]) => v[0])].join(" "))]));
const exBy = (id) => EX.find((e) => e.id === id);
const sided = (e) => e.type === "rs" || e.type === "hs";
const isHold = (e) => e.type === "h" || e.type === "hs";
const PACES = [[0, "No beeps, I'll tap each rep"], [2, "2 sec"], [3, "3 sec"], [4, "4 sec"], [5, "5 sec"]];
const RESTS = [30, 60, 90, 120];
const SRCS = [["National Institute on Aging: types of exercise", "https://www.nia.nih.gov/health/exercise-and-physical-activity/three-types-exercise-can-improve-your-health-and-physical"],
  ["CDC: physical activity for people with disability", "https://www.cdc.gov/disability-and-health/articles-documents/physical-activity-for-people-with-disability.html"],
  ["National MS Society: exercise", "https://www.nationalmssociety.org/managing-ms/living-with-ms/diet-exercise-and-healthy-behaviors/exercise"],
  ["Can Do MS: guide to exercise for MS", "https://cando-ms.org/resource/your-guide-to-exercise-for-ms/"],
  ["VA: diaphragmatic breathing", "https://www.veteranshealthlibrary.va.gov/142,82451_VA"],
  ["Merck Manual: clamshell", "https://www.merckmanuals.com/professional/multimedia/video/side-lying-hip-external-rotation-clamshell-exercise"],
  ["Allina Health: prone T and Y", "https://www.allinahealth.org/-/media/files/ortho/shoulder/00-therapeutic-exercise-handouts--compressed-pics.pdf"],
  ["Side-lying hip exercise study (PMC)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3418110/"]];

// 4-week beginner progression. Counts sessions, not calendar days, so a missed day never puts you behind.
// Move: [exercise id, week-1 amount, step]. Weeks: 1 = 2 x base, 2 = 2 x (base+step), 3 = 3 x (base+step), 4 = 3 x (base+2 steps).
const PROG = {
  sstr: { name: "Seated strength", desc: "Legs, arms, and core from a sturdy chair. A pillow and two water bottles are optional.", setup: "Use a sturdy chair without wheels, back against a wall. Feet flat. Stop if anything hurts sharply or your legs go heavy.", A: [["shover", 4, 2], ["slegext", 6, 2], ["sdip", 3, 1], ["spalm", 10, 5], ["stoe", 8, 2]], B: [["sheel", 8, 2], ["sknee", 10, 5], ["sblade", 6, 2], ["spress", 6, 2], ["slean", 5, 5]] },
  seat: { name: "Seated gentle", desc: "All in a chair. Best for bad days, low energy, or if standing is iffy.", A: [["smarch", 10, 4], ["slegext", 5, 2], ["sarm", 5, 2], ["shand", 8, 2], ["scatcow", 4, 2]], B: [["spunch", 10, 4], ["sroll", 6, 2], ["slean", 5, 5], ["sankle", 6, 2], ["ham", 15, 5]] },
  bal: { name: "Balance", desc: "All standing balance work. Counter in front, chair right behind you.", setup: "Set up first: counter or sturdy table in front, a solid chair right behind you, cane within reach. Hold on as much as you need. Stop and sit if you feel unsteady, dizzy, or your legs go heavy.", A: [["bstand", 10, 5], ["bshift", 6, 2], ["bside", 5, 2], ["bheel", 5, 2], ["calf", 6, 2]], B: [["btandem", 5, 5], ["bone", 5, 3], ["bback", 5, 2], ["mountain", 20, 5], ["sit2stand", 4, 2]] },
  stand: { name: "Standing strength", desc: "Legs, arms, and a little balance at the counter. Bridges on the bed.", A: [["sit2stand", 5, 2], ["wallpush", 6, 2], ["calf", 6, 2], ["bstand", 10, 5], ["bside", 5, 2]], B: [["bridge", 6, 2], ["bshift", 6, 2], ["bback", 5, 2], ["cmarch", 30, 15], ["mountain", 20, 5]] },
  yoga: { name: "Stretch & yoga", desc: "Slow holds in a chair and at the counter. Nothing on the floor.", A: [["mountain", 20, 5], ["scatcow", 4, 2], ["neck", 15, 5], ["ham", 15, 5], ["twist", 15, 5]], B: [["chest", 15, 5], ["sbend", 15, 5], ["fig4", 15, 5], ["warrior", 10, 5], ["sfold", 15, 5]] },
  pt: { name: "Lying down (physical therapy style)", desc: "Hips and upper back, all lying down. A firm bed works. Builds up to 3 sets of 10, like a typical physical therapy home program.", setup: "A firm bed is fine. You don't need to get down on the floor. Have a rolled towel for your forehead on the face-down moves. Slow and small. Stop if anything hurts sharply. If a PT gave you a program, follow their numbers.", A: [["pbreath", 120, 30, 1], ["clam", 6, 2], ["sideer", 6, 2], ["sideab", 5, 2], ["bridge", 6, 2]], B: [["pbreath", 120, 30, 1], ["pretract", 6, 2], ["proneY", 6, 2], ["proneT", 6, 2], ["proneI", 5, 2]] },
  body: { name: "Bodyweight strength", desc: "Squats, push-ups, lunges, and core on the floor. No gear. For a solid base.", setup: "Clear a little floor space, a mat or rug helps. Counter nearby for balance. Good form beats more reps.", A: [["squat", 12, 3], ["pushup", 6, 2], ["lunge", 6, 2], ["curlup", 10, 3], ["plank", 20, 10]], B: [["split", 8, 2], ["pushup", 6, 2], ["bridge", 12, 3], ["sideplank", 15, 5], ["calf", 15, 3]] },
  run: { name: "Walk-run", desc: "Brisk walking with short jogs that grow each week. About 30 minutes.", setup: "Good shoes, flat ground, somewhere cool. Talk-test pace: if you can't speak a sentence, slow down. Rest timer is your walk break; set it to 90 seconds.", A: [["brisk", 300, 0, 1], ["runwalk", 45, 15], ["calf", 12, 3], ["ham", 20, 5, 1]], B: [["brisk", 300, 0, 1], ["runwalk", 45, 15], ["lunge", 6, 2], ["ham", 20, 5, 1]] },
  kb: { name: "Kettlebell", desc: "One light bell, a chair, and the floor or bed for bridges. No swings yet.", A: [["kbdead", 5, 1], ["kbgob", 5, 1], ["kbrow", 5, 1], ["kbhold", 15, 5], ["bridge", 6, 2]], B: [["kbdead", 5, 1], ["kbspress", 5, 1], ["kbcurl", 6, 2], ["sit2stand", 5, 2], ["calf", 6, 2]] },
};
const P_N = 12; // 4 weeks x 3 sessions
const pWeek = (n) => Math.min(3, Math.floor(n / 3)); // 0-based
const pDay = (n) => n % 3;
const pKey = (n) => (n % 2 ? "B" : "A");
function pMoves(track, n) {
  const T = PROG[track], w = pWeek(n);
  return T[pKey(n)].map(([id, base, step, fx]) => ({ id, sets: fx || (w < 2 ? 2 : 3), amt: base + step * (w === 0 ? 0 : w === 3 ? 2 : 1) }));
}
const prog = () => { const p = fit().prog; return p && PROG[p.track] ? p : null; };
const daily = (t) => t === "yoga" || t === "pt"; // light enough to do every day
let fSet = null; // optional workout setup, or recovery questions and plan checks
let fDay = null; // v196: daily stretch player {k, short, i, done}
let fPfOne = false, fPf = null; // the pain plan a move was opened from. Only this visit: every other way into Exercise clears it
const inPf = () => !!fPf && H.pfHas?.(fPf);
let fSess = null; // {id, sets, amt} when an exercise is opened from the plan

const fit = () => { const s = H.S(); s.fit ||= {}; const f = s.fit; f.log ||= []; f.fav ||= []; f.set ||= {}; f.rest ??= 60; f.snd ??= true; f.buzz ??= true; return f; };
let fQ = "", fArea = "", fGear = "", fSup = "", fHlpOn = false, fMore = false; // finding a move: plain text and optional filters
let fCat = "", fNoFloor = false, fSeat = false, fEx = null, fAll = false; // v157: fAll = "Browse all moves" folded open
const secs = (n) => n >= 60 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}` : `${n} sec`;
const amtLbl = (e, a) => isHold(e) ? (a >= 60 ? `${secs(a)} min` : `${a} sec`) : `${a}`;
const plan = (e) => { const p = fit().set[e.id] || {}; return { sets: p.sets || e.sets, amt: p.amt || e.amt, wt: p.wt || "", pace: p.pace ?? (isHold(e) || e.id === "mglide" ? 0 : 3) }; };
const planLbl = (e, p = plan(e)) => `${p.sets} ${p.sets === 1 ? "set" : "sets"} of ${amtLbl(e, p.amt)}${sided(e) ? " each side" : ""}`;
const logLbl = (l, e) => (l.secs != null ? amtLbl(e, l.secs) : `${l.reps} reps`) + (l.wt ? ` at ${l.wt} lb` : "") + (vName(e, l.v) ? `, ${vName(e, l.v)}` : "");
const today = () => isoOff(0);
const okDay = (d) => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(new Date(d + "T12:00"));
const dayLbl = (d) => !okDay(d) ? "Date not recorded" : d === today() ? "Today" : d === isoOff(-1) ? "Yesterday" : new Date(d + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

// Sound and buzz
let ac = null;
function beep(f, len = 0.09, vol = 0.35) {
  if (!fit().snd) return;
  try { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); } if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.02); } catch (_) {}
}
const buzz = (ms) => { if (fit().buzz && navigator.vibrate) try { navigator.vibrate(ms); } catch (_) {} };
let lock = null;
async function wake(on) { try { if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener?.("release", () => { lock = null; }); } else if (!on && lock) { await lock.release(); lock = null; } } catch (_) { lock = null; } }

// Run state: phase idle | count | work | switch | rest | ready | done | paused
let R = null, tick = null;
function newRun(e) { const p = { ...plan(e), ...(fSess && fSess.id === e.id ? { sets: fSess.sets, amt: fSess.amt } : {}) }; return { ex: e.id, set: 1, sets: p.sets, amt: p.amt, wt: p.wt, pace: isHold(e) ? 0 : p.pace, side: 0, phase: "idle", n: 0, left: 0, prev: null }; }
function stopTick() { if (tick) { clearInterval(tick); tick = null; } }
function logSet(e, n) {
  if (n <= 0) return;
  const ss = sesId(e.id), N = ss && fSess?.opt ? fit().now : null, dt = N ? lateAt({ d: N.d, t: Date.now() }) : 0; if (ss && !N) prog().dn = { ...dnOf(prog()), [e.id]: today() };
  if (!(ss && !N && saidSes(prog()))) H.moved?.(N?.id, dt); const mv = H.linkDone?.("move", dt); if (N && mv) N.mv = mv; // the same event as the workout or the List check-off it belongs to
  const B = ss ? null : libSes(e.id), sid = ss || B?.id, v = INFO[e.id]?.one || R.v, wt = INFO[e.id]?.ld ? R.ld : R.wt; // a version or weight is saved only if you gave one
  fit().log.push({ id: uid(), ...(sid ? { ss: sid } : {}), ex: e.id, d: today(), t: Date.now(), set: R.set, ...(isHold(e) ? { secs: n } : { reps: n }), ...(wt ? { wt: +wt } : {}), ...(v ? { v } : {}), ...(inPf() ? { pf: fPf } : {}) });
  if (B) libSync(B.id);
  save();
}
function afterWork(e, ended) {
  stopTick();
  if (sided(e) && R.side === 0) { R.side = 1; R.phase = "switch"; R.left = 5; beep(660, 0.15); buzz(120); startTick(e); return paint(); }
  beep(990, 0.25, 0.4); buzz([80, 60, 80]);
  if (!isHold(e) && !R.pace && R.n > 0) return setDone(e, R.n); // you counted these yourself
  R.phase = "ask"; R.askAt = Date.now(); R.askN = ended ? R.n : R.amt; wake(false); paint(); setTimeout(() => $("#fx-asks")?.focus({ preventScroll: true }), 0);
}
/* The timer or beeps finishing only means time passed. You say how much you did, then it's saved. Rest runs while you answer. */
function setDone(e, n) {
  logSet(e, n); R.ok = (R.ok || 0) + 1;
  if (R.set >= R.sets) { R.phase = "done"; wake(false); if (R.ok >= R.sets) { pMark(e.id); if (H.linkDone("ex:" + e.id)) toast(`All ${R.sets} sets done. Checked off your list too.`); } return paint(); }
  const gone = R.askAt ? Math.round((Date.now() - R.askAt) / 1000) : 0; R.askAt = 0; R.left = fit().rest - gone;
  if (R.left <= 0) { R.set++; R.side = 0; R.n = 0; R.phase = "ready"; return paint(); }
  R.phase = "rest"; startTick(e); paint();
}
function startTick(e) {
  stopTick();
  const step = R.phase === "work" && R.pace ? R.pace * 1000 : 1000;
  tick = setInterval(() => {
    if (!R) return stopTick();
    if (R.phase === "count") { R.left--; if (R.left > 0) { beep(520); paintRun(); return; } beep(880, 0.12); R.phase = "work"; R.n = 0; R.left = isHold(e) ? R.amt : 0; startTick(e); paintRun(); return; }
    if (R.phase === "work") {
      if (isHold(e)) { R.left--; R.n++; if (R.left <= 3 && R.left > 0) beep(600); if (R.left <= 0) return afterWork(e); paintRun(); return; }
      R.n++; const last = R.n >= R.amt; beep(last ? 880 : 440, 0.08); buzz(30); paintRun(); if (last) setTimeout(() => R && R.phase === "work" && afterWork(e), 350); return;
    }
    if (R.phase === "switch") { R.left--; if (R.left > 0) { paintRun(); return; } R.phase = "count"; R.left = 3; beep(520); startTick(e); paintRun(); return; }
    if (R.phase === "rest") { R.left--; if (R.left <= 3 && R.left > 0) beep(600); if (R.left > 0) { paintRun(); return; } stopTick(); R.set++; R.side = 0; R.n = 0; R.phase = "ready"; beep(880, 0.3, 0.4); buzz([150, 80, 150]); paint(); }
  }, step);
}
function begin(e) { // start (or restart) a set
  R.side = 0; R.n = 0;
  if (!R.pace && !isHold(e)) { R.phase = "work"; paint(); return; } // tap mode: no count-in
  R.phase = "count"; R.left = 3; beep(520); wake(true); startTick(e); paint();
}

// Views
function vFit() { return fSet ? vSet() : fDay && !fEx ? vDay() : fChk ? vCheck() : fEx ? vEx(exBy(fEx)) : vHome(); }
function weekDays() { const L = fit().log, s = new Set(); for (let i = 0; i < 7; i++) { const d = isoOff(-i); if (L.some((l) => l.d === d)) s.add(d); } return s.size; }
function vHome() {
  tidyNow();
  const f = fit(), L = f.log, tL = L.filter((l) => l.d === today()), tN = tL.filter((l) => !String(l.ex).startsWith("day:")).length, tR = tL.length - tN; /* v306: a finished routine is a session, not a set */
  const list = EX.filter((e) => (!fCat || e.cat === fCat) && (!fNoFloor || e.pos !== "floor") && (!fSeat || e.pos === "seat" || e.pos === "bed"));
  const favs = list.filter((e) => f.fav.includes(e.id));
  const row = (e) => { const last = [...L].reverse().find((l) => l.ex === e.id); return `<li><button class="fx-row fx-hasth" data-fx="${esc(e.id)}">${window.NMFig ? `<span class="fx-th" aria-hidden="true">${NMFig.thumb(e.id)}</span>` : ""}<span class="fx-n">${esc(e.name)}</span><span class="fx-m">${esc(planLbl(e))} · ${POS[e.pos]}${last ? ` · last ${esc(dayLbl(last.d).toLowerCase())}` : ""}${hlp().includes(e.id) ? " · helped before" : ""}</span></button><button class="fx-fav" data-fxfav="${esc(e.id)}" aria-pressed="${f.fav.includes(e.id)}" aria-label="${f.fav.includes(e.id) ? "Remove from" : "Add to"} favorites: ${esc(e.name)}">${f.fav.includes(e.id) ? "★" : "☆"}</button></li>`; };
  fRow = row;
  const groups = FCAT.filter(([k]) => !fCat || k === fCat).map(([k, h, d]) => { const G = list.filter((e) => e.cat === k); return G.length ? `<section class="fx-sec"><h2>${h}</h2><p class="muted sm">${d}</p><ul class="fx-list">${G.map(row).join("")}</ul></section>` : ""; }).join("");
  const days = [...new Set([...L].reverse().map((l) => l.d))].slice(0, 7);
  const hist = days.length ? `<details class="fx-hist"><summary>Recent workouts</summary>${days.map((d) => { const D = L.filter((l) => l.d === d), by = Object.create(null); D.forEach((l) => (by[l.ex] ||= []).push(l)); return `<h3>${esc(dayLbl(d))}</h3><ul>${Object.entries(by).map(([id, A]) => { const e = exBy(id); if (!e && DAY[id.slice(4)]) return A.map((l) => `<li><b>${esc(DAY[id.slice(4)].name)}</b>${l.short ? " (bad day version)" : ""}: ${esc(sesTxt(sesOf(l.ss)))}</li>`).join(""); if (id === "day:opt") return A.map((l) => `<li><b>Optional workout</b>: ${esc(sesTxt(sesOf(l.ss)))}</li>`).join(""); return e ? `<li><b>${esc(e.name)}</b> ${A.length} set${A.length === 1 ? "" : "s"}: ${A.map((l) => esc(logLbl(l, e))).join(", ")}</li>` : ""; }).join("")}</ul>`; }).join("")}</details>` : "";
  const CATS = `<div class="chips fx-cats" role="radiogroup" aria-label="Category"><button role="radio" aria-checked="${!fCat}" data-fxcat="">All</button>${FCAT.map(([k, h]) => `<button role="radio" aria-checked="${fCat === k}" data-fxcat="${k}">${h}</button>`).join("")}</div>
    <div class="chips fx-flt" aria-label="Filters"><button aria-pressed="${fNoFloor}" data-fxf="floor">No getting on the floor</button><button aria-pressed="${fSeat}" data-fxf="seat">Sitting or lying only</button></div>`;
  return `<section class="fx">
    ${pfBar()}
    <p class="eyebrow">Move</p><h1>Exercise</h1>
    <p class="muted">Pick a move, then log your sets and reps. A timer counts your rest between sets. ${tN ? `<b class="fx-today">${tN} set${tN === 1 ? "" : "s"} today.</b>` : ""}${tR ? ` <b class="fx-today">${tR} routine${tR === 1 ? "" : "s"} recorded today.</b>` : ""} ${weekDays() ? `Active ${weekDays()} of the last 7 days.` : ""}</p>
    ${H.pain && H.pain() ? `<p class="fx-safe sm pn-fit">${H.pain()}</p>` : ""}
    ${H.heat && H.heat() ? `<p class="fx-safe sm hx-heatl"><b>Heat today.</b> ${esc(H.heat())} Move early or late, in a cool room, fan on.</p>` : ""}
    <details class="fx-safe sm"${fit().log.length ? "" : " open"}><summary><b>Go easy.</b> Stop for chest pain, dizziness, or new numbness.</summary><p>Mild effort is the goal. Heat-sensitive? Fan on, cold water, cool room. If symptoms flare from heat, stop and cool down. Not medical advice. A doctor or physical therapist can adjust it for you.</p></details>
    ${wkOnly && checks().length ? wkForm() : dueCard()}
    ${homeCards()}
    ${todayMove()}
    ${dayCard()}
    ${prog() ? vProg() : ""}
    ${L.length || prog()?.hist?.length ? calH() : ""}
    <section class="fx-sec fx-mv"><div class="hb-row"><div><b>Movement</b><p class="muted sm">Tracks your steps, walks, how many times you stood up, and active minutes.</p></div><button class="btn ghost" data-mv>Open</button></div></section>
    ${H.report ? `<section class="fx-sec fx-rep"><div class="hb-row"><div><b>Exercise report</b><p class="muted sm">Everything you've recorded, with dates, gaps, details and full records you can copy.</p></div><button type="button" class="btn ghost" data-fx-rep>Open</button></div></section>` : ""}
    ${sesBox()}
    ${choiceRow()}
    ${bodyBox()}
    ${favs.length ? `<section class="fx-sec"><h2>Favorites</h2><ul class="fx-list">${favs.map(row).join("")}</ul></section>` : ""}
    ${findBox()}
    <details class="fx-all fold" id="fx-all"${fAll || fCat || fNoFloor || fSeat ? " open" : ""}><summary><b>Browse all moves</b> <span class="muted sm">${EX.length} moves, filters${prog() ? "" : ", starter plans"}, fitness check</span></summary>
    ${CATS}
    ${checkLine()}
    ${prog() ? "" : vProg()}
    ${groups || `<p class="muted">Nothing matches those filters.</p>`}
    ${hist}
    </details>
    <p class="muted fine fx-src">Based on ${SRCS.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(", ")}.</p>
  </section>`;
}
/* --- Find a move --- Search is plain text only. Filters are optional and nothing here decides what suits you. */
let fRow = null;
const hlp = () => Array.isArray(fit().hlp) ? fit().hlp : [];
const finding = () => !!(fQ.trim() || fArea || fGear || fSup || fHlpOn);
function found() {
  const T = norm(fQ).split(" ").filter(Boolean).map((t) => t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t), nm = (e) => { const n = norm(e.name + " " + (INFO[e.id]?.aka || "")); return T.every((t) => n.includes(t)) ? 0 : 1; };
  if (fQ.trim() && !T.length) return [];
  return EX.filter((e) => T.every((t) => HAY[e.id].includes(t)) && (!fArea || inArea[fArea]?.has(e.id)) && (!fGear || gearOf(e) === fGear) && (!fSup || supOf(e) === fSup) && (!fHlpOn || hlp().includes(e.id)) && (!fNoFloor || e.pos !== "floor") && (!fSeat || e.pos === "seat" || e.pos === "bed")).sort((a, b) => T.length ? nm(a) - nm(b) : 0);
}
function findRes() {
  if (!finding()) return ""; const L = found(), hid = [fNoFloor ? "no floor moves" : "", fSeat ? "sitting or lying only" : ""].filter(Boolean).join(", ");
  return `<p class="sm" role="status">${L.length ? `${L.length} ${L.length === 1 ? "move" : "moves"} found` : "No moves match. Try fewer words or clear a filter"}${hid ? ` (your filter is on: ${hid})` : ""}. <button type="button" class="lnk" data-fxclr>Clear</button></p>${L.length ? `<ul class="fx-list">${L.map(fRow).join("")}</ul>` : ""}`;
}
function findBox() {
  const sel = (id, lbl, v, O) => `<label class="fld"><span>${lbl}</span><select id="fx-s-${id}"><option value="">Any</option>${O.map(([k, l]) => `<option value="${k}"${v === k ? " selected" : ""}>${l}</option>`).join("")}</select></label>`;
  return `<section class="fx-sec fx-find"><h2>Find a move</h2><label class="fld"><span class="sr">Search moves by name or body area</span><input id="fx-q" data-keep type="search" enterkeyhint="search" autocomplete="off" maxlength="60" placeholder="Name or body area, like wall or hip" value="${esc(fQ)}"></label>
    <details class="fold fx-more" id="fx-more"${fMore || fArea || fGear || fSup || fHlpOn ? " open" : ""}><summary>More filters</summary><div class="fx-sels">${sel("area", "Area or goal", fArea, Object.entries(AREAS).map(([k, v]) => [k, v[0]]))}${sel("gear", "Equipment", fGear, Object.entries(GEAR))}${sel("sup", "Support", fSup, Object.entries(SUP))}</div>
    <div class="chips fx-flt"><button type="button" aria-pressed="${fHlpOn}" data-fxhon>Helped me before</button></div><p class="muted sm">Groups are for finding moves. They don't say what's right for you.</p></details>
    <div id="fx-res">${findRes()}</div></section>`;
}
function bRows(m) {
  $$("[data-fxpf]", m).forEach((b) => b.onclick = toPf);
  $$("[data-fxfav]", m).forEach((b) => b.onclick = () => { const f = fit(), id = b.dataset.fxfav, i = f.fav.indexOf(id); i < 0 ? f.fav.push(id) : f.fav.splice(i, 1); save(); paint(); });
  $$("[data-fx]", m).forEach((b) => b.onclick = () => { stopTick(); wake(false); fEx = b.dataset.fx; fSess = null; R = null; render(); scrollTo(0, 0); });
}
function bFind(m) {
  const q = $("#fx-q", m); if (!q) return;
  const draw = () => { const r = $("#fx-res"); if (!r) return; r.innerHTML = findRes(); bRows(r); const c = $("[data-fxclr]", r); if (c) c.onclick = () => { fQ = fArea = fGear = fSup = ""; fHlpOn = false; paint(); setTimeout(() => { const i = $("#fx-q"); if (i) { i.value = ""; i.focus({ preventScroll: true }); } }, 0); }; };
  q.oninput = () => { fQ = q.value.slice(0, 60); draw(); };
  $("#fx-s-area", m).onchange = (e) => { fArea = AREAS[e.target.value] ? e.target.value : ""; draw(); }; $("#fx-s-gear", m).onchange = (e) => { fGear = GEAR[e.target.value] ? e.target.value : ""; draw(); }; $("#fx-s-sup", m).onchange = (e) => { fSup = SUP[e.target.value] ? e.target.value : ""; draw(); };
  $("#fx-more", m).ontoggle = (e) => { fMore = e.target.open; };
  const h = $("[data-fxhon]", m); h.onclick = () => { fHlpOn = !fHlpOn; h.setAttribute("aria-pressed", fHlpOn); draw(); };
  draw();
}
/* "Last time" never passes one version off as another. Older sets have no version, and it says so. */
function lastTxt(e) {
  const L = [...fit().log].reverse().filter((l) => l.ex === e.id && l.d !== today()), V = vers(e); if (!L.length) return "";
  const one = (l) => `(${dayLbl(l.d).toLowerCase()}): ${logLbl(l, e)}${V.length && !vName(e, l.v) ? ", version not recorded" : ""}`;
  if (!V.length || !R.v) return `Last time ${one(L[0])}`;
  const s = L.find((l) => l.v === R.v); return s ? `Last time, ${vName(e, R.v)} ${`(${dayLbl(s.d).toLowerCase()}): ${logLbl({ ...s, v: "" }, e)}`}` : `No ${vName(e, R.v)} recorded before today. Last time ${one(L[0])}`;
}
function moreInfo(e) {
  const I = INFO[e.id]; if (!I?.src) return "";
  return `<details class="fold fx-info"><summary>Setup, source and limits</summary><p class="sm"><b>Setup:</b> ${esc(I.setup)}</p><p class="sm"><b>Equipment:</b> ${GEAR[gearOf(e)]}. <b>Support:</b> ${SUP[supOf(e)]}.</p><p class="sm"><b>Steps based on:</b> ${I.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join("; ")}.</p><p class="sm muted">${esc(I.lim)} It isn't a treatment and may not suit you. If someone treating you gave you other instructions, use theirs.</p></details>`;
}
function runPanel(e) {
  const p = R, side = sided(e) ? (p.side ? "Second side" : "First side") : "";
  if (p.phase === "ask") return `<div class="fx-run ph-ask" role="group" aria-label="How much did you do?">
    <p class="fx-sub">Set ${p.set} of ${p.sets}. How much did you do?</p>
    <label class="fx-num fx-askl"><span>${isHold(e) ? "Seconds" : "Reps"}${sided(e) ? " each side" : ""}</span><input id="fx-askn" inputmode="numeric" value="${esc(p.askN)}"></label>
    <p class="muted sm">The timer can't tell what you did. Change the number if it was less or more.</p>
    <div class="cta-row fx-ctl"><button class="btn primary lg" id="fx-asks">Save this set</button><button class="btn ghost lg" id="fx-askx">Didn't do it</button></div></div>`;
  const big = p.phase === "count" ? p.left : p.phase === "switch" ? p.left : p.phase === "rest" ? secs(p.left) : p.phase === "work" ? (isHold(e) ? secs(p.left) : p.n) : p.phase === "done" ? "✓" : "";
  const sub = { idle: `Set 1 of ${p.sets}`, ready: `Rest's over. Set ${p.set} of ${p.sets}`, count: "Get ready", switch: "Switch sides", rest: `Rest. Set ${p.set + 1} of ${p.sets} is next`, done: (p.ok || 0) >= p.sets ? `All ${p.sets} sets done` : `${p.ok || 0} of ${p.sets} sets saved`, paused: "Paused" }[p.phase] || `Set ${p.set} of ${p.sets}${side ? ` · ${side}` : ""}`;
  const unit = p.phase === "work" && !isHold(e) ? `of ${esc(p.amt)} reps` : p.phase === "work" ? "left" : "";
  const tap = p.phase === "work" && !p.pace && !isHold(e);
  let ctl = "";
  if (p.phase === "idle" || p.phase === "ready") ctl = `<button class="btn primary lg" id="fx-go">Start set ${p.set}</button>`;
  else if (tap) ctl = `${sided(e) && !p.side ? `<button class="btn ghost lg" id="fx-side">Next side</button>` : ""}<button class="btn primary lg" id="fx-end">Set done${p.n ? ` (${p.n})` : ""}</button>`;
  else if (["count", "work", "switch"].includes(p.phase)) ctl = `<button class="btn ghost lg" id="fx-pause">Pause</button><button class="btn ghost lg" id="fx-end">End set now</button>`;
  else if (p.phase === "paused") ctl = `<button class="btn primary lg" id="fx-resume">Resume</button><button class="btn ghost lg" id="fx-end">End set now</button><button class="btn ghost lg" id="fx-toss">Delete this set</button>`;
  else if (p.phase === "rest") ctl = `<button class="btn ghost lg" id="fx-more15">+15 sec</button><button class="btn primary lg" id="fx-skip">Skip rest</button>`;
  else if (p.phase === "done") ctl = `<button class="btn ghost lg" id="fx-again">Do another set</button><button class="btn primary lg" id="fx-fin">${inPf() ? "Finish and go back to my pain plan" : fSess && fSess.id === e.id ? (fSess.opt ? "Back to the workout" : "Back to the plan") : "Back to the list"}</button>`;
  return `<div class="fx-run ph-${p.phase}" aria-live="polite">
    <p class="fx-sub" id="fx-sub">${esc(sub)}</p>
    ${tap ? `<button class="fx-tap" id="fx-tap" aria-label="Count a rep"><b id="fx-big">${big}</b><span>tap each rep</span></button>` : `<p class="fx-big"><b id="fx-big">${big}</b><span id="fx-unit">${unit}</span></p>`}
    ${p.phase === "work" && p.pace ? `<div class="fx-beat" style="--pace:${+p.pace || 0}s" aria-hidden="true"><i></i></div>` : ""}
    <div class="cta-row fx-ctl">${ctl}</div>
    ${inPf() && p.ok && (p.phase === "rest" || p.phase === "ready") ? `<div class="cta-row"><button class="btn ghost" data-fxpf>Finish here and go back to my pain plan</button></div>` : ""}
    ${p.phase === "rest" ? `<a class="fx-pop" href="#wrap" data-clk="wrap">Pop some bubble wrap while you rest</a>` : ""}
  </div>`;
}
const pfBar = () => inPf() ? `<div class="fx-pfbar"><button class="btn ghost sm" data-fxpf>← Return to pain plan</button><span class="muted sm">Sets you log here show up on it.</span></div>` : "";
const toPf = () => { const id = fPf; leave(); R = null; fEx = null; fSess = null; fPf = null; fArea = ""; H.pfBack(id); };
/* Sets logged from one pain plan, grouped by move, straight from the log. The plan never keeps a copy, so Delete and Undo stay true everywhere. */
function pfSets(id) { const by = new Map(); if (id) for (const l of fit().log) if (l && l.pf === id) { const e = exBy(l.ex); if (e) by.has(e.id) ? by.get(e.id).push(l) : by.set(e.id, [l]); } return [...by].map(([ex, L]) => { const e = exBy(ex), T = L.map((l) => l.t).filter(tOK); return { ex, name: e.name, n: L.length, txt: L.map((l) => logLbl(l, e)).join(", "), ids: L.map((l) => l.id), L: L.map((l) => ({ id: l.id, t: l.t })), at: T.length ? Math.max(...T) : 0 }; }); }
function vEx(e) {
  if (!e) { fEx = null; return vHome(); }
  if (!R || R.ex !== e.id) R = newRun(e);
  const p = plan(e), f = fit(), tl = f.log.filter((l) => l.ex === e.id && l.d === today());
  const I = INFO[e.id] || {}, V = vers(e), prev = lastTxt(e);
  const busy = !["idle", "done", "ready"].includes(R.phase);
  const num = (id, lbl, v, min, max, step = 1) => `<label class="fx-num"><span>${lbl}</span><span class="fx-step"><button type="button" data-fxstep="${id}" data-d="-${step}" aria-label="Less">−</button><input id="fx-${id}" inputmode="numeric" value="${esc(v)}" data-min="${min}" data-max="${max}" ${busy ? "disabled" : ""}><button type="button" data-fxstep="${id}" data-d="${step}" aria-label="More">+</button></span></label>`;
  return `<section class="fx fx-ex">
    ${pfBar()}
    <div class="g-toprow"><button class="btn ghost sm" id="fx-list" hidden>← ${fSess && fSess.id === e.id ? (fSess.opt ? "Workout" : "Starter plan") : "Exercise"}</button><span class="fx-tr">${H.hasLinked("ex:" + e.id) ? `<span class="muted sm">On your list</span>` : `<button class="btn ghost sm" data-fxlist="ex:${e.id}">Add to my list</button>`}<button class="btn ghost sm fx-fav2" data-fxfav="${esc(e.id)}" aria-pressed="${f.fav.includes(e.id)}">${f.fav.includes(e.id) ? "★ Favorite" : "☆ Favorite"}</button></span></div>
    <p class="eyebrow">${esc(FCAT.find(([k]) => k === e.cat)[1])} · ${POS[e.pos]}</p><h1>${esc(e.name)}</h1>${I.goal ? `<p class="fx-goal">${esc(I.goal)}</p>` : ""}${I.aka && I.src ? `<p class="muted sm">Also called: ${esc(I.aka)}</p>` : ""}
    ${window.NMFig ? NMFig.html(e.id, "How to do " + e.name) : ""}
    <p class="fx-how">${esc(e.how)}</p>
    ${e.easy ? `<p class="sm"><b>Easier:</b> ${esc(e.easy)}</p>` : ""}${e.watch ? `<p class="sm fx-watch"><b>Watch:</b> ${esc(e.watch)}</p>` : ""}
    ${I.alt ? `<div class="fx-alts"><p class="sm"><b>${e.cat === "bal" ? "Different moves with a hand on the counter." : "Other moves for the same area."}</b> Each keeps its own log.</p><div class="chips">${I.alt.map(exBy).filter(Boolean).map((x) => `<button type="button" data-fx="${x.id}">${esc(x.name)}</button>`).join("")}</div></div>` : ""}
    ${moreInfo(e)}
    <div class="chips fx-flt"><button type="button" data-fxhlp aria-pressed="${hlp().includes(e.id)}">Helped me before</button></div>
    ${fSess && fSess.id === e.id && (fSess.opt || prog()) ? `<p class="fx-pb sm"><b>${fSess.opt ? "Optional workout" : `Starter plan, week ${pWeek(prog().n) + 1}`}:</b> ${fSess.sets} ${fSess.sets === 1 ? "set" : "sets"} of ${esc(amtLbl(e, fSess.amt))}${sided(e) ? " each side" : ""}. Finish all sets to check it off.</p>` : ""}
    ${V.length ? `<div class="fld"><span id="fx-vl">Which version are you doing? Optional.</span><div class="chips" role="group" aria-labelledby="fx-vl">${V.map(([k, l]) => `<button type="button" data-fxv="${k}" aria-pressed="${R.v === k}">${l}</button>`).join("")}</div></div>` : ""}
    ${prev ? `<p class="muted sm" id="fx-last">${esc(prev)}</p>` : ""}
    ${runPanel(e)}
    <div class="fx-set">
      ${num("sets", "Sets", R.sets, 1, 10)}${num("amt", isHold(e) ? "Seconds" : sided(e) ? "Reps each side" : "Reps", R.amt, 1, isHold(e) ? 1800 : 100, isHold(e) ? 5 : 1)}${e.cat === "kb" ? num("wt", "Weight (lb)", R.wt || 0, 0, 200, 5) : ""}
    </div>
    ${I.ld ? `<label class="fld fx-ld"><span>Weight of the ball or object (lb). Optional, only if you know it.</span><input id="fx-ld" inputmode="decimal" autocomplete="off" maxlength="6" value="${esc(R.ld || "")}"></label>` : ""}
    ${isHold(e) ? "" : `<div class="fld"><span>Rep pace: the app beeps when it's time for the next rep. Beep every:</span><div class="chips" role="radiogroup" aria-label="Rep timer">${PACES.map(([v, l]) => `<button role="radio" aria-checked="${R.pace === v}" data-fxpace="${v}" ${busy ? "disabled" : ""}>${l}</button>`).join("")}</div></div>`}
    <div class="fld"><span>Rest between sets</span><div class="chips" role="radiogroup" aria-label="Rest">${RESTS.map((v) => `<button role="radio" aria-checked="${f.rest === v}" data-fxrest="${v}">${v < 60 ? v + " sec" : (v / 60) + " min"}</button>`).join("")}</div></div>
    <div class="chips fx-flt"><button aria-pressed="${esc(f.snd)}" data-fxsnd>Beeps</button><button aria-pressed="${esc(f.buzz)}" data-fxbuzz>Vibrate</button></div>
    <section class="fx-log"><h2>Today</h2>${tl.length ? `<ul>${tl.map((l, i) => `<li><span>Set ${i + 1}: ${esc(logLbl(l, e))}</span><button class="btn ghost sm" data-fxdel="${esc(l.id)}" aria-label="Delete set ${i + 1}">Delete</button></li>`).join("")}</ul>` : `<p class="muted sm">No sets yet today.</p>`}</section>
  </section>`;
}
// Light repaint of just the running numbers, so the timer doesn't rebuild the page every second
function paintRun() {
  const e = exBy(R?.ex); if (!e || !$("#fx-big")) return;
  if (R.phase === "work" && !isHold(e) && !R.pace) return paint();
  const box = document.querySelector(".fx-run"); if (!box) return;
  const tmp = document.createElement("div"); tmp.innerHTML = runPanel(e); const nb = tmp.firstElementChild;
  if (box.className !== nb.className || !!box.querySelector("[data-fxpf]") !== !!nb.querySelector("[data-fxpf]") || box.querySelector(".fx-ctl").innerHTML !== nb.querySelector(".fx-ctl").innerHTML || !!box.querySelector(".fx-beat") !== !!nb.querySelector(".fx-beat")) return paint();
  $("#fx-big").textContent = nb.querySelector("#fx-big").textContent; $("#fx-sub").textContent = nb.querySelector("#fx-sub").textContent;
  const u = $("#fx-unit"), nu = nb.querySelector("#fx-unit"); if (u && nu) u.textContent = nu.textContent;
  const bt = box.querySelector(".fx-beat i"); if (bt) { bt.style.animation = "none"; void bt.offsetWidth; bt.style.animation = ""; }
}
function paint() { if (document.body.dataset.view === "fit") { const y = scrollY; render(); scrollTo(0, y); } }
function setPlan(e, k, v) { const f = fit(); f.set[e.id] ||= {}; f.set[e.id][k] = v; save(); }

function pMark(id) { if (fSess?.opt && fSess.id === id && fit().now) { ansOf(fit().now)[id] = "y"; save(); return; } const P = prog(); if (!P || !fSess || fSess.id !== id || P.n >= P_N) return; if (!P.done.includes(id)) { P.done.push(id); dMark(P, id); save(); } }
/* A plan session is saved as what you said you did. Only a whole session moves the plan on.
   Checking the task off on the List is not a record of the movements, so on its own it never moves the plan. */
const upWk = (n) => holdOn() && pDay(n) === 2 && pWeek(n) < 3; // the button that moves a held plan up says so
const nextN = (n) => holdOn() && pDay(n) === 2 ? n - 1 : n + 1; // amounts held: sessions keep alternating inside the same week
const saidSes = (P) => sesL().find((x) => x?.k === "plan" && x.end === "said" && x.d === today() && x.n === P.n && x.tr === P.track);
function pWork(P) { const M = pMoves(P.track, P.n).map((x) => x.id), S2 = P.sid ? new Set(fit().log.filter((l) => l.ss === P.sid).map((l) => l.ex)) : new Set(); return { M, did: M.filter((id) => P.done.includes(id)), part: M.filter((id) => !P.done.includes(id) && S2.has(id)) }; }
const dnOf = (P) => obj(P.dn) ? P.dn : {}, dMark = (P, id) => { P.dn = { ...dnOf(P), [id]: today() }; }; // the day each movement was checked, so an old check isn't counted as today
const reSet = (a, b) => fit().log.forEach((l) => { if (l.ss === a) l.ss = b; });
const recPlan = () => sesL().find((x) => x?.k === "plan" && x.end !== "said" && x.d === today() && !x.lk && arr(prog()?.hist).some((h) => h.ss === x.id)); // this plan's own, never one from a plan stopped today
const counted = (key) => key === "plan" ? !!prog() && !pWork(prog()).did.length && !!recPlan() : String(key).startsWith("day:") && fit().log.some((l) => l.ex === key && l.d === today() && l.ss); // already recorded on Exercise today, Move included
function pFinish(fromTask, lk) {
  const P = prog(); if (!P || P.n >= P_N) return; const { M, did, part } = pWork(P), full = did.length === M.length, old = fromTask && [...did, ...part].some((id) => dnOf(P)[id] !== today()), work = old ? 0 : did.length + part.length; // checks from an earlier day wait for you to finish them yourself
  if (!work) {
    const had = fromTask && recPlan(); if (had) { had.lk = lk; save(); return; } // unchecked and checked again: still the session recorded today
    if (!fromTask) return toast("Check off what you did first. Nothing was saved.");
    if (!saidSes(P)) sesL().push({ id: uid(), d: today(), t: Date.now(), k: "plan", tr: P.track, n: P.n, s: M, did: [], sk: [], end: "said", ...(lk ? { lk } : {}) }); H.linkDone?.("move"); save(); return;
  }
  const was = JSON.stringify(P), said = !fromTask && saidSes(P), id = said ? said.id : P.sid || uid(), saidWas = said && JSON.stringify(said), fl = uid(), sid = P.sid; if (!fromTask && !said) H.moved?.(fl);
  const mv = H.linkDone?.("move"), rec = { id, d: today(), t: Date.now(), k: "plan", tr: P.track, n: P.n, s: M, did, sk: [], ...(part.length ? { st: part } : {}), end: full ? "full" : "stop", pl: Object.fromEntries(pMoves(P.track, P.n).map((x) => [x.id, [x.sets, x.amt]])), ...(lk || said?.lk ? { lk: lk || said.lk } : {}) };
  const back = said?.lk && H.relink?.(said.lk, id); if (said) { if (sid) reSet(sid, id); sesL().splice(sesL().indexOf(said), 1, rec); } else sesL().push(rec);
  const to = full ? nextN(P.n) : P.n; P.hist.push({ n: P.n, d: today(), moves: did.length, of: M.length, end: rec.end, ss: id, to, ...(lk ? { lk, pd: [...P.done], pa: P.ask } : {}) });
  P.n = to; P.done = []; delete P.sid; P.ask = full && P.n < P_N; if (!full) event("short", "plan", id); save();
  if (fromTask) return; // the list's own "Done" toast takes over
  const linked = H.linkDone("plan");
  render(); $(".fx-plan")?.scrollIntoView({ block: "start" });
  const msg = !full ? `Saved: ${did.length} of ${M.length} movements${part.length ? `, ${part.length} partly` : ""}. The plan stays on this session.` : P.n >= P_N ? "That's all 4 weeks. Seriously, nice work." : pDay(P.n) === 0 ? `Week ${pWeek(P.n - 1) + 1} done. Week ${pWeek(P.n) + 1} adds a little.` : (daily(P.track) ? (P.track === "pt" ? "Session done. These are light enough for daily, unless your PT said otherwise." : "Session done. Stretching daily is fine if it feels good.") : "Session done. Rest a day before the next one.");
  toast(msg + (linked ? " Checked off your list too." : ""), () => { if (back) back(); dropSes(id); if (said) { if (sid) reSet(id, sid); sesL().push(JSON.parse(saidWas)); } fit().prog = JSON.parse(was); H.undoLinked?.(linked); H.undoLinked?.(mv); H.unlinkTrk?.(fl); save(); render(); }); /* v338: Undo also unchecks the list tasks this session checked off; the moves you did stay logged */
}
/* Switching or stopping a plan keeps its sessions under fit.past. Returns an undo. */
function setProg(np) { const f = fit(), was = f.prog, pl = f.wkp; let kept = null; if (obj(was) && arr(was.hist).length) { kept = { id: uid(), ...was, end: today() }; delete kept.sid; lst("past").push(kept); } delete f.wkp; if (np) f.prog = np; else delete f.prog; save();
  return () => { const F = fit(); if (kept) F.past = lst("past").filter((x) => x?.id !== kept.id); if (was) F.prog = was; else delete F.prog; if (pl) F.wkp = pl; save(); render(); }; }
function vProg() {
  const P = prog();
  if (!P) return `<section class="fx-plan fx-sec"><p class="eyebrow">New here?</p><h2>4-week starter plan</h2><p class="muted sm">Three short sessions a week, about 15 minutes each. It adds a few reps each week, then a third set. It counts sessions, not dates, so a missed day just waits for you. Pick one:</p>
    <div class="fx-tracks">${Object.entries(PROG).map(([k, T]) => `<button class="fx-track" data-ptrack="${k}"><b>${esc(T.name)}</b><span>${esc(T.desc)}</span></button>`).join("")}</div></section>`;
  const T = PROG[P.track]; if (!Array.isArray(P.hist)) P.hist = []; if (!Array.isArray(P.done)) P.done = [];
  if (P.n >= P_N) return `<section class="fx-plan fx-sec done"><p class="eyebrow">Starter plan · ${esc(T.name)}</p><h2>All 4 weeks done</h2><p class="muted sm">${P.hist.length} sessions logged. Keep going with week 4 on repeat, try another track, or build your own from the list below.</p><div class="cta-row"><button class="btn primary" data-fxcheck>Recheck my fitness</button><button class="btn ghost" id="fx-pagain">Repeat week 4</button><button class="btn ghost" id="fx-pquit">Pick a different track</button></div></section>`;
  const w = pWeek(P.n), d = pDay(P.n), M = pMoves(P.track, P.n), all = M.every((x) => P.done.includes(x.id)), W = pWork(P), said = saidSes(P);
  const last = P.hist[P.hist.length - 1], gap = last && last.d === today();
  const ask = P.ask && last ? `<div class="fx-feel"><p class="sm"><b>How did the last session feel?</b> ${fit().auto === 1 ? (holdOn() ? "The plan can step back. It asks before going up." : "The plan adjusts.") : "You see any change to the plan before it happens."}</p><div class="chips"><button data-pfeel="easy">Too easy</button><button data-pfeel="ok">About right</button><button data-pfeel="hard">Too much</button></div></div>` : "";
  const bar = Array.from({ length: P_N }, (_, i) => `<i class="${i < P.n ? "on" : i === P.n ? "now" : ""}"></i>`).join("");
  return `<section class="fx-plan fx-sec"><p class="eyebrow">Starter plan · ${esc(T.name)}</p><h2>Week ${w + 1}, session ${d + 1} of 3</h2>
    <div class="fx-pbar" role="img" aria-label="${esc(P.n)} of ${P_N} sessions done">${bar}</div>
    ${ask}${propCard()}
    ${said ? `<p class="sm fx-said"><b>You checked this off on your List today.</b> The movements weren't recorded, so the plan hasn't moved. Check off what you did below if you'd like to record it.</p>` : ""}
    ${holdOn() ? `<p class="sm">Amounts stay at week ${w + 1} until you change them, however many sessions you finish.</p>` : ""}
    ${T.setup ? `<p class="fx-setup sm">${esc(T.setup)}</p>` : ""}
    <p class="muted sm">${["Week 1: easy on purpose. Learn the moves.", "Week 2: a couple more reps.", "Week 3: a third set.", "Week 4: a few more reps. Last week."][w]}${gap && !daily(P.track) ? " You already did one today. Resting a day between sessions is fine too." : ""} Tap a move to start its timer. Bad day? Do one move. It counts, and the plan waits here for you.</p>
    <ul class="fx-list fx-pl">${M.map((x) => { const e = exBy(x.id), ok = P.done.includes(x.id); return `<li class="${ok ? "ok" : ""}"><button class="fx-row" data-pmv="${esc(x.id)}"><span class="fx-n">${esc(e.name)}</span><span class="fx-m">${x.sets} ${x.sets === 1 ? "set" : "sets"} of ${esc(amtLbl(e, x.amt))}${sided(e) ? " each side" : ""} · ${POS[e.pos]}</span></button><button class="fx-fav fx-chk" data-pchk="${esc(x.id)}" aria-pressed="${ok}" aria-label="${ok ? "Uncheck" : "Check off"} ${esc(e.name)}">${ok ? "✓" : ""}</button></li>`; }).join("")}</ul>
    <div class="cta-row">${H.hasLinked("plan") ? "" : `<button class="btn ghost" data-fxlist="plan">Add sessions to my list</button>`}${W.did.length || W.part.length ? `<button class="btn ${all ? "primary" : "ghost"}" id="fx-pfin">${all ? "Finish session" : `Stop here, save ${W.did.length} of ${M.length}`}</button>` : ""}${all ? "" : `<button class="btn ghost" id="fx-pall">I did all of it</button>`}</div>
    <details class="fx-pmore"><summary>Too hard, or need a change?</summary><p class="muted sm">If a week felt rough, repeat it. Moving up only when it feels OK is the whole trick.</p><div class="cta-row"><button class="btn ghost sm" id="fx-prep">Repeat ${d === 0 && P.n > 0 ? "last" : "this"} week</button><button class="btn ghost sm" id="fx-pnext">${upWk(P.n) ? `Move up to week ${w + 2}` : "Skip to the next session"}</button><button class="btn ghost sm" id="fx-pquit">Stop the plan</button></div></details>
  </section>`;
}
function bFit(m) {
  const rp = m.querySelector("[data-fx-rep]"); if (rp) rp.onclick = () => H.report();
  if (fSet) return bSet(m);
  if (fDay && !fEx) return bDay(m);
  bCards(m); bProp(m);
  if (fChk) return bCheck(m);
  $$("[data-fxcheck]", m).forEach((b) => b.onclick = () => { fChk = { i: -1, a: {} }; render(); scrollTo(0, 0); });
  bWeek(m);
  $$("[data-fxevery]", m).forEach((b) => b.onclick = () => { fit().every = +b.dataset.fxevery; save(); paint(); toast(`Full check every ${fit().every} week${fit().every === 1 ? "" : "s"}. Weekly check-ins in between.`); });
  $("#fx-back", m) && ($("#fx-back", m).onclick = () => { leave(); H.back(); });
  const all = $("#fx-all", m); if (all) all.ontoggle = () => { fAll = all.open; };
  $$("[data-fxci]", m).forEach((b) => b.onclick = () => { leave(); H.checkin?.(); });
  $$("[data-day]", m).forEach((b) => b.onclick = () => { leave(); open({ day: b.dataset.day }); render(); scrollTo(0, 0); });
  $$("[data-fxcat]", m).forEach((b) => b.onclick = () => { fCat = b.dataset.fxcat; render(); });
  $$("[data-fxf]", m).forEach((b) => b.onclick = () => { if (b.dataset.fxf === "floor") fNoFloor = !fNoFloor; else fSeat = !fSeat; render(); });
  bRows(m); bFind(m);
  $$("[data-pmv]", m).forEach((b) => b.onclick = () => { const P = prog(), mv = pMoves(P.track, P.n).find((x) => x.id === b.dataset.pmv); fPf = null; fSess = mv; fEx = mv.id; R = null; render(); scrollTo(0, 0); });
  $$("[data-ptrack]", m).forEach((b) => b.onclick = () => { setProg({ track: b.dataset.ptrack, n: 0, done: [], hist: [], start: today() }); render(); $(".fx-plan")?.scrollIntoView({ block: "start" }); });
  $$("[data-pchk]", m).forEach((b) => b.onclick = () => { const P = prog(), id = b.dataset.pchk, i = P.done.indexOf(id); P.sid ||= uid(); if (i < 0) { P.done.push(id); dMark(P, id); } else P.done.splice(i, 1); save(); paint(); });
  $$("[data-fxlist]", m).forEach((b) => b.onclick = () => { const k = b.dataset.fxlist; if (k === "plan") { const P = prog(); H.addLinked({ fit: "plan", title: `Starter plan: ${PROG[P.track].name.toLowerCase().replace("pt-", "PT-")} session`, rep: daily(P.track) ? 1 : 2, mins: 15, eff: P.track === "seat" || daily(P.track) ? 1 : 2, notes: "Opens the Exercise screen.\nFinish the session there and this checks itself off." }); } else { const e = exBy(k.slice(3)); H.addLinked({ fit: k, title: `Exercise: ${e.name.toLowerCase().replace("pt-", "PT-")}`, rep: 0, mins: 5, eff: e.cat === "seat" || e.cat === "yoga" || e.cat === "pt" ? 1 : 2, notes: e.how }); } paint(); });
  if (scrollTo_) { const t = scrollTo_; scrollTo_ = null; setTimeout(() => $(t)?.scrollIntoView({ block: "start" }), 30); }
  $$("[data-pfeel]", m).forEach((b) => b.onclick = () => {
    const P = prog(), was = JSON.stringify(P), f = b.dataset.pfeel, full = P.hist.filter((h) => h?.end !== "stop"), last = full[full.length - 1], prev = full[full.length - 2]; if (!last) return; last.feel = f; P.ask = false; let msg = "Good. That's the right spot.", to = null, say = "";
    if (f === "hard") { to = Number.isInteger(last.n) ? last.n : Math.max(0, P.n - 1); say = `Repeat the last session (week ${pWeek(to) + 1}, session ${pDay(to) + 1}).`; msg = "Noted. Steady beats fast."; }
    else if (f === "easy" && prev?.feel === "easy" && pWeek(P.n) < 3) { to = (pWeek(P.n) + 1) * 3; say = `Two easy sessions in a row. Move up to week ${pWeek(to) + 1}.`; msg = "Noted."; }
    else if (f === "easy") msg = "Noted.";
    const done = to != null && propose(to, say); save(); render(); $(".fx-plan")?.scrollIntoView({ block: "start" }); toast(done || msg, () => { fit().prog = JSON.parse(was); delete fit().wkp; save(); render(); });
  });
  const pf = $("#fx-pfin", m); if (pf) pf.onclick = () => pFinish();
  const pal = $("#fx-pall", m); if (pal) pal.onclick = () => { const P = prog(); P.sid ||= uid(); P.done = pMoves(P.track, P.n).map((x) => x.id); P.done.forEach((id) => dMark(P, id)); save(); paint(); setTimeout(() => $("#fx-pfin")?.focus({ preventScroll: true }), 0); };
  const pnx = $("#fx-pnext", m); if (pnx) pnx.onclick = () => { const P = prog(), was = JSON.stringify(P); P.n = upWk(P.n) ? P.n + 1 : nextN(P.n); P.done = []; delete P.sid; P.ask = false; save(); render(); toast(`Now on week ${pWeek(P.n) + 1}, session ${pDay(P.n) + 1}. Nothing was recorded as done.`, () => { fit().prog = JSON.parse(was); save(); render(); }); };
  const pr = $("#fx-prep", m); if (pr) pr.onclick = () => { const P = prog(), was = JSON.stringify(P); P.n = pWeek(P.n) * 3 - (pDay(P.n) === 0 && P.n > 0 ? 3 : 0); P.n = Math.max(0, P.n); P.done = []; delete P.sid; save(); render(); toast(`Back to week ${pWeek(P.n) + 1}, session 1. No shame in a second lap.`, () => { fit().prog = JSON.parse(was); save(); render(); }); };
  const pq = $("#fx-pquit", m); if (pq) pq.onclick = () => { const undo = setProg(null); render(); toast("Plan stopped. Its sessions and your logged sets stay in your history.", undo); };
  const pa = $("#fx-pagain", m); if (pa) pa.onclick = () => { const P = prog(); P.n = 9; P.done = []; P.lap = (P.lap || 0) + 1; save(); render(); };
  const e = fEx && exBy(fEx); if (!e) return;
  $("#fx-list", m).onclick = () => { if (inPf() && fPfOne) return toPf(); const back = fSess; leave(); fEx = null; fSess = null; render(); if (back) $(".fx-plan")?.scrollIntoView({ block: "start" }); else scrollTo(0, 0); };
  $$("[data-fxv]", m).forEach((b) => b.onclick = () => { const k = b.dataset.fxv; R.v = R.v === k ? "" : k; paint(); setTimeout(() => $(`[data-fxv="${k}"]`)?.focus({ preventScroll: true }), 0); });
  const hb = $("[data-fxhlp]", m); if (hb) hb.onclick = () => { const f = fit(), L = f.hlp = [...hlp()], i = L.indexOf(e.id); i < 0 ? L.push(e.id) : L.splice(i, 1); save(); hb.setAttribute("aria-pressed", i < 0); toast(i < 0 ? "Marked. It's your own note, not proof that it works." : "Mark removed."); };
  const ld = $("#fx-ld", m); if (ld) ld.onchange = () => { const s = ld.value.trim().replace(",", "."), n = Math.round(+s * 10) / 10; if (!s) { R.ld = ""; return; } if (!(n > 0 && n <= 200)) { ld.value = R.ld || ""; return toast("Use a number from 0.1 to 200, or leave it empty."); } R.ld = n; ld.value = n; };
  const go = $("#fx-go", m); if (go) go.onclick = () => begin(e);
  const tap = $("#fx-tap", m); if (tap) tap.onpointerdown = (ev) => { ev.preventDefault(); R.n++; beep(R.n >= R.amt ? 880 : 440, 0.06); buzz(20); paint(); setTimeout(() => $("#fx-tap")?.focus(), 0); };
  const side = $("#fx-side", m); if (side) side.onclick = () => { R.side = 1; beep(660, 0.15); paint(); };
  const end = $("#fx-end", m); if (end) end.onclick = () => { stopTick(); if (sided(e) && !R.pace && !isHold(e)) R.side = 1; R.side = 1; afterWork(e, true); };
  const as = $("#fx-asks", m); if (as) as.onclick = () => { const n = Math.min(3600, Math.round(+$("#fx-askn", m).value || 0)); if (n < 1) { R.phase = "ready"; R.n = 0; R.side = 0; R.askAt = 0; return paint(); } setDone(e, n); };
  const ax = $("#fx-askx", m); if (ax) ax.onclick = () => { R.phase = "ready"; R.n = 0; R.side = 0; R.askAt = 0; paint(); };
  const pause = $("#fx-pause", m); if (pause) pause.onclick = () => { stopTick(); R.prev = R.phase; R.phase = "paused"; paint(); };
  const res = $("#fx-resume", m); if (res) res.onclick = () => { R.phase = R.prev || "work"; startTick(e); paint(); };
  const toss = $("#fx-toss", m); if (toss) toss.onclick = () => { stopTick(); R.phase = R.set > 1 || fit().log.some((l) => l.ex === e.id && l.d === today()) ? "ready" : "idle"; R.n = 0; R.side = 0; wake(false); paint(); };
  const more = $("#fx-more15", m); if (more) more.onclick = () => { R.left += 15; paintRun(); };
  const skip = $("#fx-skip", m); if (skip) skip.onclick = () => { stopTick(); R.set++; R.side = 0; R.n = 0; R.phase = "ready"; paint(); };
  const again = $("#fx-again", m); if (again) again.onclick = () => { R.sets++; R.set++; R.phase = "ready"; paint(); };
  const fin = $("#fx-fin", m); if (fin) fin.onclick = () => { if (inPf()) return toPf(); const back = fSess; R = null; fEx = null; fSess = null; render(); if (back) $(".fx-plan")?.scrollIntoView({ block: "start" }); else scrollTo(0, 0); };
  $$("[data-fxstep]", m).forEach((b) => b.onclick = () => { const i = $("#fx-" + b.dataset.fxstep, m); if (i.disabled) return; i.value = Math.max(+i.dataset.min, Math.min(+i.dataset.max, (+i.value || 0) + +b.dataset.d)); i.dispatchEvent(new Event("change")); });
  ["sets", "amt", "wt"].forEach((k) => { const i = $("#fx-" + k, m); if (!i) return; i.onchange = () => { const v = Math.max(+i.dataset.min, Math.min(+i.dataset.max, Math.round(+i.value || 0))); i.value = v; if (R[k] === v) return; R[k] = v; setPlan(e, k, v); if (k === "sets" && R.set > v) R.sets = R.set; setTimeout(paint, 0); }; });
  $$("[data-fxpace]", m).forEach((b) => b.onclick = () => { R.pace = +b.dataset.fxpace; setPlan(e, "pace", R.pace); paint(); });
  $$("[data-fxrest]", m).forEach((b) => b.onclick = () => { fit().rest = +b.dataset.fxrest; save(); paint(); });
  const snd = $("[data-fxsnd]", m); if (snd) snd.onclick = () => { fit().snd = !fit().snd; save(); paint(); };
  const bz = $("[data-fxbuzz]", m); if (bz) bz.onclick = () => { fit().buzz = !fit().buzz; save(); paint(); };
  $$("[data-fxdel]", m).forEach((b) => b.onclick = () => { const f = fit(), i = f.log.findIndex((l) => l.id === b.dataset.fxdel); if (i < 0) return; const [x] = f.log.splice(i, 1), S0 = sesOf(x.ss), box = S0?.k === "one" ? JSON.stringify(S0) : ""; if (box) libSync(x.ss); save(); paint();
    toast("Set deleted.", () => { const f = fit(); if (box && !sesOf(x.ss)) { const B = JSON.parse(box), o = arr(f.ses).find((q) => q.k === "one" && q.ex === B.ex && q.d === B.d); if (o) x.ss = o.id; else sesL().push(B); } f.log.splice(i, 0, x); if (box) libSync(x.ss); save(); paint(); }); });
}
function leave() { cStop(); fSess = fEx ? fSess : null; stopTick(); wake(false); if (R && !["idle", "done", "ready"].includes(R.phase)) R = null; }
// 28-day activity calendar, Monday first
function calH() {
  const L = fit().log, P = prog(), days = new Set(L.map((l) => l.d)), pd = new Set([...arr(P?.hist), ...arr(fit().past).flatMap((x) => arr(x.hist))].map((h) => h.d));
  const t0 = new Date(today() + "T12:00"), back = (t0.getDay() + 6) % 7 + 21, cells = [];
  for (let i = back; i >= -(6 - (t0.getDay() + 6) % 7); i--) { const d = isoOff(-i), fut = i < 0; cells.push(`<i class="${fut ? "fut" : pd.has(d) ? "plan" : days.has(d) ? "on" : ""}${d === today() ? " now" : ""}" title="${esc(dayLbl(d))}">${+d.slice(8)}</i>`); }
  const n = [...new Set([...days, ...pd])].filter((d) => d >= isoOff(-27)).length;
  return `<section class="fx-cal fx-sec"><h2>Last 4 weeks</h2><p class="muted sm">${n} active day${n === 1 ? "" : "s"}. <span class="fx-key on"></span> moved <span class="fx-key plan"></span> plan session</p><div class="fx-calg" aria-label="Activity calendar"><b>M</b><b>T</b><b>W</b><b>T</b><b>F</b><b>S</b><b>S</b>${cells.join("")}</div></section>`;
}
// ---- Fitness check (v191): adapts to you. Everyone starts with the gentle tests; maxing one unlocks a harder version.
// Gentle tests adapted for home use from CDC STEADI's chair stand and 4-stage balance tests. Harder tests follow common field tests
// (timed squats, push-ups, curl-ups, sit-and-reach, a 3-minute step test). Body measurements and pulse are optional and stay on this phone.
const CHK_SRC = [["CDC: 30-second chair stand", "https://www.cdc.gov/steadi/media/pdfs/STEADI-Assessment-30Sec-508.pdf"], ["CDC: 4-stage balance test", "https://www.cdc.gov/steadi/media/pdfs/STEADI-Assessment-4Stage-508.pdf"], ["American Heart Association: target heart rates and how to take your pulse", "https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates"], ["CDC: measuring physical activity intensity", "https://www.cdc.gov/physical-activity-basics/measuring/index.html"]];
const CHK = [
  { k: "body", kind: "body", h: "Body measurements", how: "All optional. Same time of day each check if you can, before eating. A soft tape measure for the rest. Skip anything you don't have. These stay on this phone." },
  { k: "hr0", kind: "pulse", h: "Resting pulse", fig: null, how: "Sit quietly for a few minutes first. Two fingers on the inside of your wrist or the side of your neck. Count beats for 15 seconds and multiply by 4, or read a watch. Optional.", fields: [["rest", "Resting pulse, beats per minute"]] },
  { k: "legs", kind: "count", t: 30, hands: true, cant: true, h: "Legs: chair stands", setup: "Sturdy chair without wheels, back against a wall. Sit in the middle, feet flat. Arms crossed on your chest if you can.", how: "Tap Start, then stand all the way up and sit back down, as many times as you comfortably can in 30 seconds. Tap the big button each time you stand. Pushing off with your hands is OK; just tick the box.", unit: "stands" },
  { k: "squat", kind: "count", t: 60, h: "Legs, harder: squats", fig: "squat", show: (a) => a.legs && !a.legs.cant && !a.legs.hands && a.legs.n >= 15, setup: "You maxed the chair stands, so here's the harder version. Feet shoulder-width. A counter in reach is fine.", how: "Squat until your thighs are about level with a chair seat, then stand all the way up. As many good ones as you can in 60 seconds. Stop when your form breaks.", unit: "squats" },
  { k: "push", kind: "count", t: 60, h: "Upper body: push-ups", vers: [["chair", "Chair push-up", "sdip"], ["wall", "Wall", "wallpush"], ["knee", "Knees down", "pushup"], ["full", "Full", "pushup"]], setup: "Pick the hardest version you can do at least a few of with your body straight.", how: "As many as you can in 60 seconds. Resting at the top is fine. Stop when your form breaks or anything pinches.", unit: "push-ups" },
  { k: "core", kind: "count", t: 60, h: "Core: curl-ups", vers: [["lean", "Seated lean-back", "slean"], ["bug", "Dead bug", "deadbug"], ["curl", "Curl-up", "curlup"]], setup: "Pick a version. Seated lean-back: lean back a few inches and return. Dead bug: each side counts as one. Curl-up: hands slide up your thighs to your knees.", how: "Slow and controlled for 60 seconds. Stop if your neck or low back complains.", unit: "reps" },
  { k: "bal", h: "Balance: five stances", t: 10, setup: "Counter in front, chair right behind you, cane in reach. Someone nearby is best. Hold the counter to get set, then let go only if you feel steady.", how: "Try each stance for 10 seconds, easiest first. Stop at the first one you can't hold without grabbing the counter. The timer is there if you want it.", opts: [[0, "I can't stand safely without holding on"], [1, "Feet side by side"], [2, "Half step: one foot's heel by the other's big toe"], [3, "Heel to toe"], [4, "One foot"], [5, "One foot, eyes closed"]], q: "Hardest one you held for 10 seconds?" },
  { k: "reach", h: "Flexibility: seated reach", setup: "Sit near the front of the chair. One leg straight out, heel on the floor, toes up. Other foot flat.", how: "Breathe out and slide both hands down the straight leg as far as is comfortable. No bouncing, no forcing.", opts: [[1, "Knee or above"], [2, "Shin"], [3, "Ankle"], [4, "Toes or past"]], q: "Where did your fingertips get to?" },
  { k: "reach2", h: "Flexibility, harder: floor sit-and-reach", fig: "sfold", show: (a) => a.reach === 4, setup: "You reached your toes, so here's the floor version. Sit on the floor, legs straight, feet a little apart against a wall or step.", how: "Breathe out and slide your hands forward along the floor, one on top of the other. Hold 2 seconds. No bouncing.", opts: [[1, "Short of my toes"], [2, "Fingertips to toes"], [3, "Past my toes"], [4, "Palms flat past my toes"]], q: "How far did you get?" },
  { k: "end", h: "Stamina: seated march", t: 120, up: true, setup: "Sit tall. Fan on if it's warm. Water nearby.", how: "March your knees up and down at an easy, steady pace for up to 2 minutes. Stop whenever you need to and tap I stopped. Stopping early is useful information, not failure." },
  { k: "step", h: "Stamina, harder: 3-minute step test", fig: "stepup", t: 180, up: true, beat: 625, show: (a) => a.end >= 120 && a.legs && !a.legs.cant && a.legs.n >= 12, setup: "You did the full march, so here's the harder version. Bottom stair or a sturdy step about 12 inches high, rail in reach.", how: "Step up, up, down, down with the beeps, about 24 steps a minute, for 3 minutes. Switch the leading foot whenever you like. Stop anytime and tap I stopped." },
  { k: "hr1", kind: "pulse", h: "Pulse after", rest: true, show: (a) => a.end != null || a.step != null, how: "Right after the stamina test, take your pulse. Then rest sitting for 1 minute and take it again. The drop in that minute is your recovery; a bigger drop usually means a fitter heart. Track yours against yourself. Optional.", fields: [["post", "Right after, beats per minute"], ["rec", "1 minute later"]] },
  { k: "gear", h: "Anything to steer the plan?", how: "Pick the one that fits best. It can change which plan you get.", opts: [[1, "A physical therapist gave me home exercises"], [2, "Standing work is hard right now, but I can lie down"], [3, "I have a kettlebell"], [4, "I'd like to work toward jogging"], [0, "None of these"]] },
];
const LVW = ["Seated for now", "Building", "Solid", "Strong", "Athletic"];
const BALW = ["Holding on", "Feet side by side", "Half step", "Heel to toe", "One foot", "One foot, eyes closed"], REACHW = ["", "Knee", "Shin", "Ankle", "Toes"], REACH2W = ["", "Floor: short of toes", "Floor: to toes", "Floor: past toes", "Floor: palms past toes"];
const VERW = { chair: "chair", wall: "wall", knee: "knee", full: "full", lean: "seated lean-backs", bug: "dead bugs", curl: "curl-ups" };
const BODYF = [["wt", "Weight", "lb"], ["waist", "Waist", "in"], ["hips", "Hips", "in"], ["chest", "Chest", "in"], ["arm", "Upper arm", "in"], ["thigh", "Thigh", "in"]];
let fChk = null; // {i, a:{}, tm:{left, n, el, run, done}}
let ctick = null, cbeat = null;
const checks = () => (fit().checks ||= []);
const shown = (s, a) => !s.show || s.show(a);
function cStop() { if (ctick) { clearInterval(ctick); ctick = null; } if (cbeat) { clearInterval(cbeat); cbeat = null; } wake(false); }
const vLv = (x, b, cap, thr) => Math.min(cap, b + thr.filter((t) => x.n >= t).length);
const PUSHL = { chair: [0, 1, [5]], wall: [1, 2, [15]], knee: [2, 3, [10]], full: [3, 4, [15]] }, COREL = { lean: [0, 1, [10]], bug: [1, 2, [12]], curl: [2, 4, [15, 30]] };
function levels(a) {
  const L = {};
  if (a.legs) L.legs = a.legs.cant ? 0 : a.legs.n < 5 || a.legs.hands ? 1 : a.legs.n < 10 ? 2 : 3;
  if (a.squat && L.legs >= 3 && a.squat.n >= 25) L.legs = 4;
  if (a.push && PUSHL[a.push.v]) { const [b, c, t] = PUSHL[a.push.v]; L.push = vLv(a.push, b, c, t); }
  if (a.core && COREL[a.core.v]) { const [b, c, t] = COREL[a.core.v]; L.core = vLv(a.core, b, c, t); }
  if (a.bal != null) L.bal = a.bal >= 5 ? 4 : Math.min(3, a.bal);
  if (a.reach != null) L.reach = a.reach2 >= 3 ? 4 : Math.min(3, a.reach);
  if (a.end != null) L.end = a.end < 30 ? 1 : a.end < 90 ? 2 : 3;
  if (a.step != null && L.end === 3 && a.step >= 180) L.end = 4;
  return L;
}
function recommend(L, feel, g) {
  const why = { sstr: "builds your legs from a chair first", bal: "balance is your lowest score, and better balance means fewer falls", yoga: "flexibility is your lowest score", seat: "it builds stamina without wearing you out", stand: "you've got a solid base, so standing work is next", body: "your strength scores are strong, so bodyweight work with real challenge is next", run: "your stamina and legs are strong, so short jogs are next" };
  const str = ["legs", "push", "core"].filter((k) => L[k] != null).map((k) => L[k]), smin = str.length ? Math.min(...str) : null;
  let track;
  if (feel === 1) track = "seat";
  else if (L.legs === 0 || L.bal === 0) track = "sstr";
  else {
    const order = [["bal", "bal"], ["legs", "sstr"], ["end", "seat"], ["reach", "yoga"]].filter(([k]) => L[k] != null);
    const min = Math.min(...order.map(([k]) => L[k]));
    track = min >= 2 || !order.length ? "stand" : order.find(([k]) => L[k] === min)[1];
    if (track === "seat" && L.legs >= 2) track = "stand"; // low stamina but decent legs: standing work with easy marching
    if (track === "stand" && smin != null && smin >= 3 && str.length >= 2 && L.bal >= 2) track = "body";
  }
  const vals = Object.values(L), avg = vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : 0;
  const n = feel >= 2 && vals.length >= 3 && Math.min(...vals) >= 2 && avg >= 2.5 ? 3 : 0;
  let why2 = feel === 1 ? "you're wiped out, so gentle first" : track === "stand" && L.end <= 1 ? "your legs are fine but stamina is lowest, and this one builds it with easy marching" : why[track], alt = null;
  const runOk = L.end >= 3 && L.legs >= 3 && L.bal >= 2 && feel !== 1;
  if (g === 1 || g === 2) { alt = track; track = "pt"; why2 = g === 1 ? "a PT gave you home exercises, and this one builds the common ones. Their sheet wins on sets and reps" : "standing is hard right now, and this one is all lying down"; }
  else if (g === 4 && runOk) { alt = track; track = "run"; why2 = why.run; }
  else if (g === 3 && track === "stand") { track = "kb"; why2 = "you've got a solid base and a kettlebell"; }
  else if (g === 3) alt = "kb";
  else if (track === "body" && L.end >= 4) alt = "run";
  return { track, n, why: why2, alt: alt && alt !== track && (vals.length || alt === "kb") ? alt : null };
}
function rawLbl(k, a) {
  if (k === "legs") return a.legs.cant ? "Needs help to stand" : `${a.legs.n} stand${a.legs.n === 1 ? "" : "s"}${a.legs.hands ? ", with hands" : ""}${a.squat ? `; ${a.squat.n} squats in 60 sec` : ""}`;
  if (k === "push" || k === "core") return `${a[k].n} ${VERW[a[k].v]}${k === "push" ? " push-ups" : ""}`;
  if (k === "bal") return BALW[a.bal]; if (k === "reach") return a.reach2 ? REACH2W[a.reach2] : REACHW[a.reach];
  if (k === "end") return a.step != null ? `step test ${a.step >= 180 ? "full 3 min" : secs(a.step)}` : a.end >= 120 ? "Full 2 min" : secs(a.end);
  return "";
}
const CLBL = { legs: "Legs", push: "Upper body", core: "Core", bal: "Balance", reach: "Flexibility", end: "Stamina" };
const bpm = (v) => { const n = Math.round(+v); return n >= 30 && n <= 230 ? n : null; };
function vCheck() {
  const C = fChk, top = `<div class="g-toprow"><button class="btn ghost sm" id="fc-x" hidden>← Exercise</button></div>`;
  if (C.i < 0) return vIntro(top);
  if (C.i >= CHK.length) return vResult();
  const s = CHK[C.i], tm = C.tm || {}, a = C.a, last = checks()[checks().length - 1];
  let body = "", fig = s.fig === null ? null : s.fig || (window.NMFig && NMFig.chk(s.k));
  if (s.kind === "count") {
    const n = tm.n || 0, ver = s.vers ? (tm.v || (a[s.k] && a[s.k].v) || (last && last.a[s.k] && last.a[s.k].v) || s.vers[1][0]) : null;
    if (s.vers) { tm.v = ver; fig = s.vers.find((x) => x[0] === ver)[2]; }
    const vchips = s.vers && !tm.run && !tm.done ? `<div class="chips fc-ver" role="radiogroup" aria-label="Version">${s.vers.map(([k, l]) => `<button role="radio" aria-checked="${k === ver}" data-fcver="${k}">${esc(l)}</button>`).join("")}</div>` : "";
    body = tm.run ? `<p class="fx-big"><b id="fc-clock">${tm.left}</b><span>seconds left</span></p><button class="fx-tap" id="fc-tap" aria-label="Count one"><b>${n}</b><span>tap each one</span></button><div class="cta-row"><button class="btn ghost" id="fc-stop">Stop early</button></div>`
      : tm.done ? `<p class="fx-big"><b>${n}</b><span>${s.unit}. Fix the count if needed:</span></p><div class="fx-step cta-row"><button class="btn ghost" data-fcn="-1" aria-label="One fewer">−</button><button class="btn ghost" data-fcn="1" aria-label="One more">+</button></div>${s.hands ? `<label class="fx-ck"><input type="checkbox" id="fc-hands" ${tm.hands ? "checked" : ""}> I pushed off with my hands</label>` : ""}<div class="cta-row"><button class="btn primary lg" id="fc-next">Next</button><button class="btn ghost" id="fc-redo">Redo</button></div>`
      : `${vchips}<div class="cta-row"><button class="btn primary lg" id="fc-start">Start ${s.t} seconds</button></div>${s.cant ? `<div class="cta-row"><button class="btn ghost sm" id="fc-cant">I can't stand up without help</button></div>` : ""}`;
  } else if (s.kind === "body") {
    const lb = last && last.body || {}, ht = a.body?.ht || lb.ht || fit().ht || 0, prev = a.body || {};
    body = `<div class="fc-body"><div class="fc-ht"><span>Height</span><label><input type="number" inputmode="numeric" id="fc-ft" min="3" max="8" value="${ht ? Math.floor(ht / 12) : ""}" aria-label="Feet"> ft</label><label><input type="number" inputmode="numeric" id="fc-in" min="0" max="11" value="${ht ? ht % 12 : ""}" aria-label="Inches"> in</label></div>
      ${BODYF.map(([k, l, u]) => `<label class="fc-bf"><span>${l}${lb[k] ? ` <em class="muted">last ${esc(lb[k])} ${u}</em>` : ""}</span><span><input type="number" inputmode="decimal" step="0.1" data-fcb="${k}" value="${esc(prev[k] ?? "")}"> ${u}</span></label>`).join("")}
      <p class="muted fine">Measure around the widest part for hips, chest, arm, and thigh; waist at your belly button. Same spot each time matters more than the exact spot.</p></div>
      <div class="cta-row"><button class="btn primary lg" id="fc-next">Next</button></div>`;
  } else if (s.kind === "pulse") {
    const v = a[s.k] || {};
    body = `<div class="fc-body">${s.fields.map(([k, l]) => `<label class="fc-bf"><span>${l}</span><span><input type="number" inputmode="numeric" data-fchr="${k}" value="${esc(v[k] ?? "")}" placeholder="bpm"></span></label>`).join("")}
      <p class="muted fine">Counting by hand: 15 seconds, then times 4. 18 beats is 72.</p>
      <div class="cta-row fc-tmr">${tm.run ? `<span class="fx-today" id="fc-clock">${tm.left} sec</span>` : `<button class="btn ghost sm" id="fc-start" data-t="15">15-second count</button>${s.rest ? `<button class="btn ghost sm" id="fc-start2" data-t="60">1-minute rest timer</button>` : ""}`}</div>
      <div class="cta-row"><button class="btn primary lg" id="fc-next">Next</button></div></div>`;
  } else if (s.k === "end" || s.k === "step") {
    const full = s.t;
    body = tm.run ? `<p class="fx-big"><b id="fc-clock">${secs(tm.el || 0)}</b><span>of ${full / 60} minutes</span></p>${s.beat ? `<p class="muted sm">Step up with one foot, then the other, then step down the same way. One step per beep.${fit().snd ? "" : " Beeps are off in Exercise settings."}</p>` : ""}<div class="cta-row"><button class="btn primary lg" id="fc-stop">I stopped</button></div>`
      : tm.done ? `<p class="fx-big"><b>${tm.el >= full ? secs(full).replace(" sec", "") : secs(tm.el)}</b><span>${tm.el >= full ? `The whole ${full / 60} minutes. Nice.` : "Got it."}</span></p><div class="cta-row"><button class="btn primary lg" id="fc-next">Next</button><button class="btn ghost" id="fc-redo">Redo</button></div>`
      : `<div class="cta-row"><button class="btn primary lg" id="fc-start">${s.k === "step" ? "Start stepping" : "Start marching"}</button></div>`;
  } else {
    body = `${s.t ? `<div class="cta-row fc-tmr">${tm.run ? `<span class="fx-today" id="fc-clock">${tm.left} sec</span>` : `<button class="btn ghost sm" id="fc-start">${tm.done ? "Time another stance" : "10-second timer"}</button>`}</div>` : ""}
      ${s.q ? `<p><b>${esc(s.q)}</b></p>` : ""}<div class="fx-tracks">${s.opts.map(([v, l]) => `<button class="fx-track${a[s.k] === v ? " on" : ""}" data-fcopt="${v}"><b>${esc(l)}</b></button>`).join("")}</div>`;
  }
  const vis = CHK.filter((x) => shown(x, a)), at = vis.indexOf(s);
  return `<section class="fx fx-chkv">${top}<p class="eyebrow">Fitness check · ${at + 1} of ${vis.length}</p><h1>${esc(s.h)}</h1>
    <div class="fx-pbar" aria-hidden="true">${vis.map((_, j) => `<i class="${j < at ? "on" : j === at ? "now" : ""}"></i>`).join("")}</div>
    ${fig && window.NMFig ? NMFig.html(fig, s.h) : ""}${s.setup ? `<p class="fx-setup sm">${esc(s.setup)}</p>` : ""}<p class="muted">${esc(s.how)}</p>
    <div class="fx-run">${body}</div>
    <div class="cta-row"><button class="btn ghost sm" id="fc-prev">${at ? "Back" : "Intro"}</button><button class="btn ghost sm" id="fc-skip">Skip this one</button><button class="btn ghost sm" id="fc-pause">Stop for today</button></div>
    <p class="muted fine">Stop for today keeps every test you've finished. Do the rest any other day.</p></section>`;
}
// v258: what to expect first, energy asked first, split across days, and tired days can't move the plan down.
const EXPECT = [
  ["Body measurements and resting pulse", "Optional. About 2 minutes. Skip them if you like."],
  ["Legs", "Stand up and sit down from a chair for 30 seconds. Can't stand without help? One tap and it moves on."],
  ["Upper body", "Push-ups against a chair, a wall, or the floor for 60 seconds. You pick the version."],
  ["Core", "Lean back a little in your chair for 60 seconds. The floor versions are optional."],
  ["Balance", "Stand at a counter with a chair behind you, up to 10 seconds per stance. Skip it if standing isn't safe today."],
  ["Flexibility", "Sitting down, reach toward your toes. No timer."],
  ["Stamina", "March in your chair for up to 2 minutes. Stop whenever you want. Stopping early is useful information, not failing."],
];
const FEELW = { 3: "Fine", 2: "A bit tired", 1: "Wiped out" };
const part = () => fit().part || null;
const partN = (a, i) => CHK.slice(0, i).filter((x) => shown(x, a)).length; // parts you got through, done or skipped
function vIntro(top) {
  const C = fChk, pt = part(), f = C.feel;
  const resume = pt ? `<div class="fx-sec fc-part"><p class="eyebrow">Started ${esc(dayLbl(pt.d0))}</p><p><b>You got through ${partN(pt.a, pt.i)} of ${CHK.filter((x) => shown(x, pt.a)).length} parts.</b> You'll pick up where you stopped.</p><button class="linkish sm" id="fc-over">Start over instead</button></div>` : "";
  const next = f === 3 ? `<p class="sm">Good. Start whenever you're ready.</p><div class="cta-row"><button class="btn primary lg" id="fc-go">${pt ? "Keep going" : "Start the check"}</button></div>`
    : f === 2 ? `<p class="sm fc-tired"><b>That's OK.</b> These results get a "tired day" tag. A tired day can't move your plan down, and later checks get compared to your better days. Doing just a few tests today is fine.</p><div class="cta-row"><button class="btn primary lg" id="fc-go">${pt ? "Keep going" : "Start the check"}</button></div>`
    : f === 1 ? `<p class="sm fc-tired"><b>Today is a good day to skip testing.</b> That's the right call, not a failure. Your plan stays where it is.</p><div class="cta-row"><button class="btn primary" id="fc-later">Remind me in 2 days</button><button class="btn ghost" id="fc-x2">Back to Exercise</button></div><div class="cta-row"><button class="btn ghost sm" id="fc-go">Do one test anyway</button></div>`
    : "";
  return `<section class="fx fx-chkv">${top}<p class="eyebrow">Move</p><h1>Fitness check</h1>
    <p class="muted">Your own starting line, not a grade. Here's exactly what happens, so nothing is a surprise.</p>
    ${resume}
    <h2 class="fc-h2">What to expect</h2>
    <ol class="fx-cl fc-exp">${EXPECT.map(([h, d]) => `<li><b>${h}.</b> ${d}</li>`).join("")}</ol>
    <p class="muted sm">If you max out a test, it offers a harder version. You never have to take it.</p>
    <h2 class="fc-h2">The rules</h2>
    <ul class="fc-rules sm"><li>Skip any test.</li><li>Stop anytime. Everything you finished is kept.</li><li>Do the rest another day. You can split it over a week or longer.</li><li>A tired day can't move your plan down.</li></ul>
    <p class="fx-safe sm"><b>Safety first.</b> Not mid-flare. Cool room, water nearby, chair behind you for anything standing. Stop for chest pain, dizziness, new numbness, or legs going heavy. Not medical advice. A physical therapist can do a fuller version.</p>
    <div class="fld fc-feel"><span><b>How's your energy right now?</b></span><div class="chips" role="radiogroup" aria-label="Energy right now">${[3, 2, 1].map((v) => `<button role="radio" aria-checked="${f === v}" data-fcfeel="${v}">${FEELW[v]}</button>`).join("")}</div></div>
    ${next}
    <p class="muted fine fx-src">Adapted from ${CHK_SRC.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(", ")}.</p></section>`;
}
// Comparisons use your latest check that wasn't a tired day, so a rough day doesn't look like a step back.
const baseCheck = () => { const L = checks(); for (let i = L.length - 1; i >= 0; i--) if (!L[i].tired) return L[i]; return L[L.length - 1] || null; };
function vResult() {
  const C = fChk, a = C.a, L = levels(a), r = recommend(L, a.feel, a.gear), prev = baseCheck(), P = prog(), T = PROG[r.track];
  const same = P && P.n < P_N && P.track === r.track, tired = a.feel != null && a.feel <= 2, hold = tired && P && P.n < P_N && !same;
  const rows = Object.keys(CLBL).map((k) => L[k] == null ? `<li><span>${CLBL[k]}</span><span class="muted">Skipped</span></li>` : `<li><span>${CLBL[k]}</span><span class="fc-lv"><i style="--lv:${L[k]}"></i></span><span><b>${LVW[L[k]]}</b> · ${esc(rawLbl(k, a))}${prev && prev.a[k] != null ? `<em class="muted"> was ${esc(rawLbl(k, prev.a))}</em>` : ""}</span></li>`).join("");
  const B = a.body || {}, pb = prev && prev.body || {}, hr = { ...(a.hr0 || {}), ...(a.hr1 || {}) }, ph = prev && prev.hr || {};
  const extra = [...BODYF.filter(([k]) => B[k]).map(([k, l, u]) => `${l} ${esc(B[k])} ${u}${pb[k] ? ` (was ${esc(pb[k])})` : ""}`), hr.rest ? `Resting pulse ${esc(hr.rest)}${ph.rest ? ` (was ${esc(ph.rest)})` : ""}` : "", hr.post && hr.rec ? `Recovery: dropped ${hr.post - hr.rec} beats in 1 minute${ph.post && ph.rec ? ` (was ${ph.post - ph.rec})` : ""}` : ""].filter(Boolean);
  return `<section class="fx fx-chkv"><div class="g-toprow"><button class="btn ghost sm" id="fc-x" hidden>← Exercise</button></div><p class="eyebrow">Fitness check · results</p><h1>${prev ? "Since last time" : "Your starting line"}</h1>
    ${tired ? `<p class="sm fc-tired"><b>Tired day.</b> Scores often run lower when you're tired, so compare these loosely. ${P && P.n < P_N ? "Your plan stays where it is." : "Starting gentle is fine. The weekly check-in moves it up if it's too easy."}</p>` : ""}
    ${prev && prev !== checks()[checks().length - 1] ? `<p class="muted fine">Compared with ${esc(dayLbl(prev.d))}, your last check that wasn't a tired day.</p>` : ""}
    <ul class="fc-res">${rows}</ul>
    ${extra.length ? `<p class="sm fc-extra">${extra.map(esc).join(" · ")}</p>` : ""}
    ${!Object.keys(L).length ? `<div class="fx-plan fx-sec"><p class="sm">Nothing was measured this time, and that's fine. Your plan stays as it is.</p><div class="cta-row"><button class="btn primary" id="fc-keep">Save and finish</button></div></div></section>` : `    <div class="fx-plan fx-sec"><p class="eyebrow">Recommended</p><h2>${esc(T.name)}${r.n ? ", starting week 2" : ""}</h2><p class="muted sm">Because ${esc(r.why)}.${r.n ? " Your scores say week 1 would bore you." : ""} ${T.desc ? esc(T.desc) : ""}</p>${r.alt ? `<p class="muted sm">${r.alt === "kb" ? "Kettlebell plan once your scores are solid." : `Your scores also point to ${esc(PROG[r.alt].name.toLowerCase().replace("pt-", "PT-"))}. Try it after this one, or pick it below.`}</p>` : ""}
    ${same ? `<p class="sm">That's the plan you're already on. Keep going.</p>` : ""}
    <label class="fx-ck"><input type="checkbox" id="fc-rt" ${H.hasLinked("plan") ? "disabled" : "checked"}> ${H.hasLinked("plan") ? "Sessions are already on your list" : `Put sessions on my list (${daily(r.track) ? "daily" : "every other day"}), a weekly check-in, and the next full check`}</label>
    <div class="cta-row">${hold ? `<button class="btn primary" id="fc-keep">Save, keep my plan</button><button class="btn ghost" id="fc-use" data-t="${esc(r.track)}" data-n="${esc(r.n)}">Switch to ${esc(T.name.toLowerCase().replace("pt-", "PT-"))} anyway</button>` : same ? `<button class="btn primary" id="fc-keep">Save and keep going</button>` : `<button class="btn primary" id="fc-use" data-t="${esc(r.track)}" data-n="${esc(r.n)}">Start ${esc(T.name.toLowerCase().replace("pt-", "PT-"))}</button>${P && P.n < P_N ? `<button class="btn ghost" id="fc-keep">Keep my current plan</button>` : `<button class="btn ghost" id="fc-pick">Pick a different plan</button>`}`}</div></div></section>`}`;
}
function cSave() {
  const a = fChk.a, rec = { d: today(), a, lv: levels(a), feel: a.feel, ...(a.feel != null && a.feel <= 2 ? { tired: 1 } : {}) }; delete fit().part;
  if (a.body && Object.keys(a.body).length) { rec.body = a.body; if (a.body.ht) fit().ht = a.body.ht; }
  const hr = { ...(a.hr0 || {}), ...(a.hr1 || {}) }; if (Object.keys(hr).length) rec.hr = hr;
  const C = checks(); if (C.length && C[C.length - 1].d === today()) C.pop(); C.push(rec); save(); H.linkDone("check"); return rec;
}
const every = () => fit().every || 4;
function wkLinked() { if (!H.hasLinked("week")) H.addLinked({ fit: "week", title: "Weekly fitness check-in (1 min)", rep: 7, mins: 1, eff: 1, due: isoOff(7), notes: "Three quick questions on Exercise. You see any change to your plan before it happens." }, true); }
function cRoutine(track) {
  const box = $("#fc-rt"); if (!box || !box.checked || box.disabled) return false;
  H.addLinked({ fit: "plan", title: `Starter plan: ${PROG[track].name.toLowerCase().replace("pt-", "PT-")} session`, rep: daily(track) ? 1 : 2, mins: track === "run" ? 30 : 15, eff: track === "seat" || daily(track) ? 1 : 2, notes: "Opens the Exercise screen.\nFinish the session there and this checks itself off." }, true);
  if (!H.hasLinked("check")) H.addLinked({ ...rtDef("check"), due: isoOff(7 * every()) }, true);
  wkLinked();
  return true;
}
function bCheck(m) {
  const C = fChk, s = CHK[C.i], tm = (C.tm ||= {});
  const x = $("#fc-x", m); if (x) x.onclick = () => { cStop(); fChk = null; render(); scrollTo(0, 0); };
  $$("[data-fcfeel]", m).forEach((b) => b.onclick = () => { C.feel = +b.dataset.fcfeel; render(); });
  const go = $("#fc-go", m); if (go) go.onclick = () => { const pt = part(); C.tm = {};
    if (pt) { C.a = { ...pt.a }; C.a.feel = Math.min(pt.a.feel ?? 3, C.feel); C.i = pt.i; C.d0 = pt.d0; } else { C.a = { feel: C.feel }; C.i = 0; }
    while (C.i < CHK.length && !shown(CHK[C.i], C.a)) C.i++; render(); scrollTo(0, 0); };
  const ov = $("#fc-over", m); if (ov) ov.onclick = () => { delete fit().part; save(); render(); };
  const x2 = $("#fc-x2", m); if (x2) x2.onclick = () => { fChk = null; render(); scrollTo(0, 0); };
  const lt = $("#fc-later", m); if (lt) lt.onclick = () => { fit().later = isoOff(2); const t = H.S().tasks.find((x) => x.fit === "check" && !x.done); if (t) t.due = isoOff(2); save(); fChk = null; render(); scrollTo(0, 0); toast("OK. The fitness check moved 2 days later. Rest well."); };
  const ps = $("#fc-pause", m); if (ps) ps.onclick = () => { cStop(); const n = partN(C.a, C.i); if (n) { fit().part = { a: C.a, i: C.i, d0: C.d0 || today() }; save(); toast(`Saved. You got through ${n} part${n === 1 ? "" : "s"}. Pick up any day from Exercise.`); } fChk = null; render(); scrollTo(0, 0); };
  const step = (d) => { cStop(); C.i += d; while (C.i >= 0 && C.i < CHK.length && !shown(CHK[C.i], C.a)) { delete C.a[CHK[C.i].k]; C.i += d; } C.tm = {}; if (C.i < 0) C.i = -1; render(); scrollTo(0, 0); };
  const pv = $("#fc-prev", m); if (pv) pv.onclick = () => step(-1);
  const sk = $("#fc-skip", m); if (sk) sk.onclick = () => { delete C.a[s.k]; step(1); };
  $$("[data-fcopt]", m).forEach((b) => b.onclick = () => { C.a[s.k] = +b.dataset.fcopt; step(1); });
  $$("[data-fcver]", m).forEach((b) => b.onclick = () => { tm.v = b.dataset.fcver; render(); });
  const timer = (t0) => { C.tm = { ...tm, left: t0, n: 0, el: 0, run: true, done: false }; beep(660, 0.15); buzz(40); wake(true); render();
    const up = s.up && !s.kind, keep = s.kind === "pulse" || s.k === "bal";
    if (s.beat) { let bn = 0; cbeat = setInterval(() => beep(bn++ % 4 < 2 ? 620 : 520, 0.05, 0.3), s.beat); }
    ctick = setInterval(() => { const t = C.tm; if (up) { t.el++; if (t.el >= s.t) { t.run = false; t.done = true; cStop(); beep(880, 0.3); buzz(200); render(); return; } } else { t.left--; if (t.left <= 3 && t.left > 0) beep(520, 0.06); if (t.left <= 0) { t.run = false; t.done = s.kind !== "pulse"; cStop(); beep(880, 0.3); buzz(200); render(); if (s.kind === "pulse") toast(t0 === 60 ? "One minute. Take your pulse again now." : "Time. Times your count by 4."); return; } }
      const c = $("#fc-clock"); if (c) c.textContent = up ? secs(t.el) : keep ? `${t.left} sec` : t.left; }, 1000); };
  const st = $("#fc-start", m); if (st) st.onclick = () => { if (s.kind === "pulse") keepVals(); timer(+(st.dataset.t || s.t)); };
  const st2 = $("#fc-start2", m); if (st2) st2.onclick = () => { keepVals(); timer(60); };
  const tap = $("#fc-tap", m); if (tap) tap.onpointerdown = (ev) => { ev.preventDefault(); C.tm.n++; beep(440, 0.05); buzz(20); tap.querySelector("b").textContent = C.tm.n; };
  const sp = $("#fc-stop", m); if (sp) sp.onclick = () => { cStop(); C.tm.run = false; C.tm.done = true; render(); };
  $$("[data-fcn]", m).forEach((b) => b.onclick = () => { tm.n = Math.max(0, Math.min(200, tm.n + +b.dataset.fcn)); render(); });
  const hd = $("#fc-hands", m); if (hd) hd.onchange = () => { tm.hands = hd.checked; };
  const rd = $("#fc-redo", m); if (rd) rd.onclick = () => { C.tm = { v: tm.v }; render(); };
  const ct = $("#fc-cant", m); if (ct) ct.onclick = () => { C.a.legs = { n: 0, hands: true, cant: true }; step(1); };
  function keepVals() {
    if (s.kind === "pulse") { const v = {}; $$("[data-fchr]", m).forEach((i) => { const n = bpm(i.value); if (n) v[i.dataset.fchr] = n; }); if (Object.keys(v).length) C.a[s.k] = v; else delete C.a[s.k]; }
    if (s.kind === "body") { const v = {}; const ft = +$("#fc-ft", m).value || 0, inch = +$("#fc-in", m).value || 0; if (ft >= 3 && ft <= 8) v.ht = ft * 12 + Math.min(11, Math.max(0, Math.round(inch))); $$("[data-fcb]", m).forEach((i) => { const n = Math.round(+i.value * 10) / 10; if (n > 0 && n < 1000) v[i.dataset.fcb] = n; }); if (Object.keys(v).length) C.a.body = v; else delete C.a.body; }
  }
  const nx = $("#fc-next", m); if (nx) nx.onclick = () => {
    if (s.kind === "count") C.a[s.k] = s.k === "legs" ? { n: tm.n, hands: !!tm.hands } : { n: tm.n, ...(s.vers ? { v: tm.v } : {}) };
    else if (s.k === "end" || s.k === "step") C.a[s.k] = Math.min(s.t, tm.el);
    else keepVals();
    step(1);
  };
  const fin = (msg) => { fChk = null; render(); $(".fx-plan")?.scrollIntoView({ block: "start" }); toast(msg); };
  const use = $("#fc-use", m); if (use) use.onclick = () => { cSave(); const t = use.dataset.t, n = +use.dataset.n, back_ = setProg({ track: t, n, done: [], hist: [], start: today(), from: "check" }); const rt = cRoutine(t);
    fChk = null; render(); $(".fx-plan")?.scrollIntoView({ block: "start" }); toast(`${PROG[t].name} plan started${n ? " at week 2" : ""}.${rt ? " Sessions, a weekly check-in, and the next check are on your list." : ""}`, back_); };
  const kp = $("#fc-keep", m); if (kp) kp.onclick = () => { cSave(); const rt = prog() ? cRoutine(prog().track) : false; fin(`Check saved.${rt ? " Sessions and check-ins are on your list." : ""}`); };
  const pk = $("#fc-pick", m); if (pk) pk.onclick = () => { cSave(); setProg(null); fin("Check saved. Pick any plan."); };
}

// ---- Weekly check-in (v191): three taps, then the plan holds, steps up, or steps back. A bad week never costs progress.
const wks = () => (fit().wk ||= []);
const dAgo = (d) => Math.round((new Date(today() + "T12:00") - new Date(d + "T12:00")) / 864e5);
let wkA = {};
const WKQ = [["feel", "How did this week's sessions feel?", [["easy", "Too easy"], ["ok", "About right"], ["hard", "Too much"], ["none", "Didn't get to any"]]], ["pain", "Anything new hurting or limiting you?", [[0, "No"], [1, "A little"], [2, "Yes, new pain or a flare"]]], ["en", "Energy this week?", [[3, "Good"], [2, "Up and down"], [1, "Low"]]]];
function dueState() {
  const c = checks()[checks().length - 1], f = fit();
  if (f.later && f.later > today()) return null;
  if (!c) return "first";
  if (dAgo(c.d) >= 7 * every()) return "full";
  const w = wks()[wks().length - 1], lastD = [c.d, w && w.d, prog() && prog().start].filter(Boolean).sort().pop();
  return dAgo(lastD) >= 7 ? "week" : null;
}
/* Works out a suggestion only. to = the session it suggests, or null. Nothing changes until you say so (or you've chosen "apply without asking"). */
function wkDecide(a) {
  const P = prog(), live = P && P.n < P_N, w = live ? pWeek(P.n) : 0, R_ = (act, to, msg, x = {}) => ({ act, to: live && to !== P.n ? to : null, msg, ...x });
  if (a.pain === 2 || a.feel === "hard") { const to = Math.max(0, (w - 1) * 3); return R_("back", live ? to : null, live ? (to === P.n ? "Holding at week 1." : `Step back to week ${pWeek(to) + 1}, session 1.`) : "Gentle week. Rest counts.", { gentle: a.pain === 2 && P && !["seat", "pt", "yoga"].includes(P.track) }); }
  if (a.en === 1) return R_("repeat", live ? w * 3 : null, live ? (w * 3 === P.n ? `Holding at week ${w + 1}.` : `Low energy week, so repeat week ${w + 1} from its first session.`) : "Low energy week. Rest counts."); // v258: fatigue holds the plan; only "Too much" or new pain steps it back
  if (a.feel === "easy" && a.pain === 0 && a.en === 3) return live && w < 3 ? R_("up", (w + 1) * 3, `Move up to week ${w + 2}.`) : R_("more", null, "Ready for more. The fitness check can place you in a harder plan.");
  if (a.feel === "none") return R_("hold", null, "No sessions this week is fine. The plan waits right where you left it.");
  return R_("hold", null, live ? `Holding steady at week ${w + 1}.` : "Saved.");
}
/* A change to the plan waits as fit.wkp until you answer. Returns the message when it was applied right away. */
function propose(to, say, wd) { const f = fit(), P = prog(); if (!P || to == null || to === P.n) return ""; if (f.auto === 1 && !(holdOn() && to > P.n)) { P.n = to; P.done = []; delete P.sid; return say.replace(/^Move up/, "Moved up").replace(/^Step back/, "Stepped back"); } f.wkp = { to, from: P.n, tr: P.track, say, ...(wd ? { wd } : {}) }; return ""; }
const prop = () => { const x = fit().wkp, P = prog(); return obj(x) && P && x.tr === P.track && x.from === P.n && P.n < P_N && Number.isInteger(x.to) && x.to >= 0 && x.to < P_N ? x : null; };
function propCard() { const x = prop(); return x ? `<div class="fx-feel fx-prop" role="group" aria-label="Suggested change"><p class="sm"><b>Suggested change:</b> ${esc(x.say)}</p><p class="muted sm">Nothing has changed yet. You're on week ${pWeek(x.from) + 1}, session ${pDay(x.from) + 1}.</p><div class="cta-row"><button class="btn primary sm" data-prop="1">Change my plan</button><button class="btn ghost sm" data-prop="0">Keep it as it is</button></div></div>` : ""; }
function bProp(m) { $$("[data-prop]", m).forEach((b) => b.onclick = () => { const x = prop(); if (!x) return paint(); const P = prog(), was = JSON.stringify(P), yes = b.dataset.prop === "1", w = x.wd && wks().find((q) => q.d === x.wd && q.act && q.ok == null); delete fit().wkp; if (w) w.ok = yes ? 1 : 0; if (yes) { P.n = x.to; P.done = []; delete P.sid; } save(); render(); $(".fx-plan")?.scrollIntoView({ block: "start" }); toast(yes ? `Changed. You're on week ${pWeek(P.n) + 1}, session ${pDay(P.n) + 1}.` : "Kept. Your plan didn't change.", () => { fit().prog = JSON.parse(was); fit().wkp = x; if (w) delete w.ok; save(); render(); }); }); }
function dueCard() {
  const st = dueState(); if (!st) return "";
  const later = `<button class="btn ghost sm" data-wklater>Later</button>`;
  if (st === "first") return `<section class="fx-sec fx-due"><p class="eyebrow">Fitness check</p><h2>Find your starting point</h2><p class="muted sm">Takes 5 to 10 minutes. It tests your legs, upper body, core, balance, flexibility, and stamina. Measurements and pulse are optional. You see what each test involves before you start, and you can split it over several days. It works whether you use a chair or already work out. Afterward, it suggests a starter plan and offers a recheck every ${every()} week${every() === 1 ? "" : "s"}.</p><div class="cta-row"><button class="btn primary" data-fxcheck>Take the fitness check</button>${later}</div></section>`;
  if (st === "full") return `<section class="fx-sec fx-due"><p class="eyebrow">Fitness check</p><h2>Your 4-week fitness recheck is due</h2><p class="muted sm">${part() ? `You got through ${partN(part().a, part().i)} parts so far. Pick up where you stopped.` : "Same tests as last time. It shows you what to expect first. Tired? Do a few today and the rest later, or just answer the weekly questions."}</p><div class="cta-row"><button class="btn primary" data-fxcheck>Take the check</button><button class="btn ghost sm" data-wkonly>Just the weekly questions</button>${later}</div></section>`;
  return wkForm();
}
function wkForm() {
  const P = prog(), live = P && P.n < P_N;
  return `<section class="fx-sec fx-due fx-wk"><p class="eyebrow">Weekly check-in · 1 minute</p><h2>How was this week?</h2><p class="muted sm">${live ? `${esc(PROG[P.track].name)}, week ${pWeek(P.n) + 1}. ` : ""}Three taps. If it suggests changing your plan, you see the change first and decide.</p>
    ${WKQ.map(([k, q, o]) => `<div class="fld"><span>${q}</span><div class="chips" role="radiogroup" aria-label="${esc(q)}">${o.map(([v, l]) => `<button role="radio" aria-checked="${wkA[k] === v}" data-wkq="${k}" data-v="${v}">${l}</button>`).join("")}</div></div>`).join("")}
    <details class="fx-wkx"><summary class="sm">Add weight or resting pulse (optional)</summary><div class="fc-body"><label class="fc-bf"><span>Weight</span><span><input type="number" inputmode="decimal" step="0.1" id="wk-wt"> lb</span></label><label class="fc-bf"><span>Resting pulse</span><span><input type="number" inputmode="numeric" id="wk-hr" placeholder="bpm"></span></label></div></details>
    ${H.hasLinked("week") ? "" : `<label class="fx-ck"><input type="checkbox" id="wk-task"> Put a weekly check-in on my List</label>`}
    <div class="cta-row"><button class="btn primary" id="wk-save" ${WKQ.every(([k]) => wkA[k] != null) ? "" : "disabled"}>Save</button><button class="btn ghost sm" data-wkskip>Skip this week</button></div></section>`;
}
let wkOnly = false;
function bWeek(m) {
  $$("[data-wklater]", m).forEach((b) => b.onclick = () => { fit().later = isoOff(2); save(); paint(); });
  $$("[data-wkonly]", m).forEach((b) => b.onclick = () => { wkOnly = true; paint(); });
  $$("[data-wkq]", m).forEach((b) => b.onclick = () => { const k = b.dataset.wkq, v = b.dataset.v; wkA[k] = /^\d$/.test(v) ? +v : v; $$(`[data-wkq="${k}"]`, m).forEach((x) => x.setAttribute("aria-checked", x === b)); const sv = $("#wk-save", m); if (sv) sv.disabled = !WKQ.every(([q]) => wkA[q] != null); });
  $$("[data-wkskip]", m).forEach((b) => b.onclick = () => { wks().push({ d: today(), skip: true }); H.linkDone("week"); wkOnly = false; save(); paint(); toast("Weekly check-in skipped. The next one is next week."); });
  const sv = $("#wk-save", m); if (sv) sv.onclick = () => {
    const was = JSON.stringify(fit()), a = { ...wkA }, wt = Math.round(+$("#wk-wt", m).value * 10) / 10, hr = bpm($("#wk-hr", m).value);
    const add = $("#wk-task", m)?.checked, r = wkDecide(a), rec = { d: today(), ...a, act: r.act }; if (wt > 0 && wt < 1000) rec.wt = wt; if (hr) rec.hr = hr;
    wks().push(rec); wkA = {}; wkOnly = false; const now = r.to == null ? r.msg : propose(r.to, r.msg, today()) || "Saved. It suggests a change to your plan. Look it over below."; save(); const ld = H.linkDone("week"), had = H.hasLinked("week"); if (add) wkLinked(); paint(); if (prop()) $(".fx-prop")?.scrollIntoView({ block: "center" });
    toast(now + (r.gentle ? " Seated gentle or Lying down plans are easier on a flare." : ""), () => { const s = H.S(); s.fit = JSON.parse(was); H.undoLinked?.(ld); if (add && !had) H.unlink("week"); save(); render(); });
  };
}

// ---- Body and pulse progress (v191): from checks and weekly check-ins. Phone only.
function series() {
  const out = { wt: [], waist: [], hips: [], chest: [], arm: [], thigh: [], rest: [], rec: [] };
  checks().forEach((c) => { const b = c.body || {}, h = c.hr || {}; BODYF.forEach(([k]) => { if (b[k]) out[k].push([c.d, b[k]]); }); if (h.rest) out.rest.push([c.d, h.rest]); if (h.post && h.rec) out.rec.push([c.d, h.post - h.rec]); });
  wks().forEach((w) => { if (w.wt) out.wt.push([w.d, w.wt]); if (w.hr) out.rest.push([w.d, w.hr]); });
  Object.values(out).forEach((s) => s.sort((x, y) => x[0].localeCompare(y[0])));
  return out;
}
function spark(P, lbl) {
  if (P.length < 2) return "";
  const W = 300, Hh = 70, pad = 6, vs = P.map((p) => p[1]), mn = Math.min(...vs), mx = Math.max(...vs), rg = mx - mn || 1;
  const x = (i) => pad + (i / (P.length - 1)) * (W - 2 * pad), y = (v) => pad + (1 - (v - mn) / rg) * (Hh - 2 * pad);
  return `<svg class="fx-spark" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(lbl)}: ${P.length} readings, ${esc(vs[0])} to ${esc(vs[vs.length - 1])}"><path d="${P.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p[1]).toFixed(1)}`).join(" ")}"/>${P.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="3"/>`).join("")}</svg>`;
}
function bodyBox() {
  const S_ = series(), rows = [...BODYF.map(([k, l, u]) => [k, l, u]), ["rest", "Resting pulse", "bpm"], ["rec", "Pulse recovery, 1 min", "beats"]].filter(([k]) => S_[k].length);
  if (!rows.length) return "";
  const ht = fit().ht;
  return `<details class="fx-sec fx-bodyx fold"><summary><b>Body and pulse</b> <span class="muted sm">${rows.length} measure${rows.length === 1 ? "" : "s"} tracked</span></summary>
    <p class="muted sm">From your fitness checks and weekly check-ins. Stays on this phone. Change over months matters more than any one reading.${ht ? ` Height ${Math.floor(ht / 12)}′${ht % 12}″.` : ""}</p>
    <ul class="fx-bl">${rows.map(([k, l, u]) => { const P = S_[k], f = P[0][1], z = P[P.length - 1][1], d = Math.round((z - f) * 10) / 10; return `<li><div class="fx-blh"><b>${l}</b><span>${esc(z)} ${u}${P.length > 1 ? ` <em class="muted">${d > 0 ? "+" : ""}${d} since ${esc(dayLbl(P[0][0]))}</em>` : ""}</span></div>${spark(P, l)}</li>`; }).join("")}</ul>
    <div class="fld"><span>Full fitness check every</span><div class="chips" role="radiogroup" aria-label="Full check every">${[1, 2, 4].map((n) => `<button role="radio" aria-checked="${every() === n}" data-fxevery="${n}">${n} week${n === 1 ? "" : "s"}</button>`).join("")}</div></div>
  </details>`;
}
function checkLine() { // small line on the Exercise home
  const c = checks()[checks().length - 1];
  if (!c && prog()) return `<p class="muted sm fx-chkl">Want to measure where you are starting from? <button class="linkish" data-fxcheck>Take the fitness check</button></p>`;
  if (!c) return `<p class="muted sm fx-chkl">Not sure where to start? <button class="linkish" data-fxcheck>Take the fitness check</button>. It picks a plan and starting week.</p>`;
  const days = Math.round((new Date(today() + "T12:00") - new Date(c.d + "T12:00")) / 864e5);
  return `<p class="muted sm fx-chkl">Last fitness check: ${esc(dayLbl(c.d))}${c.tired ? " (tired day)" : ""}${days > 6 ? ` (${days} days ago)` : ""}. ${Object.keys(CLBL).filter((k) => c.lv[k] != null).map((k) => `${CLBL[k]} ${LVW[c.lv[k]].toLowerCase()}`).join(", ")}. <button class="linkish" data-fxcheck>${days >= 7 * every() - 3 ? "Time to recheck" : "Recheck"}</button></p>`;
}
/* v196: daily stretch. A morning and a night routine, one move at a time, inspired by the
   stretch-in-bed-first habit. Next when you're ready, no countdown, no streak. The bad day version
   is only the in-bed part. Finishing logs one entry and checks off the matching list task. */
const DAY = {
  am: { name: "Morning stretch", sub: "Wake up and warm up. Starts in bed.", short: "In bed", steps: [
    ["pbreath", "In bed", "5 slow breaths", "On your back. One hand on your chest, one on your belly. Breathe in slowly so the belly hand rises and the chest hand stays still. Breathe out slowly."],
    ["reach", "In bed", "3 long reaches", "Arms up overhead along the bed. Reach long, point your toes, breathe in. Then relax."],
    ["sankle", "In bed", "5 circles each way, each foot", "Lying down is fine. Slow circles with your toes, then the other way."],
    ["heelslide", "In bed", "5 each leg", "Slide one heel toward your seat, then back out."],
    ["kneechest", "In bed", "3 breaths each leg", "Hug one knee in gently. The other leg rests long."],
    ["kneerock", "In bed", "5 slow rocks each way", "Knees together. Let them tip side to side. Shoulders stay down."],
    ["bridge", "In bed", "5", "Feet flat. Squeeze your seat, lift your hips a little, lower slowly."],
    ["sroll", "Edge of bed", "5 rolls", "Sit up slowly and sit on the edge, feet flat. Shoulders up, back, and down."],
    ["neck", "Edge of bed", "3 breaths each side", "Tip your ear toward your shoulder. Don't lift the shoulder."],
    ["scatcow", "Edge of bed", "5", "Hands on knees. Breathe in and arch. Breathe out and round your back."],
    ["twist", "Edge of bed", "3 breaths each side", "Sit tall. Turn gently to one side, a hand on the bed behind you."],
    ["sarm", "Edge of bed", "5", "Raise both arms up overhead, then lower slowly."],
    ["smarch", "Edge of bed", "10", "Lift one knee, then the other."],
    ["sit2stand", "Standing, if you want", "3", "A hand on something steady. Lean forward, stand up, sit back down slowly."],
    ["calf", "Standing, if you want", "5", "Hold a counter or dresser. Up on your toes, down slowly."],
  ] },
  pm: { name: "Night stretch", sub: "Unwind before bed. Slower, with holds. Ends lying down.", short: "Lying down", steps: [
    ["sroll", "Edge of bed", "5 slow rolls", "Sit on the edge of the bed, feet flat. Shoulders up, back, and down."],
    ["neck", "Edge of bed", "3 breaths each side", "Tip your ear toward your shoulder. Let it be heavy."],
    ["sbend", "Edge of bed", "3 breaths each side", "One arm up and over. Lean gently the other way."],
    ["ham", "Edge of bed", "3 breaths each leg", "One leg out straight, heel down. Lean forward with a flat back."],
    ["fig4", "Edge of bed", "3 breaths each side", "Ankle over the other knee. Sit tall, lean forward a little."],
    ["sfold", "Edge of bed", "3 breaths", "Let your chest fold slowly toward your knees. Hands slide down your shins."],
    ["kneechest", "Lying down", "3 breaths each leg", "Lie back. Hug one knee in gently. The other leg rests long."],
    ["kneerock", "Lying down", "5 slow rocks each way", "Knees together. Let them tip side to side. Slower than the morning."],
    ["pbreath", "Lying down", "10 slow breaths", "One hand on your chest, one on your belly. Only the belly hand should rise. Breathe out longer than you breathe in. Then sleep, if it comes."],
  ] },
};
const daySteps = (D) => fDay.k === "opt" ? optSteps(fDay) : fDay.short ? DAY[D].steps.filter((s) => s[1] === DAY[D].short) : DAY[D].steps;
function dayCard() {
  const did = (k) => fit().log.some((l) => l.ex === "day:" + k && l.d === today());
  const btn = (k, lbl) => `<button class="btn ${new Date().getHours() < 15 === (k === "am") ? "primary" : "ghost"}" data-day="${k}">${lbl}${did(k) ? " ✓" : ""}</button>`;
  return `<section class="fx-sec fx-day"><p class="eyebrow">Daily stretch</p><h2>Morning and night, about 10 minutes</h2><p class="muted sm">One move at a time, starting in bed. Bad day? There's a short version that never leaves the bed.</p><div class="cta-row">${btn("am", "Morning")}${btn("pm", "Night")}</div>${nowCard("day")}</section>`;
}
/* The step player, used by the stretches and the optional workout. "Did it" and "Skip this one" are your answers;
   looking at a step is not. The place is kept in fit.now for that day, so closing the app loses nothing. */
const ansOf = (N) => obj(N.ans) ? N.ans : (N.ans = {});
function vDay() {
  const opt_ = fDay.k === "opt", D = opt_ ? OPTD(fDay) : DAY[fDay.k], L = daySteps(fDay.k), n = L.length, linked = !opt_ && H.hasLinked("day:" + fDay.k), A = ansOf(fDay);
  const top = `<div class="g-toprow"><button class="btn ghost sm" id="dy-x" hidden>← Exercise</button>${opt_ ? "" : `<span class="fx-tr">${linked ? `<span class="muted sm">On your list</span>` : `<button class="btn ghost sm" id="dy-list">Add to my list, daily</button>`}</span>`}</div>`;
  if (fDay.i < 0) return `<section class="fx dy">${top}<p class="eyebrow">${opt_ ? "Only if you want it" : "Daily stretch"}</p><h1>${esc(D.name)}</h1><p class="muted">${esc(D.sub)}</p>
    <div class="chips dy-len" role="radiogroup" aria-label="Which version"><button role="radio" aria-checked="${!fDay.short}" data-dylen="0">${opt_ ? "Usual" : "Full, about 10 min"}</button><button role="radio" aria-checked="${!!fDay.short}" data-dylen="1">${opt_ ? "Shorter" : `Bad day, ${esc(D.short.toLowerCase())} only`}</button></div>
    <ol class="dy-ol">${L.map((s) => `<li><b>${esc(exBy(s[0]).name)}</b> <span class="muted sm">${esc(s[1])} · ${esc(s[2])}</span>${opt_ && inAm(s[0]) ? ` <span class="fx-ov sm">${amDid(s[0]) ? "you did this in this morning's stretch" : "also in the morning stretch"}</span>` : ""}</li>`).join("")}</ol>
    ${opt_ ? `<p class="muted sm">${OPT_NOTE} Skip anything you don't want today. <button class="lnk" data-set="opt">Change this workout</button></p>` : ""}
    <p class="muted sm">Slow and easy. Mild stretch, never sharp pain. Skip anything that hurts today. Not medical advice.</p>
    <div class="cta-row"><button class="btn primary lg" id="dy-go" ${n ? "" : "disabled"}>Start</button></div></section>`;
  if (fDay.i >= n) { const x = fDay.ses && sesOf(fDay.ses), am = fDay.k === "am" && x && optOn() && opt().arr === "after" && ["ready", "part"].includes(optState().s);
    return `<section class="fx dy">${top}<p class="eyebrow">${esc(D.name)}</p><h1>${!x ? "Nothing saved" : x.end === "full" ? "Done." : "Saved."}</h1>
    ${x ? `<p><b>${esc(cap(sesTxt(x)))}.</b></p>${fDay.k === "am" ? `<p>Water next, if you haven't yet.</p>` : fDay.k === "pm" ? `<p>That's it for today. Lights down, phone away.</p>` : ""}<p class="muted sm">Logged on Exercise${fDay.cl ? " and checked off your list" : ""}. Doing part of it counts too.</p>` : `<p>No step was marked as done, so nothing was logged. That's fine.</p>`}
    ${am ? `<section class="fx-sec fx-tm"><h2>Keep going?</h2><p class="sm">Your optional workout is next if you want it. You've already moved today, so stopping here is fine.</p><div class="cta-row"><button class="btn primary" data-opgo="0">See the workout</button><button class="btn ghost" data-oppass>Not today</button></div></section>` : ""}
    ${x ? recCard("now", x.id) : ""}
    <div class="cta-row"><button class="btn ${am ? "ghost" : "primary"} lg" id="dy-x2">Back to Exercise</button></div></section>`; }
  const s = L[fDay.i], e = exBy(s[0]), opt1 = /if you want/.test(s[1]), a = A[s[0]], act = obj(fDay.act) && fDay.act[s[0]], tl = opt_ ? fit().log.filter((l) => l.ss === fDay.id && l.ex === s[0]).length : 0;
  return `<section class="fx dy">${top}<p class="eyebrow">${esc(D.name)} · ${fDay.i + 1} of ${n}</p><p class="dy-sec">${esc(s[1])}</p><h1 tabindex="-1" id="dy-h">${esc(e.name)}</h1>
    ${window.NMFig ? NMFig.html(e.id, "How to do " + e.name) : ""}
    <p class="dy-dose"><b>${esc(s[2])}</b></p><p>${esc(s[3])}</p>${e.easy ? `<p class="muted sm">Easier: ${esc(e.easy)}</p>` : ""}${opt_ && e.watch ? `<p class="sm fx-watch"><b>Watch:</b> ${esc(e.watch)}</p>` : ""}
    ${a ? `<p class="muted sm">You marked this ${a === "y" ? "done" : "skipped"}. You can change it.</p>` : ""}${tl ? `<p class="sm">${tl} set${tl === 1 ? "" : "s"} saved with the timer.</p>` : ""}
    <div class="cta-row dy-nav"><button class="btn primary lg" id="dy-next">Did it</button><button class="btn ghost lg" id="dy-skip">Skip this one</button>${fDay.i ? `<button class="btn ghost lg" id="dy-prev">Back</button>` : ""}</div>
    ${opt_ ? `<div class="cta-row"><button class="btn ghost sm" id="dy-timer">Use the timer</button></div><details class="fold dy-act"${act ? " open" : ""}><summary>I did a different amount (optional)</summary><div class="fx-set"><label class="fx-num"><span>Sets</span><input id="dy-as" inputmode="numeric" value="${esc(act?.[0] ?? "")}"></label><label class="fx-num"><span>${isHold(e) ? "Seconds" : sided(e) ? "Reps each side" : "Reps"} in each set</span><input id="dy-aa" inputmode="numeric" value="${esc(act?.[1] ?? "")}"></label></div><p class="muted sm">Fill these in, then tap Did it. Left empty, the amount is saved as not entered.</p></details>` : ""}
    <p class="muted sm dy-stop">${opt1 ? `Standing is optional. <button class="lnk" id="dy-end">Finish here</button>` : `Had enough? <button class="lnk" id="dy-end">Stop here, what you did still counts</button>`}</p></section>`;
}
function dayStart() { const o = liveNow(); if (o && o !== fDay) finishNow(o, true); const t = Date.now(); Object.assign(fDay, { id: uid(), i: 0, ans: {}, d: today(), t }); delete fDay.ses; delete fDay.act; if (fDay.k === "opt") fDay.m = optMoves({ ...fDay, i: -1 }).map((x) => ({ ...x })); fit().now = fDay; save(); }
/* Turns what you answered into one saved session. Nothing done means nothing saved. auto = the app was closed partway, so it isn't treated as a choice to stop. */
function finishNow(N, auto) {
  const f = fit(), was = fDay; fDay = N; const ids = daySteps(N.k).map((s) => s[0]); fDay = was; if (f.now === N || f.now?.id === N.id) delete f.now;
  const A = ansOf(N), did = ids.filter((id) => A[id] === "y"), sk = ids.filter((id) => A[id] === "n"), st = [...new Set(f.log.filter((l) => l.ss === N.id && ids.includes(l.ex) && !did.includes(l.ex)).map((l) => l.ex))], sk2 = sk.filter((id) => !st.includes(id));
  if (!did.length && !st.length) { save(); return null; }
  const x = { id: N.id, d: N.d, t: N.t || Date.now(), k: N.k, s: ids, did, sk: sk2, ...(st.length ? { st } : {}), end: did.length === ids.length ? "full" : did.length + sk2.length + st.length === ids.length ? "part" : "stop", ...(N.short ? { short: 1 } : {}), ...(N.pt ? { pt: N.pt } : {}), ...(auto ? { auto: 1 } : {}) };
  if (N.k === "opt") { x.pl = Object.fromEntries(arr(N.m).map((m) => [m.id, [m.sets, m.amt]])); const act = Object.fromEntries(Object.entries(obj(N.act) ? N.act : {}).filter(([k]) => did.includes(k))); if (Object.keys(act).length) x.act = act; }
  sesL().push(x);
  const key = "day:" + N.k, said = f.log.find((l) => l.ex === key && l.d === N.d && !l.ss && l.lk); // checked off on the List earlier today: the same event, now with its steps
  let back; if (said) { back = H.relink?.(said.lk, x.id); said.ss = x.id; if (N.short) said.short = true; } else { if ((N.d === today() || !auto) && !H.hasTrk?.(x.id)) H.moved?.(x.id, lateAt(x)); f.log.push({ id: uid(), ex: key, d: N.d, t: x.t, ss: x.id, ...(N.short ? { short: true } : {}) }); }
  if (N.k === "opt" && !auto && (N.short || x.end !== "full")) event("short", "opt", x.id);
  save(); return { x, said, back };
}
const lateAt = (x) => x.d === today() ? 0 : Math.min(x.t, new Date(x.d + "T23:59").getTime()); // started before midnight, finished after: it counts for the day it started
function dayFinish() {
  const N = fDay, n = daySteps(N.k).length, r = finishNow(N); fDay = { ...N, i: n, ses: r?.x.id }; if (!r) return;
  const dt = lateAt(r.x), a = N.k === "opt" ? false : H.linkDone?.("day:" + N.k, dt), b = H.linkDone?.("move", dt) || N.mv; fDay.cl = !!a; save(); // a stretch is a move; it never checks off a separate workout
  toast("Saved.", () => { if (r.said) { r.back?.(); delete r.said.ss; delete r.said.short; dropSes(N.id); } else { dropSes(N.id, true); H.unlinkTrk?.(N.id); } H.undoLinked?.(a); H.undoLinked?.(b); fDay = null; save(); render(); });
}
function bDay(m) {
  const go = () => { render(); scrollTo(0, 0); setTimeout(() => $("#dy-h")?.focus({ preventScroll: true }), 0); };
  bCards(m);
  const x = () => { fDay = null; go(); };
  $("#dy-x", m).onclick = x; const x2 = $("#dy-x2", m); if (x2) x2.onclick = x;
  const li = $("#dy-list", m); if (li) li.onclick = () => { const D = DAY[fDay.k]; H.addLinked({ fit: "day:" + fDay.k, title: `${D.name} (10 min)`, rep: 1, mins: 10, eff: 1, notes: fDay.k === "am" ? "Starts in bed. Opens the stretch on Exercise, one move at a time." : "Ends lying down. Opens the stretch on Exercise, one move at a time." }); paint(); };
  $$("[data-dylen]", m).forEach((b) => b.onclick = () => { fDay.short = b.dataset.dylen === "1"; if (fDay.k === "opt") fDay.pt = fDay.short ? 0 : optState().pt || 0; paint(); });
  const g = $("#dy-go", m); if (g) g.onclick = () => { dayStart(); go(); };
  const mark = (v) => { const a1 = $("#dy-as", m), a2 = $("#dy-aa", m); if (v === "y" && a1 && !(+a1.value > 0) !== !(+a2.value > 0)) { toast("Fill in both numbers, or leave both empty."); return (+a1.value > 0 ? a2 : a1).focus(); }
    const L = daySteps(fDay.k), id = L[fDay.i][0]; ansOf(fDay)[id] = v; fDay.t = Date.now();
    const as = $("#dy-as", m), aa = $("#dy-aa", m); if (as) { const p = Math.min(50, Math.round(+as.value || 0)), q = Math.min(3600, Math.round(+aa.value || 0)); fDay.act = obj(fDay.act) ? fDay.act : {}; if (v === "y" && p > 0 && q > 0) fDay.act[id] = [p, q]; else delete fDay.act[id]; }
    if (fDay.i >= L.length - 1) dayFinish(); else { fDay.i++; fit().now = fDay; save(); } go(); };
  const nx = $("#dy-next", m); if (nx) nx.onclick = () => mark("y");
  const sk = $("#dy-skip", m); if (sk) sk.onclick = () => mark("n");
  const pv = $("#dy-prev", m); if (pv) pv.onclick = () => { fDay.i--; fit().now = fDay; save(); go(); };
  const en = $("#dy-end", m); if (en) en.onclick = () => { dayFinish(); go(); };
  const tm = $("#dy-timer", m); if (tm) tm.onclick = () => { const s = optMoves(fDay).find((x) => x.id === daySteps("opt")[fDay.i][0]); fPf = null; fSess = { id: s.id, sets: s.sets, amt: s.amt, opt: 1 }; fEx = s.id; R = null; render(); scrollTo(0, 0); };
}
let scrollTo_ = null;
function open(o = {}) { fSet = o.set ? newSet(o.set, o.of) : null; addId = ""; tidyNow(); const nw = liveNow(); fDay = o.opt && optOn() ? (nw?.k === "opt" ? nw : { k: "opt", short: !!o.short, i: -1, pt: o.short ? 0 : optState().pt || 0 }) : o.day && DAY[o.day] ? (nw?.k === o.day ? nw : { k: o.day, short: false, i: -1 }) : null; cStop(); wkOnly = !!o.week; if (o.week) delete fit().later; fChk = o.check ? { i: -1, a: {} } : null; fEx = o.ex && exBy(o.ex) ? o.ex : null; fSess = null; R = null; fPf = o.pf || null; fPfOne = !!o.ex; if (o.find != null) { fQ = fGear = fSup = ""; fHlpOn = false; fCat = ""; fArea = AREAS[o.find] ? o.find : ""; } if (o.cat != null) fCat = o.cat; if (o.cat || (o.plan && !prog()) || o.check) fAll = true; scrollTo_ = o.find != null ? ".fx-find" : o.week ? ".fx-due" : o.plan ? ".fx-plan" : o.cat ? ".fx-sec" : null; }
// v258: Exercise group on the Routines screen. Each switch puts one linked entry on the List.
function rtDef(k) {
  const lastC = checks()[checks().length - 1], nextC = lastC ? H.isoOff(Math.max(0, 7 * every() - dAgo(lastC.d))) : isoOff(0);
  return {
    "day:am": { fit: "day:am", title: "Morning stretch (10 min)", rep: 1, mins: 10, eff: 1, at: "07:15", notes: "Starts in bed. Opens the stretch on Exercise, one move at a time." },
    "day:pm": { fit: "day:pm", title: "Night stretch (10 min)", rep: 1, mins: 10, eff: 1, at: "21:00", notes: "Ends lying down. Opens the stretch on Exercise, one move at a time." },
    move: { fit: "move", title: "Today's move (a few minutes)", rep: 1, mins: 5, eff: 1, notes: "Opens Exercise, which picks something that fits today's check-in. Logging any move checks this off. On a low day, rest counts." },
    week: { fit: "week", title: "Weekly fitness check-in (1 min)", rep: 7, mins: 1, eff: 1, due: isoOff(7), notes: "Three quick questions on Exercise. You see any change to your plan before it happens." },
    check: { fit: "check", title: "Fitness check (can split over days)", rep: 7 * every(), mins: 10, eff: 2, due: nextC, notes: "Shows what to expect first. Skip any test. Stop for today keeps what you did." },
  }[k];
}
const RTX = [["day:am", "Every day. Starts in bed. There's a bad-day version that stays in bed."], ["day:pm", "Every day. Ends lying down."], ["move", "Every day. Picks a move for today's energy. Logging any move checks it off."], ["week", "Once a week. Three taps. Low energy never moves your plan down."], ["check", ""]];
function rtView() {
  const on = (k) => H.hasLinked(k);
  return `<section class="rt-g rt-fx"><h3>Exercise</h3><p class="muted sm">Each one goes on your List and opens the right screen on Exercise. Turn on only what helps.</p><ul class="rt-es">${RTX.map(([k, d]) => { const t = rtDef(k); return `<li class="rt-e${on(k) ? " on" : ""}"><input type="checkbox" class="rt-sw" role="switch" data-rt-fx="${k}" ${on(k) ? "checked" : ""} aria-label="${esc(t.title)}"><span class="rt-eb"><b>${esc(t.title)}</b><span class="muted sm">${esc(d || `Every ${every()} week${every() === 1 ? "" : "s"}. Shows what to expect first. You can split it over days.`)}</span></span></li>`; }).join("")}</ul></section>`;
}
function rtBind(m) {
  $$("[data-rt-fx]", m).forEach((c) => c.onchange = () => { const k = c.dataset.rtFx;
    if (c.checked) { H.addLinked(rtDef(k), true); toast("Turned on. This routine is now on your List."); }
    else { const gone = H.unlink(k); toast("Turned off. This routine is off your List.", () => { H.S().tasks.push(...gone); save(); render(); }); }
    render(); });
}
// Called when a linked list task is marked done from the list. Plan tasks advance the plan.
/* v338: Undo of a list task also takes back the plan session and weekly skip that task's completion made.
   The plan only steps back if nothing happened since (no "how did it feel" answer, no moves in the next session);
   otherwise the later progress is kept and the link is dropped (counted as kept). Returns the number kept. */
function unlink(lk) {
  if (!lk) return 0; let kept = 0; const L = fit().log; for (let i = L.length - 1; i >= 0; i--) if (L[i].lk === lk) { if (L[i].ss) { delete L[i].lk; kept++; } else L.splice(i, 1); } // a stretch you later recorded step by step stays
  const P = prog(), i = P ? arr(P.hist).length ? P.hist.findIndex((h) => h?.lk === lk) : -1 : -1; let keep = false;
  if (i >= 0) { const h = P.hist[i]; if (i === P.hist.length - 1 && !h.feel && P.n === (h.to ?? h.n + 1) && !P.done.length && !P.sid) { P.hist.pop(); P.n = h.n; P.done = h.pd || []; P.ask = !!h.pa; if (h.ss) P.sid = h.ss; } else { delete h.lk; delete h.pd; delete h.pa; kept++; keep = true; } }
  for (const q of arr(fit().past)) for (const h of arr(q.hist)) if (h.lk === lk) { delete h.lk; delete h.pd; delete h.pa; kept++; keep = true; }
  for (const x of arr(fit().ses).filter((x) => x.lk === lk)) { if (keep || x.k === "plan" && x.end !== "said" && [P, ...arr(fit().past)].some((q) => arr(q?.hist).some((h) => h.ss === x.id))) delete x.lk; else dropSes(x.id); }
  const W = fit().wk || [], j = W.findIndex((w) => w.lk === lk); if (j >= 0) W.splice(j, 1);
  save(); return kept;
}
function taskDone(key, lk) { if (key.startsWith("day:") && !fit().log.some((l) => l.ex === key && l.d === today())) { fit().log.push({ id: uid(), ex: key, d: today(), t: Date.now(), ...(lk ? { lk } : {}) }); save(); }
  if (key === "plan") { const P = prog(); if (P && P.n < P_N) pFinish(true, lk); }
  if (key === "week") { wks().push({ d: today(), skip: true, ...(lk ? { lk } : {}) }); save(); } }
/* ---------- Sessions, the optional workout, recovery answers and plan checks ----------
   fit.ses  one row per session: what was offered (s), what you said you did (did), skipped (sk), started with the timer but not finished (st), and how it ended:
            full, part (went through it, skipped some), stop (stopped before the end), said (checked off on the List, movements not recorded).
            Exercise entries carry the session id (ss). Totals still read fit.log, so a session is never a second event.
   fit.now  the step player's place today.   fit.opt  the optional workout.   fit.past  earlier plans with their sessions.
   fit.ch   explicit changes: Not today, shorter or stopped early, changed movements, changed timing.
   fit.rcv  recovery questions on or off.   fit.rec  answers, each linked to one or more sessions.   fit.pf  plan checks. */
const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x), arr = (x) => Array.isArray(x) ? x.filter(obj) : [], cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const lst = (k) => { const f = fit(); if (!Array.isArray(f[k])) f[k] = []; return f[k]; };
const sesL = () => lst("ses"), recL = () => lst("rec"), chL = () => lst("ch");
const sesOf = (id) => id ? arr(fit().ses).find((x) => x.id === id) || null : null;
const sesId = (ex) => { if (!fSess || fSess.id !== ex) return ""; if (fSess.opt) return fit().now?.id || ""; const P = prog(); return P ? (P.sid ||= uid()) : ""; };
/* A library move can be a session of its own (k "one"), only while its recovery questions are on. One row per move per day; every set keeps its own entry, time, version and weight in fit.log.
   If its last set is deleted, the row goes too, unless a recovery answer points at it. Then it stays, marked del. */
function libSes(ex) { if (!rcv().lib) return null; let x = arr(fit().ses).find((q) => q.k === "one" && q.ex === ex && q.d === today()); if (!x) { x = { id: uid(), d: today(), t: Date.now(), k: "one", ex, s: [ex], did: [ex], sk: [], end: "sets" }; sesL().push(x); } return x; }
function libSync(id) {
  const x = sesOf(id); if (x?.k !== "one") return; const S = fit().log.filter((l) => l.ss === id), T = S.map((l) => l.t).filter(tOK);
  if (S.length) { if (T.length) x.t = Math.max(...T); x.did = [x.ex]; delete x.del; } else if (recsFor(id).length) { x.did = []; x.del = 1; } else fit().ses = fit().ses.filter((q) => q !== x);
}
const progName = (k) => PROG[k]?.name || "Starter plan";
const lenOf = (x, k) => Array.isArray(x[k]) ? x[k].length : 0;
function sesTxt(x) {
  if (!x) return "amount not recorded"; if (x.k === "one") { const e = exBy(x.ex), S = fit().log.filter((l) => l.ss === x.id); return x.del ? "sets deleted, the answer is kept" : S.length && e ? `${S.length} ${S.length === 1 ? "set" : "sets"}: ${S.map((l) => logLbl(l, e)).join("; ")}` : "amount not recorded"; } if (x.end === "said") return "checked off on the List, movements not recorded";
  const w = x.k === "am" || x.k === "pm" ? "steps" : "movements", d = lenOf(x, "did"), n = lenOf(x, "s"), sk = lenOf(x, "sk"), st = lenOf(x, "st");
  return `${d} of ${n} ${w} done${st ? `, ${st} partly` : ""}${sk ? `, ${sk} skipped` : ""}${x.end === "stop" ? (x.auto ? ", not finished" : ", stopped early") : ""}${x.short && x.k === "opt" ? " (shorter version)" : ""}${x.pt ? ` (part ${x.pt} of 2)` : ""}`;
}
function todayTxt() { const L = fit().log.filter((l) => l.d === today()), R2 = L.filter((l) => String(l.ex).startsWith("day:")), n = L.length - R2.length; return [...R2.map((l) => `${l.ex === "day:opt" ? "Optional workout" : DAY[l.ex.slice(4)]?.name || "Routine"}: ${sesTxt(sesOf(l.ss))}`), n ? `${n} set${n === 1 ? "" : "s"} logged` : ""].filter(Boolean).join(". "); }
function dropSes(id, sets) { const f = fit(); for (const k of ["ses", "ch"]) if (Array.isArray(f[k])) f[k] = f[k].filter((x) => !(k === "ses" ? x?.id === id : x?.ss === id)); if (sets) f.log = f.log.filter((l) => l.ss !== id);
  if (Array.isArray(f.rec)) f.rec = f.rec.filter((r) => { if (!Array.isArray(r?.for)) return true; const n = r.for.length; r.for = r.for.filter((q) => q?.s !== id); return r.for.length || !n; }); }
const event = (k, on, ss) => { const e = { id: uid(), d: today(), t: Date.now(), k, on, ...(ss ? { ss } : {}) }; chL().push(e); return e; };
const liveNow = () => { const N = fit().now; return obj(N) && N.d === today() && (DAY[N.k] || (N.k === "opt" && cleanM(N.m).length)) && N.i >= 0 ? N : null; };
function tidyNow() { const f = fit(), N = f.now; if (!N || N === fDay) return; if (!obj(N) || typeof N.id !== "string" || typeof N.d !== "string" || !(DAY[N.k] || N.k === "opt")) { delete f.now; return; } if (N.d < today()) finishNow(N, true); }
function nowCard(w) { const N = liveNow(); if (!N || (N.k === "opt") !== (w === "opt")) return ""; const was = fDay; fDay = N; const n = daySteps(N.k).length; fDay = was; return `<p class="sm fx-now"><b>${N.k === "opt" ? "Workout" : esc(DAY[N.k].name)} in progress,</b> at ${Math.min(n, N.i + 1)} of ${n}. <button class="lnk" data-nowgo>Continue</button> · <button class="lnk" data-nowend>Finish with what I did</button></p>`; }

/* --- Optional workout --- */
const OPT_NOTE = "These amounts are examples from the exercise library, not set for you personally. If a physical therapist or doctor gave you numbers, use theirs.";
const PRE = { seatA: ["Seated gentle", () => pMoves("seat", 0)], seatB: ["Seated gentle, second set of movements", () => pMoves("seat", 1)], seatS: ["Short seated", () => pMoves("seat", 0).slice(0, 3).map((x) => ({ ...x, sets: 1 }))], ptA: ["Lying down", () => pMoves("pt", 0)], mine: ["My own", () => fit().fav.filter((id) => exBy(id)).slice(0, 6).map((id) => { const p = plan(exBy(id)); return { id, sets: p.sets, amt: p.amt }; })] };
const ARRS = [["later", "Later, if I want", "Shows on Today after your morning stretch, or from the time below."], ["after", "Right after my morning stretch", "Offered when the stretch ends. No card on Today."], ["split", "Two shorter parts", "The same movements in the same order, half at a time. Either part is fine on its own."]];
const clampN = (v, lo, hi, d) => { const n = Math.round(+v); return isFinite(n) && n >= lo ? Math.min(hi, n) : d; };
const cleanM = (L) => { const seen = new Set(); return arr(L).filter((x) => exBy(x.id) && !seen.has(x.id) && seen.add(x.id)).map((x) => { const e = exBy(x.id); return { id: x.id, sets: clampN(x.sets, 1, 10, e.sets), amt: clampN(x.amt, 1, 3600, e.amt) }; }); };
/* The saved routine, with a today-only or one-week change laid over it. When a change runs out nothing gets longer by itself: it stays until you choose. */
function opt(saved) { const o = obj(fit().opt) ? fit().opt : {}, t = !saved && obj(o.tmp) && obj(o.tmp.f) ? o.tmp : null, x = { ...o, ...(t ? t.f : {}) }, m = cleanM(x.m); return { on: o.on === 1, r: PRE[x.r] ? x.r : "mine", m, sh: Math.min(m.length, clampN(x.sh, 1, 20, 3)), arr: ARRS.some(([k]) => k === x.arr) ? x.arr : "later", at: /^\d\d:\d\d$/.test(x.at || "") ? x.at : "13:00", no: o.no, tmp: t, old: !!t && String(t.u) < today() }; }
const optOn = () => { const o = opt(); return o.on && o.m.length > 0; };
function optMoves(N) { if (N.i >= 0 && arr(N.m).length) return cleanM(N.m); const o = opt(); if (N.short) return o.m.slice(0, o.sh).map((x) => ({ ...x, sets: 1 })); const h = Math.ceil(o.m.length / 2); return N.pt === 1 ? o.m.slice(0, h) : N.pt === 2 ? o.m.slice(h) : o.m; }
const optSteps = (N) => optMoves(N).map((x) => { const e = exBy(x.id); return [x.id, POS[e.pos], planLbl(e, x), e.how]; });
const OPTD = (N) => ({ name: "Optional workout" + (N.pt ? `, part ${N.pt} of 2` : ""), sub: `${PRE[opt().r][0]}. This is extra. There's nothing to catch up on.`, short: "Shorter" });
const inAm = (id) => DAY.am.steps.some((s) => s[0] === id), amDid = (id) => arr(fit().ses).some((x) => x.k === "am" && x.d === today() && Array.isArray(x.did) && x.did.includes(id));
function optState() {
  const o = opt(); if (!optOn()) return { s: "off" }; if (liveNow()?.k === "opt") return { s: "now" };
  const T = arr(fit().ses).filter((x) => x.k === "opt" && x.d === today()), last = T[T.length - 1], split = o.arr === "split" && o.m.length > 1;
  if (T.length && !(split && T.every((x) => x.pt === 1))) return { s: "done", x: last }; if (o.no === today()) return { s: "pass", x: last };
  return split ? { s: T.length ? "part" : "ready", pt: T.length ? 2 : 1, x: last } : { s: "ready" };
}
function optCard(home) {
  const st = optState(), o = opt(); if (st.s === "off") return "";
  const am = arr(fit().ses).some((x) => x.k === "am" && x.d === today()) || fit().log.some((l) => l.ex === "day:am" && l.d === today()), hm = new Date().toTimeString().slice(0, 5);
  if (!home && (["done", "pass"].includes(st.s) || (st.s !== "now" && (o.arr === "after" || !(am || hm >= o.at))))) return "";
  const n = optMoves({ pt: st.pt, i: -1 }).length, wrap = (b) => `<section class="${home ? "fx-sec" : "also"} fx-opt"><p class="eyebrow">Optional workout</p>${b}</section>`, chg = `<button class="lnk" data-set="opt">Change this</button>`;
  if (st.s === "now") return wrap(nowCard("opt"));
  const ended = o.old ? `<div class="fx-feel"><p class="sm"><b>Your ${o.tmp.w === "day" ? "change for the day" : "one-week change"} has ended.</b> This is still the changed version. Your saved workout is ${esc(PRE[PRE[fit().opt.r] ? fit().opt.r : "mine"][0])}, ${cleanM(fit().opt.m).length} movements.</p><div class="cta-row"><button class="btn ghost sm" data-optmp="back">Go back to my saved workout</button><button class="btn ghost sm" data-optmp="keep">Keep this version</button></div></div>` : o.tmp ? `<p class="sm">Changed for ${o.tmp.w === "day" ? "today" : `this week, until ${esc(dayLbl(o.tmp.u))}`}. After that, you choose whether to go back.</p>` : "";
  if (st.s === "pass") return wrap(`<p class="sm">Not today. ${st.x ? `${esc(cap(sesTxt(st.x)))}. ` : ""}It's here again tomorrow. ${chg}</p>`);
  if (st.s === "done") return wrap(`<p class="sm"><b>${esc(cap(sesTxt(st.x)))}.</b> Saved for today. <button class="lnk" data-opgo="0">Do another</button> · ${chg}</p>`);
  return wrap(`<h2>${st.pt === 2 ? "Part 2 is here if you want it" : esc(PRE[o.r][0])}</h2><p class="muted sm">${n} movement${n === 1 ? "" : "s"}${st.pt ? `, part ${st.pt} of 2` : ""}. ${am ? "You already did your morning stretch. " : ""}This is extra, only if you want it.</p>${ended}
    <div class="cta-row"><button class="btn primary" data-opgo="0">Start</button><button class="btn ghost" data-opgo="1">Shorter version</button><button class="btn ghost" data-oppass>Not today</button></div><p class="sm">${chg}</p>`);
}

/* --- Setup and settings screen --- */
let addId = "";
const exTasks = () => H.S().tasks.filter((t) => !t.done && (t.fit === "plan" || String(t.fit || "").startsWith("ex:")));
function newSet(v, of) { const first = !opt().on, o = opt(first); return { v, of: !!of, first, sc: "", rep: "keep", d: { r: first && !o.m.length ? "" : o.r, m: o.m.map((x) => ({ ...x })), sh: o.sh || 3, arr: o.arr, at: o.at } }; }
const rad = (g, v, cur, l, d = "") => `<label class="fx-rad"><input type="radio" name="${g}" value="${esc(v)}" ${cur === v ? "checked" : ""}><span><b>${esc(l)}</b>${d ? `<span class="muted sm">${esc(d)}</span>` : ""}</span></label>`;
const ckb = (id, on, l) => `<label class="fx-rad"><input type="checkbox" id="${id}" ${on ? "checked" : ""}><span>${l}</span></label>`;
function vSet() {
  const F = fSet, top = `<div class="g-toprow"><button class="btn ghost sm" id="st-x" hidden>← Exercise</button></div>`;
  if (F.v === "pref") return vPref(top);
  const D = F.d, w = exTasks(), ov = D.m.filter((x) => inAm(x.id)).map((x) => exBy(x.id).name.toLowerCase());
  const st = (i, k, v, lbl) => `<label class="fx-num"><span>${lbl}</span><input inputmode="numeric" data-sv="${k}" data-i="${i}" value="${esc(v)}"></label>`;
  return `<section class="fx fx-setv">${top}<p class="eyebrow">Exercise</p><h1>Optional workout</h1>
    <p class="muted">One workout you can do later in the day if you want. It's never on your List, never overdue, and there's nothing to catch up on.</p>
    <fieldset class="fx-fs"><legend>Workout</legend>${Object.entries(PRE).map(([k, [n]]) => rad("st-r", k, D.r, n, k === "mine" ? "Starts from your favorites. Add any movement." : k === "ptA" ? "All on a bed or the floor." : "All in a chair.")).join("")}</fieldset>
    ${D.r ? `<h2>What's in it</h2><p class="muted sm">${OPT_NOTE}</p>
    ${D.m.length ? `<ol class="fx-ml">${D.m.map((x, i) => { const e = exBy(x.id); return `<li><b>${esc(e.name)}</b> <span class="muted sm">${POS[e.pos]}</span>${inAm(x.id) ? ` <span class="fx-ov sm">also in the morning stretch</span>` : ""}<div class="fx-set">${st(i, "sets", x.sets, "Sets")}${st(i, "amt", x.amt, isHold(e) ? "Seconds" : sided(e) ? "Reps each side" : "Reps")}</div><div class="cta-row">${i ? `<button class="btn ghost sm" data-sup="${i}" aria-label="Move up: ${esc(e.name)}">Move up</button>` : ""}<button class="btn ghost sm" data-sdel="${i}" aria-label="Take out: ${esc(e.name)}">Take out</button></div></li>`; }).join("")}</ol>` : `<p class="sm">Nothing in it yet. Add a movement.</p>`}
    <div class="fx-add"><label class="fld"><span>Add a movement</span><select id="st-add"><option value="">Choose one</option>${FCAT.map(([k, h]) => `<optgroup label="${esc(h)}">${EX.filter((e) => e.cat === k && !D.m.some((x) => x.id === e.id)).map((e) => `<option value="${esc(e.id)}"${addId === e.id ? " selected" : ""}>${esc(e.name)} (${POS[e.pos].toLowerCase()})</option>`).join("")}</optgroup>`).join("")}</select></label><button class="btn ghost" id="st-addb">Add it</button></div>
    ${ov.length ? `<p class="sm"><b>Same as your morning stretch:</b> ${esc(ov.join(", "))}. Keep them, take them out, or skip them on the day.</p>` : ""}
    ${D.m.length > 1 ? `<label class="fld fx-short"><span>Shorter version: how many movements, from the top, one set each</span><input id="st-sh" inputmode="numeric" value="${esc(Math.min(D.sh, D.m.length))}"></label>` : ""}` : ""}
    <fieldset class="fx-fs"><legend>How it fits your day</legend>${ARRS.map(([k, l, d]) => rad("st-a", k, D.arr, l, d)).join("")}</fieldset>
    ${D.arr === "after" ? "" : `<label class="fld"><span>Show it on Today from</span><input type="time" id="st-at" value="${esc(D.at)}"></label><p class="muted sm">Or as soon as your morning stretch is recorded. It's a card, not an alarm.</p>`}
    ${F.first && w.length ? `<fieldset class="fx-fs"><legend>You already have this on your List</legend><p class="sm">${esc(w.map((t) => t.title).join(", "))}</p>${rad("st-rep", "keep", F.rep, "Keep it there too")}${rad("st-rep", "off", F.rep, "Take it off my List", "Your plan and everything you've recorded stay.")}</fieldset>` : ""}
    ${F.first ? "" : `<fieldset class="fx-fs" id="st-scf"><legend>How long should this change last?</legend>${rad("st-sc", "day", F.sc, "Just today")}${rad("st-sc", "week", F.sc, "For the next week")}${rad("st-sc", "on", F.sc, "From now on")}<p class="muted sm">When a short change ends, it doesn't switch back or get longer by itself. The card asks what you want.</p></fieldset>`}
    <p class="sm" id="st-msg" role="alert"></p>
    <div class="cta-row"><button class="btn primary lg" id="st-save">${F.first ? "Turn it on" : "Save this change"}</button>${F.first ? "" : `<button class="btn ghost" id="st-off">Turn it off</button>`}</div>
    <p class="sm"><button class="lnk" data-set="pref">Recovery questions and plan checks</button></p></section>`;
}
const RW = [["now", "Right after"], ["d1", "The next day"], ["d2", "About 2 days later"]], PFM = [["off", "Never"], ["time", "Now and then", "About every 4 weeks."], ["pat", "When I keep changing it", "Counts days in the last 2 weeks you tapped Not today, did less, or changed it. Days with nothing recorded never count."], ["both", "Both"]];
function vPref(top) {
  const r = rcv(), p = pfs(), P = prog(), m = fSet.pm ?? p.m;
  return `<section class="fx fx-setv">${top}<p class="eyebrow">Exercise</p><h1>Recovery questions and plan checks</h1><p class="muted">All optional. Each one works on its own.</p>
    <h2>Recovery questions</h2><p class="muted sm">Feeling fine after a workout doesn't always mean the next days go fine. This asks how you are and whether you could do what you needed to. Pick what it asks about. At most one card a day, plus one right after you finish.</p>
    ${ckb("rc-on", r.on, "Ask me how I'm recovering")}<p class="muted sm">After the optional workout and starter plan sessions.</p>
    ${ckb("rc-str", r.str, "Ask after my morning and night stretches")}
    ${ckb("rc-lib", r.lib, "Ask after single moves from the library")}<p class="muted sm">Only for what you do after turning it on.</p>${r.any ? `<div class="fx-sub2">${RW.map(([k, l]) => ckb("rc-" + k, r.w.includes(k), l)).join("")}</div>` : ""}
    <p class="muted sm">While the first one is on, starter plan amounts stay where they are until you change them. The other two don't affect your plan. Answers never change your plan.</p>
    <fieldset class="fx-fs"><legend>Ask if my workout still fits?</legend>${PFM.map(([k, l, d]) => rad("pf-m", k, m, l, d)).join("")}
    ${m === "pat" || m === "both" ? `<div class="fld" role="group" aria-label="How many days of changes"><span>Ask after this many days with a change, in 2 weeks</span><div class="chips">${[3, 5, 8].map((n) => `<button data-pfn="${n}" aria-pressed="${p.n === n && p.m === m}">${n} days</button>`).join("")}</div></div>${p.m !== m ? `<p class="sm" role="status">Not on yet. Pick 3, 5 or 8 to turn it on. It's only a preference, not a health measure.</p>` : ""}` : ""}
    <p class="muted sm">After you answer, it stays quiet for at least 2 weeks. It never changes anything by itself.</p></fieldset>
    <h2>Starter plan</h2>${P ? `${ckb("pl-hold", !!P.hold || r.on, r.on ? "Keep my amounts the same until I change them (on with recovery questions)" : "Keep my amounts the same until I change them")}<p class="muted sm">Off means amounts go up as you finish whole sessions, the way the plan was made.</p>` : ""}
    ${ckb("pl-auto", fit().auto === 1, "Apply suggested plan changes without asking")}<p class="muted sm">Off means you see each change first and choose. While amounts are kept the same, going up always asks first.</p>
    <p class="sm"><button class="lnk" data-set="opt">Optional workout</button></p></section>`;
}
function bSet(m) {
  const F = fSet, keep = (sel) => { paint(); setTimeout(() => $(sel)?.focus({ preventScroll: true }), 0); };
  $("#st-x", m).onclick = () => { fSet = null; addId = ""; render(); scrollTo(0, 0); };
  $$("[data-set]", m).forEach((b) => b.onclick = () => { fSet = newSet(b.dataset.set); render(); scrollTo(0, 0); });
  const ck = (id, fn) => { const c = $("#" + id, m); if (c) c.onchange = () => { fn(c.checked); save(); keep("#" + id); }; };
  if (F.v === "pref") {
    const rr = () => (fit().rcv = obj(fit().rcv) ? fit().rcv : {});
    ck("rc-on", (v) => { const r = rr(); r.on = v ? 1 : 0; if (v) { r.first = +r.first || +r.from || Date.now(); r.from = Date.now(); if (!Array.isArray(r.w) || !r.w.length) r.w = RW.map(([k]) => k); } });
    ["str", "lib"].forEach((q) => ck("rc-" + q, (v) => { const r = rr(); r[q] = v ? 1 : 0; if (v) { r[q + "A"] = tOK(r[q + "A"]) ? r[q + "A"] : Date.now(); r[q + "F"] = Date.now(); if (!Array.isArray(r.w) || !r.w.length) r.w = RW.map(([k]) => k); } }));
    RW.forEach(([k]) => ck("rc-" + k, (v) => { const r = rr(), w = new Set(rcv().w); v ? w.add(k) : w.delete(k); r.w = [...w]; }));
    ck("pl-hold", (v) => { const P = prog(); if (rcv().on) return toast("Amounts stay the same while recovery questions are on."); if (v) P.hold = 1; else delete P.hold; }); ck("pl-auto", (v) => { if (v) fit().auto = 1; else delete fit().auto; });
    const setPf = (md, n) => { fit().pf = { ...(obj(fit().pf) ? fit().pf : {}), m: md, ...(n ? { n } : {}), from: Date.now() }; fSet.pm = null; save(); toast(md === "off" ? "Off. It won't ask." : "Saved."); };
    $$('[name="pf-m"]', m).forEach((c) => c.onchange = () => { const v = c.value; if (v === "pat" || v === "both") { fSet.pm = v; if (pfs().m !== "off") { fit().pf.m = "off"; save(); } } else setPf(v); keep(`[name="pf-m"][value="${v}"]`); });
    $$("[data-pfn]", m).forEach((b) => b.onclick = () => { setPf(fSet.pm ?? pfs().m, +b.dataset.pfn); keep(`[data-pfn="${b.dataset.pfn}"]`); });
    return;
  }
  const D = F.d, own = () => { D.r = "mine"; };
  $$('[name="st-r"]', m).forEach((c) => c.onchange = () => { D.r = c.value; D.m = cleanM(PRE[D.r][1]()); D.sh = Math.min(3, D.m.length || 3); keep(`[name="st-r"][value="${D.r}"]`); });
  $$('[name="st-a"]', m).forEach((c) => c.onchange = () => { D.arr = c.value; keep(`[name="st-a"][value="${D.arr}"]`); });
  $$('[name="st-rep"]', m).forEach((c) => c.onchange = () => { F.rep = c.value; }); $$('[name="st-sc"]', m).forEach((c) => c.onchange = () => { F.sc = c.value; });
  $$("[data-sv]", m).forEach((i) => i.onchange = () => { const x = D.m[+i.dataset.i], k = i.dataset.sv; x[k] = clampN(i.value, 1, k === "sets" ? 10 : 3600, x[k]); i.value = x[k]; });
  $$("[data-sdel]", m).forEach((b) => b.onclick = () => { D.m.splice(+b.dataset.sdel, 1); own(); keep(D.m.length ? `[data-sdel="${Math.min(+b.dataset.sdel, D.m.length - 1)}"]` : "#st-add"); });
  $$("[data-sup]", m).forEach((b) => b.onclick = () => { const i = +b.dataset.sup; [D.m[i - 1], D.m[i]] = [D.m[i], D.m[i - 1]]; keep(i > 1 ? `[data-sup="${i - 1}"]` : `[data-sdel="0"]`); });
  const ad = $("#st-add", m); if (ad) ad.onchange = () => { addId = ad.value; };
  const ab = $("#st-addb", m); if (ab) ab.onclick = () => { const e = exBy(ad.value); if (!e) return; const p = plan(e); D.m.push({ id: e.id, sets: p.sets, amt: p.amt }); own(); addId = ""; keep("#st-add"); };
  const sh = $("#st-sh", m); if (sh) sh.onchange = () => { D.sh = clampN(sh.value, 1, D.m.length, D.sh); sh.value = D.sh; };
  const at = $("#st-at", m); if (at) at.onchange = () => { if (/^\d\d:\d\d$/.test(at.value)) D.at = at.value; };
  $("#st-save", m).onclick = () => {
    const say = (t, sel) => { $("#st-msg", m).textContent = t; $(sel, m)?.focus(); }; if (!D.r) return say("Pick a workout first.", '[name="st-r"]'); if (!D.m.length) return say("Add at least one movement first.", "#st-add"); if (!F.first && !F.sc) return say("Choose how long this change should last.", '[name="st-sc"]');
    const f = fit(), was = JSON.stringify(f.opt || null), chWas = JSON.stringify(f.ch || null), o = opt(), v = { r: D.r, m: D.m, sh: Math.min(D.sh, D.m.length), arr: D.arr, at: D.at }, J = JSON.stringify; let gone = [];
    const swap = J(o.m) !== J(D.m) || o.sh !== v.sh, move = o.arr !== D.arr || o.at !== D.at;
    if (F.first) { f.opt = { ...(obj(f.opt) ? f.opt : {}), ...v, on: 1 }; delete f.opt.tmp; if (F.rep === "off") gone = exTasks(); if (gone.length) H.S().tasks = H.S().tasks.filter((t) => !gone.includes(t)); }
    else { if (F.sc === "on") { Object.assign(f.opt, v); delete f.opt.tmp; } else f.opt.tmp = { w: F.sc, u: isoOff(F.sc === "day" ? 0 : 6), f: v }; if (!F.of) { if (swap) event("swap", "opt"); if (move) event("move", "opt"); } }
    const first = F.first; save(); fSet = null; addId = ""; render(); scrollTo(0, 0); $(".fx-opt")?.scrollIntoView({ block: "center" });
    toast(first ? "On. It's here and on Today when it fits, only if you want it." : F.sc === "on" ? "Saved. This is your workout from now on." : F.sc === "day" ? "Changed for today." : `Changed until ${dayLbl(isoOff(6))}.`, () => { const x = JSON.parse(was), c = JSON.parse(chWas); if (x) fit().opt = x; else delete fit().opt; if (c) fit().ch = c; else delete fit().ch; H.S().tasks.push(...gone.filter((t) => !H.S().tasks.some((q) => q.id === t.id))); save(); render(); });
  };
  const of = $("#st-off", m); if (of) of.onclick = () => { fit().opt.on = 0; const N = liveNow(); if (N?.k === "opt") finishNow(N, true); save(); fSet = null; render(); scrollTo(0, 0); toast("Off. Your workout and history are kept.", () => { fit().opt.on = 1; save(); render(); }); };
}

/* --- Recovery answers --- */
const rcv = () => { const r = obj(fit().rcv) ? fit().rcv : {}; const n = (k) => tOK(+r[k]) ? +r[k] : 0; return { any: [r.on, r.str, r.lib].includes(1), str: r.str === 1, strF: n("strF"), strA: n("strA"), lib: r.lib === 1, libF: n("libF"), libA: n("libA"), on: r.on === 1, from: +r.from || 0, first: +r.first || +r.from || 0, w: Array.isArray(r.w) ? r.w.filter((k) => RW.some(([q]) => q === k)) : [], q: r.q }; };
const holdOn = () => !!prog()?.hold || rcv().on; // no step-ups from finished sessions
const SY = [["better", "Better than usual"], ["same", "About usual"], ["bit", "A bit worse"], ["lot", "Much worse"], ["idk", "Not sure"]], SYN = [["better", "Better"], ["same", "About the same"], ["bit", "A bit worse"], ["lot", "Much worse"], ["idk", "Not sure"]], AD = [["yes", "Yes"], ["some", "Some of them"], ["no", "No"], ["idk", "Not sure"]];
const lab = (L, v) => (L.find(([k]) => k === v) || [])[1], dayOf = (t) => new Date(t).toLocaleDateString("en-CA"), hrs = (t) => (Date.now() - t) / 36e5;
const tOK = (v) => typeof v === "number" && isFinite(v) && v > 0; // the one test for a usable time. A bad time hides only what needs the time; the session and answer still count
const workout = (x) => (x.k === "opt" || x.k === "plan") && x.end !== "said";
const RK = { opt: ["on", "from", "first"], plan: ["on", "from", "first"], am: ["str", "strF", "strA"], pm: ["str", "strF", "strA"], one: ["lib", "libF", "libA"] };
const recK = (x) => Object.hasOwn(RK, x.k) && x.end !== "said"; // kinds of session a recovery answer can belong to
const rOn = (x, r = rcv()) => recK(x) && r[RK[x.k][0]] && tOK(x.t) && x.t >= r[RK[x.k][1]];
const rHas = (x, r = rcv()) => recK(x) && (workout(x) || (r[RK[x.k][2]] && tOK(x.t) && x.t >= r[RK[x.k][2]]) || recsFor(x.id).length > 0); // shown with recovery. Older stretches and moves aren't pulled in
const sName = (x) => x.k === "opt" ? "optional workout" : x.k === "one" ? (exBy(x.ex)?.name || "a move").toLowerCase() : DAY[x.k] ? DAY[x.k].name.toLowerCase() : progName(x.tr).toLowerCase();
const sDay = (x) => tOK(x.t) ? dayOf(x.t) : x.d;
const sT = (x, at) => { if (x.k !== "one") return x.t; const T = fit().log.filter((l) => l.ss === x.id && tOK(l.t) && l.t <= at).map((l) => l.t); return T.length ? Math.max(...T) : x.t <= at ? x.t : 0; }; // for a move done in several sets, time runs from the last set before the answer
const recsFor = (id) => arr(fit().rec).filter((r) => arr(r.for).some((q) => q.s === id)).sort((a, b) => (tOK(a.at) ? a.at : 0) - (tOK(b.at) ? b.at : 0));
const recAt = (id, w) => arr(fit().rec).find((r) => arr(r.for).some((q) => q.s === id && q.w === w));
/* What could be asked today, as [session, when]. Days are calendar days from when the session ended, with a minimum number of hours so a workout near midnight isn't asked about minutes later. */
function recDue(all) {
  const r = rcv(); if (!r.any || (!all && r.q === today())) return []; const out = [];
  for (const x of arr(fit().ses)) { if (x.del || !rOn(x, r)) continue; const n = dAgo(dayOf(x.t)), h = hrs(x.t);
    if (n === 1 && h >= 8 && r.w.includes("d1") && !recAt(x.id, "d1")) out.push([x, "d1"]);
    else if ((n === 2 || n === 3) && h >= 36 && r.w.includes("d2") && !recAt(x.id, "d2")) out.push([x, "d2"]);
    else if (n >= 4 && n <= 7 && !recAt(x.id, "later") && !recsFor(x.id).some((q) => dAgoAt(x.t, q.at) >= 4)) { const L = recsFor(x.id).filter((q) => !q.skip && q.sy && arr(q.for).some((z) => z.s === x.id && z.w !== "now")), l = L[L.length - 1]; if (l && (l.sy === "bit" || l.sy === "lot")) out.push([x, "later"]); } }
  return out;
}
let rcA = {}, rcFor = null; // rcFor = [[session id, when]] when you open the question yourself
function seenToday() { // what today's records already say, with the time, so it isn't asked again
  const hx = arr(H.S().hx).filter((e) => e.d === today()), e = hx[hx.length - 1], tm = (t) => new Date(t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }), out = [];
  if (e && +e.at) { const p = [e.fuel ? `energy ${["", "low", "some", "good"][e.fuel]}` : "", e.pain != null ? `pain ${e.pain}` : ""].filter(Boolean); if (p.length) out.push(`check-in at ${tm(e.at)}: ${p.join(", ")}`); }
  const c = arr(H.S().trk?.log).filter((q) => q.k === "crash" && q.d === today() && +q.at); if (c.length) out.push(`energy crash at ${tm(c[c.length - 1].at)}`); return out.join("; ");
}
/* An answer covers the sets it was given for, by id (l). A later set of the same move, day or plan isn't covered. An answer saved before this kept no ids, so it only counts for sets logged before it. */
const sSets = (x) => fit().log.filter((l) => l.ss === x.id), rHit = (r, q, l) => Array.isArray(q.l) ? q.l.includes(l.id) : !tOK(l.t) || (tOK(r.at) && l.t <= r.at);
const recHit = (x, l, f) => arr(fit().rec).some((r) => arr(r.for).some((q) => q.s === x.id && f(r, q) && rHit(r, q, l))), planHit = (l, w) => !!(l.pf && H.pfCovers?.(l.pf, l, w));
function nowSets(x) { const L = sSets(x).filter((l) => !recHit(x, l, (r, q) => q.w === "now") && !planHit(l)), z = L[L.length - 1]; return z ? L.filter((l) => (l.pf || "") === (z.pf || "") && (!tOK(l.t) || hrs(l.t) < 3)) : []; } // one bout, from one plan or from none
function recCov(id, w) { const x = sesOf(id); if (x?.k !== "one") return {}; const L = w === "now" ? nowSets(x) : sSets(x), P = [...new Set(L.map((l) => l.pf || ""))]; return L.length ? { l: L.map((l) => l.id), ...(P.length === 1 && P[0] ? { pf: P[0] } : {}) } : {}; }
/* Answers given here about sets logged from a pain plan, so the plan can show them and doesn't ask again. */
function pfRecs(run) { const ids = fit().log.filter((l) => l.pf === run).map((l) => l.id); return arr(fit().rec).flatMap((r) => { if (r.skip || !lab([...SY, ...SYN], r.sy)) return []; const Q = arr(r.for).filter((q) => Array.isArray(q.l) && (q.pf === run || q.l.some((i) => ids.includes(i)))); if (!Q.length) return []; const w = Q[0].w; return [{ a: r.sy, at: tOK(r.at) ? r.at : 0, s: [...new Set(Q.flatMap((q) => q.pf === run ? q.l : q.l.filter((i) => ids.includes(i))))], w: w === "now" ? "now" : "fx" + w, ...(w === "now" ? {} : { usual: 1, wn: (WN[w] || "Later").toLowerCase() }) }]; }); }
function askNow(x, r) { if (!x || !recK(x) || x.del || !r[RK[x.k][0]] || !r.w.includes("now")) return false; if (x.k === "one" && sSets(x).length ? !nowSets(x).length : recAt(x.id, "now")) return false;
  return workout(x) || !arr(fit().rec).some((e) => tOK(e.at) && hrs(e.at) >= 0 && hrs(e.at) < 2 && arr(e.for).some((q) => q.w === "now")); } // several moves in a row get one question, not one each
function recCard(w, id) {
  const r = rcv(), L = rcFor && w !== "now" ? rcFor.map(([s, k]) => [sesOf(s), k]).filter(([x]) => x) : w === "now" ? (askNow(sesOf(id), r) ? [[sesOf(id), "now"]] : []) : recDue(); if (!L.length) return "";
  const now = L[0][1] === "now", ds = [...new Set(L.map(([x]) => { const l = dayLbl(sDay(x)); return /^(Today|Yesterday)$/.test(l) ? l.toLowerCase() : l; }))], seen = now ? "" : seenToday(), wk = L.every(([x]) => workout(x)), nm = [...new Set(L.map(([x]) => { const n = now && x.k === "one" ? nowSets(x).length : 0; return sName(x) + (n && n < sSets(x).length ? `, ${n} ${n === 1 ? "set" : "sets"} not answered yet` : ""); }))];
  const grp = (k, q, O) => `<div class="fld"><span id="rc-l-${k}">${q}</span><div class="chips" role="group" aria-labelledby="rc-l-${k}">${O.map(([v, l]) => `<button data-rca="${k}" data-v="${v}" aria-pressed="${rcA[k] === v}">${l}</button>`).join("")}</div></div>`;
  return `<section class="also fx-sec fx-rec" data-rcfor="${esc(L.map(([x, k]) => x.id + "|" + k).join(","))}"><p class="eyebrow">Recovery${L.length > 1 ? ` · ${L.length} ${wk ? "workouts" : "sessions"}` : ""}</p><h2>${now ? "How do you feel now?" : `After ${!wk ? "what you did" : L.length > 1 ? "your workouts" : "your workout"} (${esc(ds.join(" and "))}), how are you now?`}</h2>${wk ? "" : `<p class="muted sm">${esc(cap(nm.slice(0, 6).join(", ")))}${nm.length > 6 ? `, and ${nm.length - 6} more` : ""}. ${L.length > 1 ? "One answer covers all of them." : ""}</p>`}
    ${seen ? `<p class="muted sm">Already recorded today: ${esc(seen)}. No need to repeat it.</p>` : ""}
    ${grp("sy", now ? "Compared with before you started" : "Compared with your usual", now ? SYN : SY)}${now ? "" : grp("ad", "Since then, could you do the things you needed to do?", AD)}
    <div class="cta-row"><button class="btn primary sm" data-rcsave ${rcA.sy || rcA.ad ? "" : "disabled"}>Save</button><button class="btn ghost sm" data-rcskip>${rcFor && !now ? "Close" : "Skip"}</button>${rcFor && !now ? "" : `<button class="lnk sm" data-set="pref">Stop or change these</button>`}</div></section>`;
}
function saveRec(L, skip) { const wasQ = rcv().q, now = L[0][1] === "now" || !!rcFor, /* only the scheduled card uses up today's question */ e = { id: uid(), d: today(), at: Date.now(), for: L.map(([s, w]) => ({ s, w, ...recCov(s, w) })), ...(skip ? { skip: 1 } : { ...(rcA.sy ? { sy: rcA.sy } : {}), ...(rcA.ad ? { ad: rcA.ad } : {}) }) };
  recL().push(e); if (!now && obj(fit().rcv)) fit().rcv.q = today(); rcA = {}; rcFor = null; save(); render(); toast(skip ? "Skipped. It stays unknown." : "Saved.", () => { const R2 = fit().rec, i = arr(R2).length ? R2.findIndex((x) => x?.id === e.id) : -1; if (i >= 0) R2.splice(i, 1); L.forEach(([s]) => { if (sesOf(s)?.del) libSync(s); }); if (!now && obj(fit().rcv)) { if (wasQ) fit().rcv.q = wasQ; else delete fit().rcv.q; } save(); render(); }); }
function sesBox() { // recent workouts with their answers, and a way to add one later
  const L = arr(fit().ses).filter((x) => rHas(x) && dAgo(sDay(x)) <= 14).reverse(); if (!L.length) return ""; const wk = L.every(workout);
  return `<details class="fx-sec fold fx-sesb"><summary><b>${wk ? "Workouts" : "Sessions"} and recovery</b> <span class="muted sm">last 2 weeks</span></summary><ul>${L.map((x) => `<li><b>${esc(dayLbl(x.d))}, ${esc(sName(x))}</b>: ${esc(sesTxt(x))}.<br><span class="sm">${esc(ansTxt(x))}</span>${x.del ? "" : `<br><button class="lnk sm" data-rcadd="${esc(x.id)}">Add how I am now</button>`}</li>`).join("")}</ul><p class="muted sm">An answer says how you were at that time. It doesn't show what caused it.</p></details>`;
}
const WN = { now: "Right after", d1: "Next day", d2: "About 2 days", later: "Later" };
const dAgoAt = (a, b) => Math.round((new Date(dayOf(b) + "T12:00") - new Date(dayOf(a) + "T12:00")) / 864e5);
const onTime = (x, r, w) => { const t = tOK(r.at) ? sT(x, r.at) : 0; if (!tOK(t)) return false; const n = dAgoAt(t, r.at); return w === "now" ? r.at - t < 3 * 36e5 : w === "d1" ? n === 1 : w === "d2" ? n === 2 : false; }; // an answer given later says when it was really given
function ansTxt(x) { const a = recsFor(x.id).map((r) => { const w = arr(r.for).find((q) => q.s === x.id).w, v = [r.sy ? (lab(w === "now" ? SYN : SY, r.sy) || "").toLowerCase() : "", r.ad ? `needed things: ${(lab(AD, r.ad) || "").toLowerCase()}` : ""].filter(Boolean).join(", "), t = tOK(r.at) ? sT(x, r.at) : 0, n = tOK(t) ? dAgoAt(t, r.at) : 0; return `${!tOK(t) ? "Time not recorded" : onTime(x, r, w) ? WN[w] : n < 1 ? "Later that day" : `${n} day${n === 1 ? "" : "s"} later`}: ${r.skip || !v ? "skipped, unknown" : v}`; });
  const S = x.k === "one" ? sSets(x) : [], P = [...new Set(S.map((l) => l.pf).filter(Boolean))].flatMap((id) => H.pfAns?.(id, S.filter((l) => l.pf === id).map((l) => l.id)) || []), said = P.length || recsFor(x.id).some((r) => !r.skip), un = said ? S.filter((l) => !recHit(x, l, (r) => !r.skip) && !planHit(l)).length : 0;
  return (a.length ? a.join(". ") + "." : P.length ? "" : "No recovery answers. Unknown.") + (P.length ? `${a.length ? " " : ""}On its pain plan: ${P.join(". ")}.` : "") + (un ? ` No answer covers ${un} ${un === 1 ? "set" : "sets"}.` : ""); }
/* For the report. Counts and a timeline, never a cause. */
function recRep(Ds) {
  const set = new Set(Ds), r = rcv(), all = arr(fit().ses).filter((x) => rHas(x, r)), L = all.filter((x) => set.has(x.d)), wk = L.every(workout), noun = wk ? "workout" : "session"; if (!L.length || !(r.first || r.strA || r.libA || arr(fit().rec).length)) return null;
  const obs = (x, w) => [...recsFor(x.id).filter((e) => !e.skip && (e.sy || e.ad) && arr(e.for).some((q) => q.s === x.id && q.w === w)), ...(w === "now" && x.k === "one" ? [...new Set(sSets(x).map((l) => l.pf).filter(Boolean))].flatMap((id) => H.pfNow?.(id, sSets(x).map((l) => l.id)) || []) : [])];
  const row = (w) => { const q = L.filter((x) => !x.del).filter((x) => (r[RK[x.k][2]] && tOK(x.t) && x.t >= r[RK[x.k][2]] && r.w.includes(w)) || recAt(x.id, w) || obs(x, w).length), O = new Map(q.map((x) => [x, obs(x, w)])), A = [...new Map([...O.values()].flat().map((e) => [e.id || `${e.at}${e.sy}`, e])).values()], n = q.filter((x) => O.get(x).length).length, c = (k, v) => q.flatMap((x) => O.get(x)).filter((e) => e[k] === v).length, pend = q.filter((x) => !O.get(x).length && !recAt(x.id, w) && dAgo(sDay(x)) < (w === "d1" ? 2 : w === "d2" ? 4 : 1)).length, un = q.length - n - pend, ad = c("ad", "some") + c("ad", "no"), late = q.filter((x) => O.get(x).some((e) => tOK(e.at) && tOK(sT(x, e.at)) && !onTime(x, e, w))).length, part = w === "now" ? q.filter((x) => O.get(x).length && x.k === "one" && sSets(x).some((l) => !recHit(x, l, (r, z) => z.w === "now" && !r.skip) && !planHit(l, "now"))).length : 0;
    return q.length ? `${WN[w]}: answered for ${n} of ${q.length} ${noun}${q.length === 1 ? "" : "s"}${late ? `, ${late} of them late` : ""}${part ? `, ${part} of them for only some sets` : ""}${n > A.length && w === "now" ? `, from ${A.length} ${A.length === 1 ? "answer" : "answers"}` : ""}${A.length ? ` (${[...SY.map(([k]) => k), "worse"].filter((k) => c("sy", k)).map((k) => `${{ better: "better", same: "about the same", bit: "a bit worse", lot: "much worse", worse: "worse", idk: "not sure" }[k]} ${c("sy", k)}`).join(", ") || "no comparison given"}${ad ? `; could do only some or none of the needed things ${ad}` : ""})` : ""}.${un > 0 ? ` ${un} unknown.` : ""}${pend > 0 ? ` ${pend} not due yet.` : ""}` : ""; };
  const line = (x) => { const end = tOK(x.t) ? x.t + 3 * 864e5 : 0, more = all.filter((y) => y.id !== x.id && !y.del && tOK(y.t) && y.t > x.t && y.t <= end).length, cr = arr(H.S().trk?.log).filter((q) => (q.k === "crash" || q.k === "flare") && q.at > x.t && q.at <= end); return `${dayLbl(x.d)}, ${sName(x)}: ${sesTxt(x)}. ${ansTxt(x)}${more ? ` ${more} other ${noun}${more === 1 ? "" : "s"} in the next 3 days, so these overlap.` : ""}${cr.length ? ` Also logged in those days: ${cr.map((q) => `${q.k === "crash" ? "energy crash" : "pain flare"} ${dayLbl(q.d)}`).join(", ")}. The timing alone doesn't show why.` : ""}`; };
  return { mix: !wk, counts: ["now", "d1", "d2"].map(row).filter(Boolean), rows: L.map(line), note: "Counts of what you answered. Sleep, heat, illness, chores and other activity can all play a part, so this doesn't show a cause or a safe amount." };
}

/* --- Plan checks ---
   Window: the last 14 days. Counts days with at least one explicit change, so several taps in one day are one.
   Reset: only changes after your last answer, and after you turned this on, count. Quiet time after any answer: 14 days.
   Now and then: 28 days after your last answer, or after you turned it on. */
const PF_WIN = 14, PF_QUIET = 14, PF_EVERY = 28;
const pfs = () => { const p = obj(fit().pf) ? fit().pf : {}, m = ["time", "pat", "both"].includes(p.m) ? p.m : "off", n = [3, 5, 8].includes(p.n) ? p.n : 0; return { m: (m === "pat" || m === "both") && !n ? "off" : m, n, from: +p.from || 0, at: +p.at || 0 }; };
const EVW = { pass: "Not today", short: "did less or stopped early", swap: "changed the movements", move: "changed the timing" };
function changes(on, since) {
  const L = arr(fit().ch).filter((e) => e.on === on && EVW[e.k]).map((e) => ({ k: e.k, t: +e.t }));
  if (on === "plan") for (const t of H.S().tasks || []) if (t.fit === "plan") for (const e of arr(t.log)) if (e.a === "skip") L.push({ k: "pass", t: +e.at }); else if (e.a === "snooze" && !t.log.some((q) => q?.a === "rest" && Math.abs(q.at - e.at) < 1000)) L.push({ k: "move", t: +e.at }); // Rest as planned isn't counted
  const lo = isoOff(-(PF_WIN - 1)), seen = new Set(), by = {}; for (const e of L) { if (!(e.t > since)) continue; const d = dayOf(e.t); if (d < lo || d > today() || seen.has(d + e.k)) continue; seen.add(d + e.k); by[e.k] = (by[e.k] || 0) + 1; }
  return { days: new Set([...seen].map((x) => x.slice(0, 10))).size, by };
}
function offer() { // never on the same day as a recovery question
  const p = pfs(); if (p.m === "off" || rcv().q === today() || recDue().length) return null; const P = prog(), pl = !!P && P.n < P_N, on = [...(optOn() ? ["opt"] : []), ...(pl ? ["plan"] : [])]; if (!on.length) return null;
  const base = Math.max(p.from, p.at); if (p.at && dAgo(dayOf(p.at)) < PF_QUIET) return null;
  if (p.m !== "time") for (const k of on) { const c = changes(k, base); if (c.days >= p.n) return { on: k, c }; }
  return p.m !== "pat" && base && dAgo(dayOf(base)) >= PF_EVERY ? { on: on[0] } : null;
}
function offerCard() {
  const o = offer(); if (!o) return ""; const w = o.on === "opt" ? "optional workout" : "starter plan";
  return `<section class="also fx-sec fx-offer"><p class="eyebrow">Plan check</p><h2>${o.c ? `Want to change anything about your ${w}?` : `Does your ${w} still fit?`}</h2>
    <p class="sm">${o.c ? `In the last 2 weeks, on ${o.c.days} days: ${Object.entries(o.c.by).map(([k, n]) => `${EVW[k]} (${n})`).join(", ")}. That can be for any reason, and it's fine to leave it.` : "You asked for a check now and then. Nothing prompted this except the date."}</p>
    <div class="cta-row"><button class="btn ghost sm" data-of="keep">Keep it as it is</button>${o.on === "opt" ? `<button class="btn ghost sm" data-of="time">Change the time, combine or split</button><button class="btn ghost sm" data-of="edit">Shorten or change movements</button>` : `<button class="btn ghost sm" data-of="plan">Repeat, change or stop the plan</button><button class="btn ghost sm" data-of="opt">${optOn() ? "Change" : "Set up"} the optional workout</button>`}<button class="btn ghost sm" data-of="later">Not now</button><button class="lnk sm" data-of="pref">Change when it asks</button></div></section>`;
}

/* --- Where the cards show --- */
const choiceRow = () => `<section class="fx-sec fx-mv"><div class="hb-row"><div><b>Optional workout</b><p class="muted sm">${optOn() ? `On: ${esc(PRE[opt().r][0])}.` : "One you can do later in the day, or not. You pick what's in it."}</p></div><button class="btn ghost" data-set="opt" aria-label="${optOn() ? "Change" : "Set up"} the optional workout">${optOn() ? "Change" : "Set up"}</button></div><div class="hb-row"><div><b>Recovery questions and plan checks</b><p class="muted sm">${[rcv().any ? "Recovery questions on" : "", pfs().m !== "off" ? "plan checks on" : ""].filter(Boolean).join(", ") || "Off"}.</p></div><button class="btn ghost" data-set="pref" aria-label="Open recovery questions and plan checks">Open</button></div></section>`;
function justNow() { const L = arr(fit().ses).filter((x) => rOn(x) && !x.del && !x.auto && hrs(x.t) < 2 && hrs(x.t) >= 0).sort((a, b) => a.t - b.t), x = L[L.length - 1]; return x ? recCard("now", x.id) : ""; }
const homeCards = () => (rcFor ? recCard() : justNow() || recCard() || offerCard()) + optCard(true);
function todayCards() { tidyNow(); return (rcFor ? "" : recCard() || offerCard()) + optCard(false); }
function bCards(m) {
  $$("[data-set]", m).forEach((b) => b.onclick = () => H.openAt({ set: b.dataset.set }));
  $$("[data-opgo]", m).forEach((b) => b.onclick = () => H.openAt({ opt: 1, short: b.dataset.opgo === "1" }));
  $$("[data-oppass]", m).forEach((b) => b.onclick = () => { const was = fit().opt.no, e = event("pass", "opt"); fit().opt.no = today(); save(); fDay = null; render(); toast("OK, not today. It won't ask again until tomorrow.", () => { if (was) fit().opt.no = was; else delete fit().opt.no; fit().ch = chL().filter((x) => x?.id !== e.id); save(); render(); }); });
  $$("[data-optmp]", m).forEach((b) => b.onclick = () => { const o = fit().opt, was = JSON.stringify(o), k = b.dataset.optmp === "keep"; if (k) Object.assign(o, o.tmp.f); delete o.tmp; save(); render(); toast(k ? "Kept. This is your workout from now on." : "Back to your saved workout.", () => { fit().opt = JSON.parse(was); save(); render(); }); });
  $$("[data-nowgo]", m).forEach((b) => b.onclick = () => { const N = liveNow(); if (N) H.openAt(N.k === "opt" ? { opt: 1 } : { day: N.k }); });
  $$("[data-nowend]", m).forEach((b) => b.onclick = () => { const N = liveNow(); if (!N) return; fDay = N; dayFinish(); H.openAt(null); });
  $$("[data-rca]", m).forEach((b) => b.onclick = () => { const k = b.dataset.rca, v = b.dataset.v; rcA[k] = rcA[k] === v ? undefined : v; $$(`[data-rca="${k}"]`, m).forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === rcA[k])); $$("[data-rcsave]", m).forEach((x) => { x.disabled = !(rcA.sy || rcA.ad); }); });
  const links = (b) => b.closest("[data-rcfor]").dataset.rcfor.split(",").map((x) => x.split("|"));
  $$("[data-rcsave]", m).forEach((b) => b.onclick = () => saveRec(links(b)));
  $$("[data-rcskip]", m).forEach((b) => b.onclick = () => { const L = links(b); if (rcFor && L[0][1] !== "now") { rcFor = null; rcA = {}; return render(); } rcA = {}; saveRec(L, true); });
  $$("[data-rcadd]", m).forEach((b) => b.onclick = () => { const id = b.dataset.rcadd; rcFor = [[id, (recDue(true).find(([x]) => x.id === id) || [])[1] || "later"]]; rcA = {}; render(); $(".fx-rec")?.scrollIntoView({ block: "center" }); $("[data-rca]")?.focus({ preventScroll: true }); });
  $$("[data-of]", m).forEach((b) => b.onclick = () => { const k = b.dataset.of; if (k === "pref") return H.openAt({ set: "pref" }); const was = JSON.stringify(fit().pf); fit().pf.at = Date.now(); save(); if (k === "time" || k === "edit") return H.openAt({ set: "opt", of: 1 }); if (k === "opt") return H.openAt({ set: "opt" }); if (k === "plan") { H.openAt({ plan: true, cat: "" }); setTimeout(() => { const d = $(".fx-pmore"); if (d) { d.open = true; d.scrollIntoView({ block: "center" }); d.querySelector("summary")?.focus({ preventScroll: true }); } }, 60); return; }
    render(); toast(k === "keep" ? "Kept as it is. It stays quiet for at least 2 weeks." : "OK. It won't ask for at least 2 weeks.", () => { fit().pf = JSON.parse(was); save(); render(); }); });
}
const QUICK = { car: ["shand", "sankle", "sroll"], waiting: ["shand", "sankle", "stoe", "sroll"], work: ["sroll", "sblade", "neck", "sankle"], school: ["sroll", "sblade", "neck", "sankle"], bed: ["heelslide", "sankle", "shand"] };
// v157: one pick at the top of Exercise, from today's check-in. Same rules as the plan screen's suggestion.
function todayMove() {
  const sr = H.S().lastSitrep, fresh = sr && sr.at && new Date(sr.at).toLocaleDateString("en-CA") === today();
  const wrap = (inner) => inner.replace('<section class="also fx-sug">', `<section class="fx-sec fx-tm"><p class="eyebrow">Today's move · from your check-in</p>`);
  if (!fresh) return `<section class="fx-sec fx-tm"><p class="eyebrow">Today's move</p><h2>Get a move picked for today</h2><p class="muted sm">Check in (four taps) and this picks a move that fits your energy and body today. Or browse all moves below.</p><div class="cta-row"><button class="btn primary" data-fxci>Check in</button></div></section>`;
  const s = suggest(sr); if (s) return wrap(s);
  if (sr.loc === "trapped" || sr.fire === "emergency" || sr.loc === "out") return "";
  const f = fit(), pick = f.fav.filter((id) => exBy(id)).slice(0, 3);
  const ids = pick.length ? pick : sr.fuel >= 3 && sr.body === 1 ? ["sit2stand", "wallpush", "calf"] : ["smarch", "sit2stand", "sroll"];
  return wrap(`<section class="also fx-sug"><h2>${pick.length ? "Your favorites" : "Pick one"}</h2><p>${sr.fuel >= 3 ? "Good energy today. Any of these, then stop while it still feels good:" : "A move or two is plenty:"}</p><div class="chips fx-qk">${ids.map((id) => `<button data-fitex="${id}">${esc(exBy(id).name)}</button>`).join("")}</div></section>`);
}
function suggest(sr) {
  if (!sr || sr.loc === "trapped" || sr.fire === "emergency" || sr.loc === "out") return "";
  const L = fit().log, moved = L.some((l) => l.d === today()), P = prog(), note = (sr.note || "").toLowerCase();
  const asked = /exercis|work ?out|stretch|yoga|kettle|stiff|balance|strength|move more|get moving/.test(note);
  const chips = (ids) => `<div class="chips fx-qk">${ids.map((id) => { const e = exBy(id); return e ? `<button data-fitex="${id}">${esc(e.name)}</button>` : ""; }).join("")}</div>`;
  const box = (h, p, extra = "") => `<section class="also fx-sug"><h2>${h}</h2><p>${p}</p>${extra}</section>`;
  if (sr.loc === "car") return box("Stuck in the car?", "Parked or a passenger only. A few small moves while you sit:", chips(QUICK.car));
  if (QUICK[sr.loc] && sr.loc !== "bed") return box(sr.loc === "waiting" ? "While you wait" : "Desk break", "Small seated moves nobody will notice much:", chips(QUICK[sr.loc]));
  if (sr.body === 3) return box(sr.bodyInf ? "High pain today" : "Bad body day", "Rest counts as the plan today. If you want one gentle thing:", chips(sr.loc === "bed" ? ["sankle", "shand"] : ["sankle", "neck", "shand"]));
  if (moved && !asked) { return box("Moved today", `${esc(todayTxt())}. That counts.`, `<div class="cta-row"><button class="btn ghost" data-fit>Open Exercise</button></div>`); }
  if (sr.loc === "bed") return box("Moves from bed", "Lying down is fine. Pick one:", chips(sr.body < 2 && sr.fuel > 1 ? [...QUICK.bed, "bridge"] : QUICK.bed));
  const short = sr.time != null && +sr.time < 15, /* v338: a skipped time question is unknown, not short */ low = sr.fuel === 1;
  if (P && P.n < P_N && !short) {
    const T = PROG[P.track], gentle = T === PROG.seat || T === PROG.yoga;
    return box(asked ? "You mentioned moving" : "Starter plan", `${esc(T.name)}, week ${pWeek(P.n) + 1}, session ${pDay(P.n) + 1} of 3. About 15 minutes.${low && !gentle ? " Low energy: do one or two moves and call it a session." : ""}`, `<div class="cta-row"><button class="btn primary" data-fitplan>Open today's session</button></div>`);
  }
  if (P && P.n < P_N && short) return box("Short on time", "One move from your plan still counts:", chips(pMoves(P.track, P.n).slice(0, 3).map((x) => x.id)));
  if (low) return box("Low energy", "A seated move or two is plenty:", chips(["smarch", "sroll", "scatcow"]));
  if (asked || !L.length) return box("Want to move a little?", checks().length ? "Nine 4-week starter plans, from seated and gentle to bodyweight, kettlebell, and walk-run. A missed day just waits for you." : "A short fitness check picks a plan and starting week for you. A missed day just waits.", `<div class="cta-row">${checks().length ? "" : `<button class="btn primary" data-fitcheck>Take the fitness check</button>`}<button class="btn ghost" data-fitplan>See the starter plans</button></div>`);
  return "";
}
function prompt() {
  const P = prog(), L = fit().log, n7 = new Set(L.filter((l) => l.d >= isoOff(-6)).map((l) => l.d)).size;
  const c = checks()[checks().length - 1], cl = c ? `\nLast fitness check (${c.d}): ${Object.keys(CLBL).filter((k) => c.a[k] != null).map((k) => `${CLBL[k].toLowerCase()} ${rawLbl(k, c.a).toLowerCase()}`).join(", ")}${c.feel === 1 ? "; wiped out afterward" : ""}.` : "";
  if (!P && !L.length) return cl;
  return `\nExercise: ${P ? (P.n >= P_N ? `finished a 4-week ${PROG[P.track].name.toLowerCase().replace("pt-", "PT-")} starter plan` : `on week ${pWeek(P.n) + 1} of a 4-week ${PROG[P.track].name.toLowerCase().replace("pt-", "PT-")} starter plan`) + "; " : ""}active ${n7} of the last 7 days.` + cl;
}
function back() { const x = document.querySelector(fSet ? "#st-x" : fDay && !fEx ? "#dy-x" : fChk ? "#fc-x" : fEx ? "#fx-list" : "#none"); if (x) { x.click(); return true; } return false; }
return { pfOff: () => { fPf = null; }, pfSets, pfRecs, helped: () => [...hlp()], vFit, bFit, todayCards, bCards, sesOf, recRep, progName, leave, back, open, suggest, prompt, taskDone, counted, unlink, rtView, rtBind, EX, FCAT, verTxt: (l) => vName(exBy(l.ex), l.v) };
};
