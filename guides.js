/* Spare Brain field guides. Researched ahead of time; sources listed on each guide.
   m = match hints used by the briefing: loc (where), head (head state), body, fuel, fire. */
window.GUIDES = [
{
  id: "overwhelmed", title: "Too Much in Your Head: Write It All Down", short: "Write everything down, then pick one thing to do", mins: 15, e: 1,
  voice: "Too many tabs open upstairs. We close them on paper, not in your head.",
  callouts: ["Set a timer for 10 minutes. The limit keeps it from turning into a planning session.", "Dump everything, one line each. Tasks, worries, half-promises. No sorting yet.", "Sort into three piles: Act soon, Schedule for a date, Drop.", "Circle ONE item from the Act pile. That's your next move."],
  steps: ["Start a 10-minute timer.", "Write down everything on your mind that isn't finished, one thing per line. Stuck? Check your email and calendar, and picture each room of your home.", "When the timer ends, label each line: Act, Schedule, or Drop.", "Any Act item that takes under 2 minutes: do that item now.", "Circle one Act item. Add the rest to the List tab."],
  cheese: "Do the dump as a voice memo while pacing, then read it back. Talking is faster than writing and counts.",
  avoid: ["Don't sort while you dump. Sorting kills the flow and you'll stop early.", "Don't try to rank 40 things. Route first (Act/Schedule/Drop), rank only the short Act pile."],
  sources: [["Fokus: The Brain Dump Method", "https://www.getfokus.com/blog/brain-dump-method/"], ["How to Stop Procrastinating: Brain Dump", "https://howtostopprocrastinating.org/techniques/brain-dump/"]],
  m: { head: ["overwhelmed", "scattered"], loc: ["home", "work", "school", "bed"] }
},
{
  id: "cantstart", title: "Shrink the First Step", short: "Can't get started", mins: 5, e: 1,
  voice: "You're not lazy. The first step's just too big. We shrink it until it's almost insulting.",
  callouts: ["Step one is sitting in the chair. That's it.", "Open what the task needs: the lid, the file, or the browser tab.", "Phone face-down in a drawer. Out of reach, out of mind.", "Five-minute timer. You're allowed to quit when it rings."],
  steps: ["Name the task, then name a first step so small it feels silly (\"open the document,\" not \"write the report\").", "Do only that tiny first step.", "Start a 5-minute timer. Keep going until it rings.", "Still stuck? Shrink again: \"sit in the chair,\" \"find the file.\"", "If you can, do the task next to someone else, in person or on a call. Having someone nearby makes starting easier. This is called body doubling."],
  cheese: "Tell yourself you're just \"getting it ready for later.\" Setup tricks your brain into starting.",
  avoid: ["Don't wait to feel motivated. Starting makes the motivation, not the other way round."],
  sources: [["Brain.fm: How to Start a Task When You Have ADHD", "https://www.brain.fm/blog/adhd-task-initiation"], ["The Brain Deck: Start a Task When Overwhelmed", "https://www.thebraindeck.com/blog/how-to-start-a-task-when-overwhelmed"]],
  m: { head: ["cantstart", "fine"], loc: ["home", "work", "school"] }
},
{
  id: "mess", title: "10-Minute Room Reset", short: "Place is a wreck", mins: 10, e: 2,
  voice: "Crime scene's one room, not the whole house. We work one room, ten minutes, then we leave.",
  callouts: ["Drop zone: a basket for everything that lives in another room.", "Trash bag first. Fastest visible win.", "Clear one surface completely. It resets the whole room's look.", "Timer on. When it rings, you're done. Seriously."],
  steps: ["Pick one room. Start a 10-minute timer.", "Trash bag lap: grab everything that's obviously trash.", "Basket lap: anything that belongs elsewhere goes in the basket. Don't put things away yet.", "Clear one surface (coffee table, counter) all the way.", "Timer rings: stop. Put away what's in the basket later or tomorrow."],
  cheese: "Only do the trash lap and one surface. That's 80% of the visual difference for 30% of the work.",
  avoid: ["Don't start deep-cleaning or organizing a drawer. That's a different mission."],
  sources: [["Homes & Gardens: Declutter in 10 Minutes", "https://www.homesandgardens.com/solved/declutter-house-in-10-minutes"], ["Public Storage: Decluttering When Overwhelmed", "https://www.publicstorage.com/blog/organizing/decluttering-when-youre-overwhelmed-low-effort-systems-that-stick.html"]],
  m: { loc: ["home"], kw: ["mess", "messy", "clean", "dishes", "laundry", "clutter"] }
},
{
  id: "bored", title: "Bored: Find Something to Do", short: "Quick ideas for when you're bored", mins: 30, e: 1,
  voice: "Bored means your brain's got fuel and nowhere to put it. We point it somewhere.",
  callouts: ["Play something you already own. One round.", "Read one chapter. Or one page.", "Shoes on, door open. Outside counts even for five minutes.", "Make something: sketch, build, write. Badly is fine."],
  steps: ["Pick one kind of activity: play, learn, move, or make.", "Play: one round or one level, no new downloads.", "Learn: one lecture or video you saved and never watched.", "Move: walk to the mailbox or around the block.", "Make: sketch, cook, or start a tiny build. Quit after 20 minutes if it's not fun."],
  cheese: "Check your list first. Boredom plus a 10-minute chore feels better than either alone.",
  avoid: ["Don't doomscroll. It feels like a break and leaves you more bored."],
  sources: [["Good Housekeeping: What to Do When Bored", "https://www.goodhousekeeping.com/life/a70954141/what-to-do-bored"], ["wikiHow: Productive Things to Do When Bored", "https://www.wikihow.com/Productive-Things-to-Do-when-Bored"]],
  m: { head: ["bored"], loc: ["home", "bed"] }
},
{
  id: "fatigue", title: "Low-Energy Day", short: "What to do when your energy is low", mins: 15, e: 1,
  voice: "Fuel's low. Today we spend energy like it's cash, only on what matters.",
  callouts: ["Sit to do standing jobs. A stool at the counter saves real energy.", "Put the stuff you use within arm's reach.", "Hand it off: delivery, store pickup, or ask someone.", "Rest before you crash, not after. Set a timer."],
  steps: ["Pick the one or two things that actually matter today. Drop, delegate, or move the rest.", "Do the hardest thing when you're strongest (often morning).", "Break big tasks into pieces with rests between.", "Sit when you can. Gather everything before you start so you don't walk back and forth.", "Schedule a rest break before you feel wiped."],
  cheese: "Order groceries and supplies online. A delivery fee is cheaper than a lost afternoon.",
  avoid: ["Don't spend a good-energy hour on low-value chores.", "Don't push through until you crash. That costs tomorrow too."],
  sources: [["National MS Society: Tips to Conserve Energy", "https://www.nationalmssociety.org/news-and-magazine/momentum-magazine/living-well/tips-to-conserve-energy"], ["VA MS Centers: Energy Management and Daily Living", "https://www.va.gov/MS/LEARN_ABOUT_MULTIPLE_SCLEROSIS/Energy_Management_and_Daily_Living_in_Multiple_Sclerosis.asp"]],
  m: { fuel: [1], loc: ["home", "bed", "work"] }
},
{
  id: "pain", title: "Pain or Symptom Flare Day", short: "When pain or other symptoms are worse than usual", mins: 10, e: 1,
  voice: "Bad body day. New plan: lower the bar, keep moving a little, write down what happened.",
  callouts: ["Heat or comfort first: warm bath, heat pad, whatever helps.", "Log it: what happened, what you did, how bad.", "Water and your meds as prescribed.", "Gentle movement, only if your body allows it today."],
  steps: ["Soothe first: heat pad, warm bath, comfortable position.", "Cut back on activity, but don't stop completely.", "Pace: take breaks before the pain forces you to stop.", "Write a quick note in a pain diary: trigger, level, what helped.", "Remind yourself that flares pass. If the pain is new, different, or severe, call your doctor or care team."],
  cheese: "Keep a written flare plan on the fridge so you don't have to think on bad days.",
  avoid: ["Don't change your medication on your own. Ask your care team first.", "Don't make up for lost time on the next good day. That's how the next flare starts."],
  sources: [["NHS inform: Coping with a Flare-Up of Chronic Pain", "https://www.nhsinform.scot/illnesses-and-conditions/brain-nervs-and-spinal-cord/chronic-pain/coping-with-a-flare-up-of-chronic-pain/"], ["VA Whole Health: Pain Flare Management Plan", "https://www.va.gov/WHOLEHEALTHLIBRARY/tools/a-pain-flare-management-plan-suggestions-to-offer-patients.asp"]],
  m: { body: [3], loc: ["home", "bed"] }
},
{
  id: "anxious", title: "Anxious: 5-4-3-2-1 Grounding", short: "Calm down by naming what you see, hear, and feel", mins: 5, e: 1,
  voice: "Your head's running a scenario that hasn't happened. We bring it back to the room.",
  callouts: ["Five things you can see.", "Four things you can feel.", "Three things you can hear.", "Two you can smell, one you can taste."],
  steps: ["Name 5 things you can see.", "Name 4 things you can feel (chair, feet, blanket, air).", "Name 3 things you can hear.", "Name 2 things you can smell.", "Name 1 thing you can taste. Then pick one small task from your list."],
  cheese: "Say the things you notice out loud, even under your breath. Saying them works faster than thinking them.",
  avoid: ["Don't make big decisions while spinning. Ground first, decide after."],
  sources: [["Cleveland Clinic: 5-4-3-2-1 Grounding", "https://health.clevelandclinic.org/54321-grounding-technique"], ["Cleveland Clinic: Grounding Techniques", "https://health.clevelandclinic.org/grounding-techniques"]],
  m: { head: ["anxious"], loc: ["home", "work", "school", "car", "waiting", "out", "bed"] }
},
{
  id: "sleep", title: "Can't Sleep", short: "Steps to settle down and fall asleep", mins: 20, e: 1,
  voice: "Night shift for your brain. We shut down the station one switch at a time.",
  callouts: ["Phone charges outside the bedroom.", "Cool room: about 65–68°F.", "Dark. Blackout curtains or an eye mask.", "Dim lights for the last hour."],
  steps: ["Phone out of the bedroom, or across the room face-down.", "Room cool, dark, and quiet.", "Dim the lights and skip screens for the last hour.", "No caffeine late in the day; no big meals or alcohol near bed.", "Awake 20+ minutes? Get up, do something quiet in dim light, come back when sleepy."],
  cheese: "Set an alarm for when to START winding down, not just for waking up.",
  avoid: ["Don't lie there watching the clock. Cover the clock.", "Don't nap after 3 p.m. if nights are rough."],
  sources: [["CDC NIOSH: Tips to Improve Your Sleep", "https://www.cdc.gov/niosh/bulletin/2020/sleep.html"], ["MedlinePlus: Healthy Sleep", "https://www.medlineplus.gov/healthysleep.html"]],
  m: { head: ["sleep"], loc: ["bed", "home"] }
},
{
  id: "inbox", title: "Too Many Emails", short: "Sort a full inbox quickly", mins: 20, e: 2,
  voice: "Every message gets one decision and one touch. Four doors, no loitering.",
  callouts: ["Delete or archive most of them.", "Any email that takes under 2 minutes to handle: handle that email now.", "Someone else's job? Forward it to them.", "Not urgent? Put it on your list with a date."],
  steps: ["Start a 20-minute timer.", "Newest first. For each email pick: Delete, Do, Delegate (pass to someone else), or Defer (do later).", "Takes under 2 minutes? Handle that email now.", "Defer: add the email's task to the List tab with a due date, then archive the email.", "Stop when the timer rings. Done beats perfect."],
  cheese: "Search by sender for newsletters and archive the whole batch at once.",
  avoid: ["Don't re-read an email and leave it. Touching an email twice is the trap."],
  sources: [["Kanmail: Email Triage Methods Compared", "https://kanmail.io/blog/email-triage-methods-compared/"], ["Seattle Times: Get Your Inbox Under Control", "https://www.seattletimes.com/explore/careers/overwhelmed-by-email-heres-how-to-get-that-inbox-under-control/"]],
  m: { loc: ["work"], kw: ["email", "inbox", "messages"] }
},
{
  id: "call", title: "Phone Call Prep", short: "Dreading a call", mins: 10, e: 2,
  voice: "Two minutes of prep and the call's a script, not an ambush.",
  callouts: ["Three bullets: your goal, the key info, one question.", "Account number, ID, dates. Have them out.", "Stand up or pace while it rings.", "Pen ready. Write down names and what they promised."],
  steps: ["Write 3 short notes: what you want, key info, and the one question you'd forget.", "Write your first sentence word for word.", "Put your cards, account numbers, and important dates in front of you.", "Stand up and dial.", "Write down who you talked to and what happens next."],
  cheese: "Check if the task can be done online or by chat first. Sometimes the call isn't needed.",
  avoid: ["Don't write a full essay script. You'll freeze when they go off-script."],
  sources: [["Anxiety Aid Tools: Phone Anxiety Cheat Sheet", "https://anxietyaidtools.com/cheatsheets/phone-anxiety"], ["Conquer Social Anxiety: Phone Call Anxiety", "https://www.conquersocialanxiety.com/phone-call-anxiety/"]],
  m: { kw: ["call", "phone", "appointment", "schedule"], loc: ["home", "work"] }
},
{
  id: "waiting", title: "Stuck Waiting", short: "Things to do in a car, waiting room, or line", mins: 15, e: 1,
  voice: "You're pinned down with a phone and nowhere to go. Perfect cover for small jobs.",
  callouts: ["Phone-only jobs: replies, a reminder, a list.", "Water. Waiting rooms are dry.", "Earbuds: a lecture or podcast you saved.", "Notebook: brain dump or questions for later."],
  steps: ["Do one phone-sized task from your list (replies, ordering, booking).", "Write the questions you want to ask whoever you're waiting for.", "Or listen to something you saved.", "Or just rest your eyes. That counts too.", "In a car: only do these while parked. While driving, just drive."],
  cheese: "Keep a \"waiting list\" of 2-minute phone tasks so you never have to think of one.",
  avoid: ["Don't do anything on your phone while driving. Not even \"just one\" reply."],
  sources: [["Metro Parent: Ways to Be Productive in a Waiting Room", "https://www.metroparent.com/parenting/advice/ways-to-be-productive-in-a-waiting-room/"], ["The Mostly Simple Life: Use Wait Times Productively", "https://www.themostlysimplelife.com/simple-living/use-wait-times-productively/"]],
  m: { loc: ["car", "waiting", "out"] }
},
{
  id: "money", title: "15-Minute Money Check", short: "Money stress", mins: 15, e: 1,
  voice: "Not knowing is worse than the number. We go look at the number.",
  callouts: ["Check the balance. Just look.", "Gather the bills that are waiting.", "Put due dates on the calendar.", "Move a little to savings if you can."],
  steps: ["Open the bank app. Look at the balance.", "List bills due in the next two weeks with dates.", "Pay anything due soon, or set the bill to pay on the due date.", "Glance at last week's spending. One thing to cut?", "If you can, put aside a small amount."],
  cheese: "Turn on autopay for fixed bills so they stop showing up in your head.",
  avoid: ["Don't skip the bill check because it's stressful. Late fees are worse."],
  sources: [["CFPB: Your Money, Your Goals Toolkit", "https://files.consumerfinance.gov/f/documents/cfpb_ymyg_a-financial-empowerment-toolkit_large-print.pdf"], ["CFPB: Behind on Bills Booklet", "https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_behind-on-bills_booklet_cobrand.pdf"]],
  m: { kw: ["money", "bill", "bills", "bank", "budget", "broke", "pay"], loc: ["home"] }
},
{
  id: "meds", title: "Appointment & Refill Prep", short: "Get ready for a doctor visit or a refill", mins: 15, e: 1,
  voice: "Paperwork is how you get heard in the exam room. Ten minutes now saves a wasted visit.",
  callouts: ["Line up your meds. Check what's running low.", "Write your questions, most important first.", "Insurance card and ID in your bag.", "Bring your symptom notes: dates, levels, changes."],
  steps: ["Check every pill bottle. Less than a week of pills left? Request the refill.", "List what you want to discuss. Put the most important first.", "Note changes since last visit: sleep, energy, appetite, new symptoms.", "Pack insurance card, ID, and med list.", "Bring the important question up first, not at the end."],
  cheese: "Keep a running note on your phone called \"Ask the doctor.\" Add to it whenever something comes up.",
  avoid: ["Don't save the big question for the last minute of the visit."],
  sources: [["NIA: How to Prepare for a Doctor's Appointment", "https://www.nia.nih.gov/health/medical-care-and-appointments/how-prepare-doctors-appointment"], ["NIA: What Do I Need to Tell the Doctor?", "https://www.nia.nih.gov/health/medical-care-and-appointments/what-do-i-need-tell-doctor"]],
  m: { kw: ["doctor", "appointment", "meds", "pill", "refill", "prescription"], loc: ["home", "waiting"] }
},
{
  id: "lonely", title: "Lonely: Reach Out to Someone", short: "Small, easy ways to connect with people", mins: 10, e: 1,
  voice: "Reaching out first feels awkward. Keep it small and do it anyway.",
  callouts: ["Text one person. A meme counts.", "Invite someone over or out. Coffee is enough.", "Write a short note to someone.", "Look for a group or volunteer spot nearby."],
  steps: ["Text one person you like. Low effort is fine.", "Call someone instead of scrolling.", "Make one small plan: pick a day to meet, and work out the rest later.", "Look up one local group, class, or volunteer spot.", "Lonely for weeks? Talk to a professional."],
  cheese: "Reply to an old thread instead of starting a new one. Way less awkward.",
  avoid: ["Don't mistake scrolling for connecting. Comment or message instead."],
  sources: [["CDC: Loneliness (How Right Now)", "https://www.cdc.gov/howrightnow/emotion/loneliness/index.html"], ["NIA: Tips for Staying Connected", "https://www.nia.nih.gov/health/loneliness-and-social-isolation/loneliness-and-social-isolation-tips-staying-connected"]],
  m: { head: ["lonely"], loc: ["home", "bed"] }
},
{
  id: "hungry", title: "Hungry, No Plan: No-Cook Plate", short: "A quick meal with no cooking", mins: 10, e: 1,
  voice: "You can't think on an empty tank. Assemble, don't cook.",
  callouts: ["Protein: canned tuna, beans, eggs, cheese.", "Carbs: bread, tortillas, crackers.", "Something fresh: fruit, carrots, cucumber.", "Plate it. Sit down. Eat."],
  steps: ["Pick one protein you already have.", "Pick one carb.", "Add one fresh thing.", "Wrap the food in bread or a tortilla, or put everything on a plate.", "Then make a 3-item grocery list for next time."],
  cheese: "A \"snack plate\" of whatever is in the fridge is a meal. Nobody's grading this.",
  avoid: ["Don't start a big recipe when you're already starving."],
  sources: [["The Kitchn: Essential Ingredients for No-Cook Meals", "https://www.thekitchn.com/31-essential-ingredients-for-no-cook-meals-233948"], ["Allrecipes: No-Cook Pantry Essentials", "https://www.allrecipes.com/article/no-cook-pantry-essentials/"]],
  m: { head: ["hungry"], loc: ["home", "work"] }
},
{
  id: "weekly", title: "Weekly Reset", short: "Get ahead of the week", mins: 30, e: 2,
  voice: "Thirty minutes once a week, and the other six days stop ambushing you.",
  callouts: ["Gather loose papers, receipts, notes.", "Look back at last week, then ahead at next week.", "Mark off what's done; add what's new.", "Pick your top 3 for the week."],
  steps: ["Collect loose papers, notes, and receipts into one pile. Go through the pile: toss, file, or add a task.", "Empty your head: add anything new to your list.", "Review last week's calendar for loose ends.", "Review next week's calendar. Add prep tasks.", "Pick three things that matter most this week."],
  cheese: "Do the weekly reset at the same time every week, with coffee. Habit beats willpower.",
  avoid: ["Don't skip the weekly reset on busy weeks. Those are the weeks you need it most."],
  sources: [["GTD: Key Steps for a Weekly Review", "https://gettingthingsdone.com/wp-content/uploads/2014/10/2016-GTD-Weekly-Review-.pdf"], ["Timely: Weekly Review", "https://www.timely.com/blog/weekly-review/"]],
  m: { head: ["fine", "scattered"], loc: ["home", "work"] }
},
{
  id: "maint", title: "Home Safety Quick Checks", short: "Smoke alarms, furnace filter, dryer lint, extinguisher", mins: 20, e: 1,
  voice: "Four small checks that prevent big problems.",
  callouts: ["Smoke alarms: press test monthly. Replace at 10 years.", "Furnace filter: check it; swap if gray.", "Dryer lint screen: clean every load.", "Fire extinguisher: know where it is; gauge in the green."],
  steps: ["Press the test button on each smoke alarm.", "Check the date printed on the back of each smoke alarm. If an alarm is more than 10 years old, replace that alarm.", "Check the furnace filter. Gray and dusty? Put in a new filter.", "Clean the dryer lint screen.", "Check that the needle on the fire extinguisher's gauge is in the green. Make sure everyone in the home knows where the extinguisher is kept."],
  cheese: "Do all of these checks on the first of the month, and add them as a repeating task on the List tab.",
  avoid: ["Don't pull the smoke alarm battery to stop chirping. Replace it."],
  sources: [["USFA (FEMA): Fire Safety Checklist", "https://www.usfa.fema.gov/downloads/fief/up_in_smoke_home_checklist.pdf"], ["NFPA: Steps to Safety Checklist", "https://www.nfpa.org/-/media/Project/Storefront/Catalog/Files/Home-Fire-Safety/Steps-to-Safety/S2S_Checklist20FallsDE.pdf?rev=307e262923064732b7f684f7122c22b4&hash=91C4242793DB74B1701A67D536DAFE06"]],
  m: { head: ["fine", "bored"], loc: ["home"] }
},
{
  id: "deadline", title: "Deadline Today", short: "A task is due today and you're behind", mins: 60, e: 2,
  voice: "Clock's running. We stop reading the case file and start making the arrest.",
  callouts: ["Check the clock. How many real hours left?", "Break the job into 3 pieces.", "Give each piece a set amount of time.", "Turn it in. Good enough and on time beats perfect and late."],
  steps: ["Write down exactly what \"done\" means. Smallest version that counts.", "Break the task into 3 pieces and guess how long each piece takes.", "Set a timer and work on piece 1. Phone away.", "Short break, then piece 2, then 3.", "Turn the task in. Polish only if time's left."],
  cheese: "If the work can't be done in time, tell the person now and offer a partial plus a time. Early beats a surprise.",
  avoid: ["Don't start with the easy, low-value parts to feel busy.", "Don't polish piece 1 while pieces 2 and 3 don't exist."],
  sources: [["Rumie: Use Timeboxing to Meet Your Deadlines", "https://learn.rumie.org/jR/bytes/use-timeboxing-to-meet-your-deadlines-in-4-steps/"], ["Asana: What Is Timeboxing", "https://asana.com/resources/what-is-timeboxing"]],
  m: { fire: ["today"], loc: ["work", "school", "home"] }
},
{
  id: "study", title: "Study Session", short: "Learn something for a class, test, or job", mins: 30, e: 2,
  voice: "Re-reading feels like work and isn't. Testing yourself is.",
  callouts: ["Close the book.", "With the book closed, write down everything you remember.", "Flashcards: one pile for got it, one for missed it.", "Review again: today, tomorrow, in 3 days, in a week."],
  steps: ["Read a section once.", "Close the book. Write down everything you remember.", "Check what you missed. Make flashcards for what you missed.", "Test yourself again tomorrow, then in 3 days, then in a week.", "Spend more time on the flashcards you got wrong."],
  cheese: "Explain the material out loud like you're teaching someone. If you can't, that's the part to study.",
  avoid: ["Don't highlight the whole chapter and call it studying."],
  sources: [["Birmingham City University: Active Recall", "https://www.bcu.ac.uk/exams-and-revision/best-ways-to-revise/active-recall"], ["Birmingham City University: Spaced Repetition", "https://www.bcu.ac.uk/exams-and-revision/best-ways-to-revise/spaced-repetition"]],
  m: { loc: ["school"], kw: ["study", "exam", "test", "class", "homework"] }
},
{
  id: "trapped", title: "Trapped Under a Porch or in a Small Space", short: "Stuck somewhere and can't get out", mins: 5, e: 1, ongoing: 1, read: 2,
  voice: "If you're stuck somewhere for real, help comes first. Call or text 911, then save your strength while they find you.",
  callouts: ["Phone: call 911. Can't talk safely? Text 911 where it's available.", "Light or a gap: a way out, or a place where you can be heard.", "A pipe or wall: tap on it in groups of three so rescuers can hear you.", "Flashlight: light helps rescuers find you. Turn it off between signals to save battery."],
  steps: [
    "Call 911 now. If talking isn't safe, text 911 where it's available. Say where you are and that you're trapped.",
    "Tell them anything that helps find you: the address, what's above you, sounds you hear, and anyone who knows where you went.",
    "If you're hurt or can't move, stay still and wait. Don't force your way past heavy, sharp, or loose things.",
    "Make yourself findable. Tap on a pipe or wall in threes, or use a whistle. Shout only as a last resort.",
    "Cover your nose and mouth with cloth if there's dust. Turn your phone screen down and close other apps to save battery."
  ],
  avoid: ["Don't dig or pull at anything holding up the space above you.", "Don't spend your battery on calls to friends before 911."],
  more: [
    { h: "Someone is keeping you there", p: ["If a person is holding you somewhere against your will, call or text 911 first. If you can't speak, stay on the line or text where it's available.", "When you're out and safe, the National Human Trafficking Hotline takes calls at 1-888-373-7888 and texts at 233733, any time."] },
    { h: "Stuck in a crawl space, basement, or under a porch", p: ["Move toward light or fresh air only if the way is clear and nothing shifts when you touch it.", "Watch for animals, broken glass, wires, and pipes. If you smell gas, don't use a lighter or switch on anything."] },
    { h: "Feeling trapped, not physically stuck", p: ["Feeling trapped in a situation, a job, a relationship, or a bad day is real, and it needs different help. Try \"Too Much in Your Head\" or \"When You Can't Make Yourself Do It\". If someone you know is controlling or hurting you, see \"When the Danger Is Someone You Know\".", "If you're thinking about hurting yourself, call or text 988 any time."] }
  ],
  rel: [["overwhelmed", "Too Much in Your Head: Write It All Down"], ["carestuck", "When You Can't Make Yourself Do It"], ["safedv", "When the Danger Is Someone You Know"]],
  sources: [["Ready.gov: Earthquakes (if you are trapped)", "https://www.ready.gov/earthquakes"], ["FCC: Text to 911", "https://www.fcc.gov/consumers/guides/what-you-need-know-about-text-911"], ["Loudoun County Sheriff: How to Text 911", "https://sheriff.loudoun.gov/3740/How-to-Text-to-911"], ["National Human Trafficking Hotline", "https://humantraffickinghotline.org/"], ["988 Suicide & Crisis Lifeline", "https://988lifeline.org/"]],
  m: { loc: ["trapped"] }
}
];
