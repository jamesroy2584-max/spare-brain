/* Spare Brain field guides, part 2: emergency + safety + life admin. grp: "sos" | "prep" */
window.GUIDES.push(
{
  id: "cpr", grp: "sos", title: "Someone Collapsed: Hands-Only CPR", short: "Not responding, not breathing right", mins: 10, e: 3,
  voice: "Two moves: call, then push. You can't make it worse. Doing nothing is the only wrong answer.",
  callouts: ["Call 911 and put it on speaker. The dispatcher will coach you.", "Heel of one hand on the center of the chest, other hand on top. Push hard, at least 2 inches.", "Send someone for an AED, the heart shock box in many public buildings. Turn it on and do what it says.", "Keep the beat: 100 to 120 pushes a minute, about two per second."],
  steps: ["Tap them and shout. No response, and not breathing or only gasping? Act.", "Call 911 (or point at someone: \"You, call 911\"). Put the phone on speaker.", "Kneel beside them. Heel of your hand on the center of the chest, other hand on top, arms straight.", "Push hard and fast: at least 2 inches deep, 100 to 120 a minute. Let the chest come all the way back up between pushes.", "Don't stop until help takes over, an AED (heart-shock box) is ready, or they start breathing.", "An AED (the box with a heart symbol that shocks the heart) arrives: turn the AED on and follow its spoken instructions."],
  cheese: "Count out loud, fast: one-and-two-and-three. About two pushes per second. Counting keeps your pace steady when your brain won't.",
  avoid: ["Don't wait to be sure. If they're not breathing normally, start.", "Hands-only is for teens and adults who suddenly collapse. For babies, kids, drowning, or overdose, breaths matter too. Not trained to give breaths? Do hands-only anyway and follow the 911 dispatcher."],
  sources: [["American Heart Association: What is CPR", "https://cpr.heart.org/en/resources/what-is-cpr"], ["AHA Hands-Only CPR fact sheet", "https://www.heart.org/-/media/Files/Nation-of-Lifesavers/2025-CPR-Fact-Sheet.pdf"], ["AHA: Hands-Only CPR questions and answers (PDF)", "https://international.heart.org/-/media/International/Files/Courses/Hands-Only-CPR/HandsOnlyCPRFAQ.pdf"]],
  m: { kw: ["collapsed", "collapse", "not breathing", "cpr", "unconscious", "passed out"] }
},
{
  id: "choking", grp: "sos", title: "Someone's Choking", short: "Can't breathe, can't talk", mins: 5, e: 3,
  voice: "If they can cough hard and talk, let them cough. If they can't, you're up. Five and five.",
  callouts: ["Hands at the throat, can't talk or cough? That's real choking.", "5 firm back blows between the shoulder blades with the heel of your hand.", "5 abdominal thrusts: fist just above the belly button, pull in and up.", "Still stuck? Call 911 and keep alternating."],
  steps: ["Ask: \"Are you choking?\" Coughing hard and talking? Encourage coughing. Don't hit them.", "Can't talk, cough, or breathe? Stand to the side and slightly behind. Lean them forward.", "Give 5 back blows between the shoulder blades with the heel of your hand.", "Give 5 abdominal thrusts: stand behind, fist just above the belly button, other hand over it, pull sharply in and up.", "Keep repeating 5 back blows, then 5 abdominal thrusts, until the stuck object comes out. Have someone call 911.", "If they pass out: lower them to the floor, call 911, start CPR."],
  cheese: "Alone and choking? Fist above your own belly button and thrust, or drive your upper belly hard into the back of a sturdy chair.",
  avoid: ["Don't do thrusts on someone who's coughing forcefully. Coughing is working.", "Pregnant or larger person? Use chest thrusts instead of abdominal thrusts.", "Baby under 1? Never abdominal thrusts. Hold them face-down on your forearm, head supported and lower than the body: 5 back blows, then turn them face-up and give 5 chest thrusts with 2 fingers on the center of the chest. Repeat, and have someone call 911."],
  sources: [["Red Cross: Adult & Child Choking", "https://www.redcross.org/take-a-class/resources/learn-first-aid/adult-child-choking"], ["MedlinePlus: Choking, adult or child over 1", "https://medlineplus.gov/ency/article/000049.htm"], ["Red Cross: Infant choking", "https://www.redcross.org/take-a-class/resources/learn-first-aid/infant-choking"]],
  m: { kw: ["choking", "choke", "can't breathe"] }
},
{
  id: "stroke", grp: "sos", title: "Stroke Check: BE FAST", short: "Sudden weakness, slurring, face droop", mins: 2, e: 1,
  voice: "Every minute counts here. Check fast, call faster. You don't need to be sure.",
  callouts: ["Face: ask them to smile. Does one side droop?", "Arms: raise both. Does one drift down?", "Speech: say a simple sentence. Slurred or strange?", "Time: note when it started, and call 911 now."],
  steps: ["B, Balance: sudden trouble walking, dizziness, loss of coordination?", "E, Eyes: sudden blurry, double, or lost vision?", "F, Face: smile. One side droops or goes numb?", "A, Arms: raise both. One weak or drifting?", "S, Speech: slurred, confused, can't find words?", "T, Time: any of these, call 911. Note the time symptoms started and tell the paramedics."],
  cheese: "Say the time out loud and text it to yourself. \"Last seen normal at 2:40.\" That one detail changes what treatment they can get.",
  avoid: ["Don't drive the person yourself. The ambulance starts care on the way and calls ahead.", "Don't give food, drinks, or pills. Swallowing may be affected."],
  sources: [["American Stroke Association: BE FAST warning signs", "https://www.stroke.org/en/about-stroke/stroke-symptoms"], ["Cleveland Clinic: BE FAST", "https://health.clevelandclinic.org/be-fast-stroke"]],
  m: { kw: ["stroke", "slurring", "slurred", "face droop", "drooping face", "face drooping", "cant speak", "cant talk", "cant get words out"] }
},
{
  id: "bleeding", grp: "sos", title: "Stop the Bleed", short: "Bad cut, heavy bleeding", mins: 10, e: 2,
  voice: "Pressure. Hard pressure. Don't peek. That's 90 percent of it.",
  callouts: ["Call 911, or have someone call.", "Press hard on the wound with a cloth and both hands. Don't let up.", "Pack deep wounds with gauze or clean cloth, then press.", "Arm or leg still pouring? Tourniquet 2 to 3 inches above the wound, tight."],
  steps: ["Make sure you're safe. Call 911 (or point at someone to call).", "Find where it's bleeding from. Gloves if you have them.", "Cover with a clean cloth and press hard with both hands, straight down.", "Soaked through? Add more cloth on top. Don't remove the first layer.", "Arm or leg and pressure isn't stopping it: tourniquet 2 to 3 inches above the wound (not on a joint). Tighten until bleeding stops. Note the time.", "Keep pressure until help takes over."],
  cheese: "No gauze? A clean T-shirt, a towel, a sock. Pressure matters more than the material.",
  avoid: ["Don't pull out anything stuck in the wound. Press around it.", "Don't keep lifting the cloth to check. Every peek restarts the bleeding."],
  sources: [["Stop the Bleed Coalition: emergency steps", "https://stopthebleedcoalition.org/emergency/"], ["Mayo Clinic: Severe bleeding first aid", "https://www.mayoclinic.org/first-aid/first-aid-severe-bleeding/basics/art-20056661"]],
  m: { kw: ["bleeding", "cut", "blood", "wound"] }
},
{
  id: "seizure", grp: "sos", title: "Someone's Having a Seizure", short: "Shaking, stiff, or not responding", mins: 5, e: 2,
  voice: "Most seizures stop on their own in a minute or two. Your job is to keep them from getting hurt and to watch the clock. Stay. Safe. Side.",
  callouts: ["Move hard or sharp things away from them, like tables and chairs.", "Put something soft and flat under their head, like a folded jacket.", "Roll them onto their side, with their mouth pointing toward the floor.", "Time it on your phone. Seizure lasts longer than 5 minutes? Call 911."],
  steps: ["Stay with them. Note the time it started. Check their wrist or neck for a medical ID bracelet or necklace.", "If they're standing or sitting, ease them down to the floor. Move furniture and anything hard or sharp out of reach.", "Put something soft and flat under their head, like a folded jacket or towel. Take off their glasses. Loosen anything tight around their neck, like a tie or collar.", "Gently roll them onto their side, so their mouth points toward the floor. This lets spit drain out and keeps their airway open.", "Call 911 if any of these are true: it lasts longer than 5 minutes; a second seizure starts soon after the first; they have trouble breathing or don't wake up afterward; they got hurt; it happened in water; it's their first seizure; they're pregnant; or they have diabetes.", "When the shaking stops, keep them on their side. Talk calmly and tell them what happened. People are often confused, sleepy, or embarrassed for a while afterward.", "Stay with them until they're fully awake and know where they are."],
  cheese: "Say the start time out loud and text it to yourself, like \"Seizure started 3:12.\" Two minutes feels like ten. The phone clock doesn't lie.",
  avoid: ["Don't hold them down or try to stop the movements.", "Don't put anything in their mouth. People can't swallow their tongue.", "Don't give food, water, or pills until they're fully awake.", "Don't do mouth-to-mouth during the seizure. Most people start breathing on their own when it ends. Not breathing after it ends? Call 911 and start CPR."],
  sources: [["CDC: First Aid for Seizures", "https://www.cdc.gov/epilepsy/first-aid-for-seizures/index.html"], ["Epilepsy Foundation: Seizure First Aid", "https://www.epilepsy.com/recognition/first-aid-resources"]],
  m: { kw: ["seizure", "seizing", "convulsion", "convulsing", "epilepsy", "shaking on the floor"] }
},
{
  id: "overdose", grp: "sos", title: "Opioid Overdose: Naloxone", short: "Won't wake up, slow or no breathing", mins: 5, e: 2,
  voice: "Not sure if it's an overdose? Treat it like one. Naloxone can't hurt someone who hasn't taken opioids, so there's no downside to using it.",
  callouts: ["Won't wake up, slow or no breathing, blue or gray lips? Treat it as an overdose.", "Call 911. Put the phone on speaker so your hands are free.", "Naloxone nasal spray: tip all the way into one nostril, press the plunger firmly.", "Still not breathing after 2 to 3 minutes? Give a second spray in the other nostril."],
  steps: ["Signs of an opioid overdose: won't wake up when you shout their name or rub your knuckles hard on the middle of their chest; slow, weak, or no breathing; gurgling or snoring sounds; limp body; very small pupils; blue, gray, or pale lips and fingernails.", "Call 911. Say \"someone is not breathing and won't wake up.\" Put the phone on speaker.", "Give naloxone nasal spray: lay them on their back, hold the spray with your thumb on the plunger, put the tip all the way into one nostril, and press the plunger firmly.", "Not breathing or not waking up after 2 to 3 minutes? Give another spray in the other nostril. Keep giving a new spray every 2 to 3 minutes until they breathe or help arrives.", "Not breathing at all? Start CPR or rescue breaths if you know how. The 911 dispatcher can talk you through it.", "Breathing again but not fully awake? Roll them onto their side with their top knee bent, so they don't choke if they throw up.", "Stay with them. Naloxone wears off in 30 to 90 minutes, and the overdose can come back. They still need the hospital, even if they wake up and feel fine."],
  cheese: "Naloxone nasal spray is sold at pharmacies without a prescription in every US state. You can't spray yourself while you're overdosing, so tell the people around you where yours is kept.",
  avoid: ["Don't leave them alone, even if they wake up.", "Don't put them in a cold shower, slap them, or try to make them throw up. None of that works.", "Don't be scared to call 911. Most states have Good Samaritan laws that protect people who call for help during an overdose."],
  sources: [["CDC: What to Do If You Think Someone Is Overdosing", "https://www.cdc.gov/stop-overdose/response/index.html"], ["CDC: Lifesaving Naloxone", "https://www.cdc.gov/stop-overdose/caring/naloxone.html"], ["SAMHSA Overdose Prevention and Response Toolkit", "https://www.cdc.gov/overdose-prevention/media/pdfs/2024/04/SAMHSA-overdose-prevention-response-toolkit.pdf"]],
  m: { kw: ["overdose", "naloxone", "opioid", "fentanyl", "heroin", "won't wake up", "not breathing"] }
},
{
  id: "lowsugar", grp: "sos", title: "Low Blood Sugar", short: "Shaky, sweaty, confused", mins: 20, e: 1,
  voice: "Low blood sugar can make a smart person act confused or cranky. Fast sugar first, questions later.",
  callouts: ["Shaky, sweaty, dizzy, very hungry, or suddenly confused? It could be low blood sugar.", "Eat or drink 15 grams of fast sugar: half a cup of juice or regular soda, or 3 to 4 glucose tablets.", "Wait 15 minutes, then check again. Still low or still shaky? Have 15 grams more.", "Feeling better? Eat a snack with protein, like crackers and cheese."],
  steps: ["Signs of low blood sugar: shaking, sweating, fast heartbeat, dizziness, strong hunger, confusion, crankiness, or blurry vision. It's most likely in people who take insulin or certain diabetes pills.", "Have a meter? Check. Below 70 means low. Below 55 is severely low. No meter? Treat it anyway.", "Eat or drink 15 grams of fast sugar: half a cup (4 ounces) of juice or regular soda (not diet), 1 tablespoon of sugar, honey, or syrup, 3 to 4 glucose tablets, or 1 tube of glucose gel.", "Wait 15 minutes. Check again. Still below 70 or still shaky? Have another 15 grams. Repeat until you're back in your normal range.", "Once it's back up, eat a snack or meal with protein and carbs, like crackers and cheese or half a sandwich.", "Helping someone else who passed out, is having a seizure, or can't swallow safely? Call 911. Don't put food or drink in their mouth. If they have a glucagon kit and you know how to use it, give it."],
  cheese: "Keep fast sugar in the places you actually end up: by the bed, in the car, in your bag. Glucose tablets don't melt or spoil like candy does.",
  avoid: ["Don't use chocolate, cookies, or fruit to fix a low. Fat and fiber slow the sugar down.", "Don't give food or drink to someone who can't swallow safely or isn't awake.", "Don't drive until your blood sugar is back in your normal range."],
  sources: [["CDC: Treatment of Low Blood Sugar", "https://www.cdc.gov/diabetes/treatment/treatment-low-blood-sugar-hypoglycemia.html"], ["CDC: Low Blood Sugar (Hypoglycemia)", "https://www.cdc.gov/diabetes/about/low-blood-sugar-hypoglycemia.html"]],
  m: { kw: ["low blood sugar", "hypoglycemia", "diabetic", "diabetes", "shaky", "sweaty", "glucose", "insulin"] }
},
{
  id: "asthma", grp: "sos", title: "Asthma Attack", short: "Wheezing, chest tight, can't catch breath", mins: 15, e: 1,
  voice: "Sit up, use the reliever inhaler, and keep watching. If talking gets hard, that's your signal to call 911.",
  callouts: ["Sit up straight, leaning slightly forward. Don't lie down.", "Use the reliever inhaler (often blue). Shake it first.", "Spacer tube? Use it. Breathe out, seal your lips on it, press once, breathe in slowly.", "Can't talk in full sentences, lips turning blue, or not better after the inhaler? Call 911."],
  steps: ["Sit up straight, leaning slightly forward. Loosen tight clothes. Try to breathe slowly.", "Use the quick-relief inhaler, also called the reliever or rescue inhaler. It's often blue. Have an asthma action plan from your doctor? Follow it.", "How to use it: shake the inhaler, take off the cap, and attach the spacer tube if there is one. Breathe all the way out. Seal your lips around the mouthpiece, press the inhaler once, and breathe in slowly and deeply. Hold your breath for 5 to 10 seconds if you can.", "Using a spacer and can't take one deep breath? Take several normal breaths through the spacer instead.", "Call 911 if: they can't talk at all or have to stop every few words; their lips or fingernails turn blue or gray; breathing gets worse; there's no inhaler; or they're not better after using the inhaler.", "Still struggling 10 to 15 minutes after the first dose and help isn't there yet? Use the inhaler again.", "Stay with them and keep them warm, not too hot or too cold, until they breathe normally or help arrives."],
  cheese: "Write down the time of each inhaler dose. The 911 crew will ask, and nobody remembers that kind of thing in the moment.",
  avoid: ["Don't lie down. Sitting up makes it easier to breathe.", "Don't drive yourself to the hospital during a bad attack.", "Don't wait to see if a bad attack passes on its own once talking gets hard."],
  sources: [["Red Cross: Asthma Attack", "https://www.redcross.org/take-a-class/resources/learn-first-aid/asthma-attack"], ["NHS: How to treat an asthma attack", "https://www.nhs.uk/conditions/asthma/asthma-attack/"]],
  m: { kw: ["asthma", "inhaler", "wheezing", "wheeze", "can't breathe", "short of breath", "chest tight"] }
},
{
  id: "burn", grp: "sos", title: "Burn on the Skin", short: "Hot pan, stove, scald, or steam", mins: 20, e: 1,
  voice: "Cool water fixes more than you'd think. Get the burn under cool running water for a long time, longer than feels necessary.",
  callouts: ["Cool running water on the burn for 10 to 20 minutes. Cool, not ice cold.", "Take off rings, watches, and anything tight near the burn before it swells.", "Cover it loosely with a clean, dry cloth or gauze.", "Bigger than your palm, or on the face, hands, feet, groin, or a joint? Get emergency care."],
  steps: ["Get away from the heat. Turn off the stove or burner.", "Hold the burn under cool running water for 10 to 20 minutes. Cool, not ice cold. No running water? Use a cool, wet cloth.", "While it's cooling, take off rings, watches, bracelets, and tight clothing near the burn. Burns swell fast.", "Cover it loosely with a clean, dry cloth, gauze, or plastic wrap laid on top, not wrapped tight.", "Small and red, with maybe a few small blisters? Over-the-counter pain relievers can help. Watch it for signs of infection over the next few days: more redness, swelling, pus, or fever.", "Call 911 or go to the ER if: it's bigger than the palm of the hurt person's hand; it's on the face, hands, feet, groin, or a big joint like a knee or elbow; it goes all the way around an arm or leg; the skin looks white, brown, black, leathery, or charred; or it came from electricity or chemicals."],
  cheese: "Not sure how big is too big? Use the hurt person's own palm, not counting the fingers, as the measuring stick. Burn bigger than that palm? Get it looked at today.",
  avoid: ["Don't use ice, butter, oil, toothpaste, or any home remedy on a burn.", "Don't pop blisters. They protect the skin underneath.", "Don't pull off clothing that's stuck to the burn. Cut around it and leave the stuck part.", "Electrical burn? Don't touch the person until the power is off."],
  sources: [["Mayo Clinic: Burns, first aid", "https://www.mayoclinic.org/first-aid/first-aid-burns/basics/art-20056649"], ["Red Cross: Burns", "https://www.redcross.org/take-a-class/resources/learn-first-aid/burns"]],
  m: { kw: ["burn", "burned", "burnt", "scald", "scalded", "hot pan", "steam burn"] }
},
{
  id: "kitchenfire", grp: "sos", title: "Stovetop Fire", short: "Pan's on fire", mins: 2, e: 2,
  voice: "Lid, not water. Heat off, lid on, hands off. If it's bigger than the pan, it's not your fight.",
  callouts: ["Burner off, if you can reach it safely.", "Slide a metal lid or baking sheet over the pan. Leave it there.", "Small grease fire? Pour on baking soda or salt. Never flour.", "Spreading? Get out, close the door, call 911. Extinguisher only if it's small and you have an exit at your back."],
  steps: ["Turn off the burner.", "Slide a metal lid or cookie sheet over the pan from the side. Leave the lid on until the pan is fully cool. Never pour water on a grease fire.", "Oven fire? Turn the oven off and keep the oven door shut.", "Small and still burning? Dump baking soda or salt on the fire. Never use water or flour.", "Extinguisher, PASS: Pull the pin, Aim low at the base, Squeeze slowly, Sweep side to side.", "Fire past the pan or you're not sure: everyone out, close the door behind you, call 911 from outside."],
  cheese: "Keep a lid next to the stove whenever you fry. Then the whole guide is one move.",
  avoid: ["Never pour water on a grease fire. It explodes outward.", "Don't carry the burning pan outside or to the sink."],
  sources: [["American Red Cross: home fire do's and don'ts", "https://www.redcross.org/about-us/news-and-events/news/2026/test-your-smoke-alarms-as-you-turn-back-your-clocks.html"], ["NFPA: Fire extinguishers (PASS)", "https://www.nfpa.org/education-and-research/home-fire-safety/fire-extinguishers"]],
  m: { kw: ["fire", "grease", "smoke", "burning", "flames"] }
},
{
  id: "gas", grp: "sos", title: "Smell Gas (or the CO Alarm Goes Off)", short: "Rotten-egg smell, CO alarm", mins: 5, e: 1,
  voice: "Don't investigate. Don't flip anything. Walk out, then call.",
  callouts: ["Don't touch light switches, appliances, or anything that sparks.", "Leave on foot now. Leave the door open behind you.", "Call 911 and the gas company once you're well away from the house.", "Don't go back in until they say it's clear."],
  steps: ["Rotten-egg or sulfur smell, or a hissing sound? Leave now, on foot, with people and pets.", "Don't use switches, phones, lighters, or start a car in an attached garage on the way out.", "From a safe distance (or a neighbor's), call 911 and your gas company.", "Warn neighbors.", "CO alarm going off? Same move: get outside to fresh air, call 911. Don't hunt for the source.", "Stay out until firefighters or the gas company say the house is safe."],
  cheese: "Save your gas company's emergency number in your phone now, labeled \"GAS LEAK.\" Future you won't have to search.",
  avoid: ["Don't try to find or fix the leak yourself.", "Don't assume someone else already reported the leak."],
  sources: [["American Gas Association: Smell gas? Act fast", "https://www.aga.org/natural-gas/safety/using-natural-gas-safely/"], ["NC DHHS: What to do if the CO alarm sounds", "https://www.dph.ncdhhs.gov/blog/2026/11/17/stay-safe-carbon-monoxide-simple-steps-save-lives"]],
  m: { kw: ["gas", "smell", "rotten egg", "carbon monoxide", "co alarm"] }
},
{
  id: "tornado", grp: "sos", title: "Tornado Warning", short: "Sirens, warning issued", mins: 5, e: 2,
  voice: "Watch means be ready. Warning means move. Low, inside, away from glass.",
  callouts: ["Warning on the radio or your phone? Move now.", "Lowest floor, smallest interior room, no windows. Basement beats everything.", "Cover your head: helmet, pillows, mattress.", "Shoes on, flashlight and phone with you."],
  steps: ["Tornado Watch means a tornado could form. Charge your phone and decide where you'll take shelter.", "Tornado Warning means a tornado has been seen or is on radar. Go to your shelter spot now.", "Basement or safe room if you have one. Otherwise an interior bathroom, closet, or hallway on the lowest floor.", "Get down low and cover your head and neck.", "Mobile home or car? Get to the nearest sturdy building.", "Caught outside with no shelter: get low in a ditch and cover your head."],
  cheese: "Keep a bike helmet and a pair of shoes in the closet you'd shelter in. Head injuries and broken glass are the big risks.",
  avoid: ["Don't open windows. It doesn't help, and it costs time.", "Don't shelter under a highway overpass."],
  sources: [["National Weather Service: During a tornado", "https://www.weather.gov/safety/tornado-during"], ["NWS: Understand tornado alerts", "https://www.weather.gov/safety/tornado-ww/"]],
  m: { kw: ["tornado", "storm", "sirens", "warning"] }
},
{
  id: "flood", grp: "sos", title: "Flooded Road: Turn Around", short: "Water over the road", mins: 2, e: 1,
  voice: "You can't see the road under that water. Neither can your car. Turn around.",
  callouts: ["You can't tell how deep it is, or whether the road is still there.", "Turn around and find another way.", "Get to higher ground if water's rising.", "6 inches of moving water knocks you down. 12 floats a car. 18 to 24 moves trucks."],
  steps: ["Water over the road? Stop before you reach it.", "Turn around. Never drive around a barricade.", "Rising water where you are? Head for higher ground, away from dips, ditches, and creeks.", "Don't walk through moving water.", "Trapped by moving water? Get to the highest point you can and call 911."],
  cheese: "Know two routes home that don't dip into low-water crossings. In flash-flood country, that is half the battle.",
  avoid: ["Don't trust your truck. Over half of flood deaths happen in vehicles.", "Don't drive at night through areas that flood. You won't see it until you're in it."],
  sources: [["NWS: Turn Around Don't Drown", "https://www.weather.gov/safety/flood-turn-around-dont-drown"], ["NWS: During a flood", "https://weather.gov/safety/flood-during"]],
  m: { loc: ["car", "out"], kw: ["flood", "water on road", "rain"] }
},
{
  id: "heat", grp: "sos", title: "Overheating: Exhaustion vs. Stroke", short: "Too hot, dizzy, sick", mins: 15, e: 1,
  voice: "Sweaty and clammy means cool down now. Hot, confused, or not sweating means 911.",
  callouts: ["Know the line: heavy sweat and clammy is exhaustion. Hot, red skin and confusion is stroke.", "Get to AC or shade. Now, not after this one thing.", "Cool cloths on the neck, armpits, and wrists. Cool shower if you can.", "Sip water if fully alert."],
  steps: ["Heat exhaustion: heavy sweating, cold pale clammy skin, fast weak pulse, nausea, cramps, weakness.", "For exhaustion: move somewhere cool, loosen clothes, cool wet cloths, sip water.", "Get medical help if they vomit, the symptoms get worse, or the symptoms last more than an hour.", "Heat stroke: temperature 103°F or higher, hot red skin (dry or damp), fast strong pulse, confusion, passing out.", "For heat stroke: call 911. Move them somewhere cooler and cool them with wet cloths or a cool bath. No drinks."],
  cheese: "Heat-sensitive (MS, some medications, older adults)? Pre-cool before outdoor work: cold drink, cooling towel, and go early or late.",
  avoid: ["Don't give fluids to someone confused or passing out.", "Don't tough it out to finish the job. Heat stroke can come on in minutes."],
  sources: [["CDC: Heat stroke and heat exhaustion", "https://stacks.cdc.gov/view/cdc/59395"], ["National MS Society: Heat and MS", "https://www.nationalmssociety.org/news-and-magazine/momentum-magazine/living-well/acing-temperature-control"]],
  m: { loc: ["out", "car"], kw: ["hot", "heat", "overheated", "dizzy", "sun"] }
},
{
  id: "fallen", grp: "sos", title: "I've Fallen", short: "On the floor, not sure I can get up", mins: 15, e: 1,
  voice: "Don't rush it. Lie still a minute. We check, then we choose: get up the slow way, or call.",
  callouts: ["Stay put a minute. Breathe. Check for pain, especially hip, head, or wrist.", "Can move? Roll to your side, then onto hands and knees.", "Crawl to a sturdy chair. Hands on the seat, one foot forward, push up, turn, sit.", "Hurt or can't get up? Phone, blanket, cushion. Call for help and stay warm."],
  steps: ["Lie still for a few minutes. Catch your breath.", "Check yourself. Sharp pain, can't move a limb, or hit your head? Don't get up. Call 911.", "If you're OK: roll onto your side, then up onto your hands and knees.", "Crawl to a sturdy chair or the couch. Hands on the seat.", "Bring your stronger leg forward, foot flat. Push up, turn, and sit. Rest before standing.", "Can't get up? Get the phone, pull down a blanket or cushion, shift position every so often, and call for help.", "Tell your doctor about any fall, even if you're fine."],
  cheese: "Keep your phone on your body, not on the counter. A cheap belt clip or a pocket counts as fall gear.",
  avoid: ["Don't jump up fast. Blood pressure drops and you go down twice.", "Don't grab a towel bar or something that tips. Use a solid chair, couch, or bed."],
  sources: [["Hartford HealthCare: How to get up safely after a fall", "https://hartfordhospital.org/health-wellness/health-resources/health-library/detail?id=abl3081"], ["NIH: Falls and fall prevention", "https://health.nih.gov/health-topics-a-z/fall-prevention"]],
  m: { body: [3], kw: ["fell", "fall", "fallen", "floor", "can't get up"] }
},
{
  id: "power", grp: "prep", title: "Power's Out", short: "Outage, storm, grid down", mins: 15, e: 1,
  voice: "Lights out is an inconvenience. Generators indoors and open fridges are the actual threats.",
  callouts: ["Flashlights, not candles.", "Fridge and freezer stay closed. Fridge holds about 4 hours.", "Unplug electronics so the surge doesn't fry them.", "Generator outside only, at least 20 feet from doors and windows."],
  steps: ["Grab flashlights. Check on anyone who uses powered medical gear.", "Keep the fridge and freezer shut. Food stays cold about 4 hours in a closed fridge and about 48 hours in a full, closed freezer.", "Unplug TVs, computers, and appliances. Leave one lamp switched on so you can see when the power comes back.", "Report the outage to your utility.", "Generator: outdoors only, at least 20 feet from openings. Never in a garage.", "Too hot or cold to stay? Find a local cooling or warming center."],
  cheese: "Fill a few zip bags with water and freeze them now. Future ice packs for the fridge, and drinking water later.",
  avoid: ["Don't heat the house with a gas stove or oven. Carbon monoxide.", "Don't eat fridge meat, dairy, or leftovers after 4+ hours without power."],
  sources: [["Ready.gov: Power outages", "https://www.ready.gov/power-outages"], ["FoodSafety.gov: Food safety in an emergency", "https://www.foodsafety.gov/keep-food-safe/food-safety-in-disaster-or-emergency"]],
  m: { loc: ["home"], kw: ["power", "outage", "electricity", "blackout", "lights out"] }
},
{
  id: "leak", grp: "prep", title: "Burst Pipe / Water Everywhere", short: "Leak, spraying pipe, flooding room", mins: 15, e: 2,
  voice: "Water first, electricity second, mop third. The main valve does most of the work. Know where it is.",
  callouts: ["Main shutoff valve. Turn it clockwise to close.", "Water near outlets or the panel? Cut the power to that area. Don't stand in water to do it.", "Open a low faucet to drain the pipes.", "Photos for insurance, then buckets and towels."],
  steps: ["Find and close the main water shutoff (often near the water heater, in the garage, or where the line enters the house).", "If water is near outlets or cords, shut off the breaker for that area, but only if you can reach the panel standing somewhere dry.", "Open a faucet to drain the water still in the pipes.", "Take photos and video before you clean up.", "Call a plumber. Large or dirty water: call a water-damage company.", "Start drying: towels, fans, open windows."],
  cheese: "Tie a bright tag or ribbon on the main shutoff today. In a panic, you'll find it in five seconds.",
  avoid: ["Don't walk into standing water if the power's still on in that room.", "Don't wait. Water spreads into walls fast."],
  sources: [["Allstate: What to do if a pipe bursts", "https://www.allstate.com/resources/home-insurance/burst-pipe-water-damage"], ["Nationwide: When a pipe bursts", "https://www.nationwide.com/lc/resources/home/articles/what-to-do-when-a-pipe-bursts"]],
  m: { loc: ["home"], kw: ["leak", "pipe", "water", "flooding", "burst"] }
},
{
  id: "carbreak", grp: "prep", title: "Car Died on the Road", short: "Breakdown, flat, stalled", mins: 15, e: 1, ongoing: 1, read: 2,
  voice: "Hazards on, then get as far off the road as you can. Where you wait depends on where the car ended up.",
  callouts: ["Hazards on at the first sign of trouble.", "All the way past the white edge line, onto the shoulder, away from curves.", "Car safely off the road: wait inside, belted, doors locked.", "Warning triangle well behind the car, only if it's safe to step out."],
  steps: ["Ease off the gas. Don't slam the brakes.", "Hazards on. Steer to the right shoulder, as far off as you can, away from curves and hills. On an interstate, try for an exit.", "Parking brake on. Wheels turned away from traffic.", "If the car is safely off the road, wait inside, belted, doors locked.", "If the car is stuck in a lane, or there's smoke or fire, get out on the side away from traffic. Stand well away from the car and behind a guardrail if there is one.", "Call roadside assistance or your insurer. Call 911 if you're in a dangerous spot, stuck in traffic, or anyone is hurt.", "Only if it's safe: warning triangle or flares well behind the car. At night, turn on the dome light."],
  cheese: "Put your roadside or insurance number in your phone as a favorite. Most insurance apps can send a tow truck with a tap.",
  avoid: ["Don't stand between your car and traffic, or right behind it.", "Don't try a roadside repair on a highway shoulder.", "Don't walk along or across a busy highway."],
  sources: [["NY DOT: If your car breaks down on the highway", "https://www.dot.ny.gov/programs/driver-safety/repository/summer/html/prepared/breakdown.html"], ["State Farm: If your car breaks down", "https://www.statefarm.com/simple-insights/auto-and-vehicles/what-to-do-if-your-car-breaks-down"]],
  m: { loc: ["car"], kw: ["car", "broke down", "flat", "stalled", "tire"] }
},
{
  id: "scam", grp: "prep", title: "Is This a Scam?", short: "Weird call, text, or email", mins: 5, e: 1,
  voice: "If they're rushing you, that's the tell. Real agencies don't call and threaten.",
  callouts: ["Unexpected call from the \"government,\" your bank, or tech support? Suspect it.", "Gift cards, wire, crypto, or cash? 100% scam.", "Hang up. You're allowed to be rude.", "Call back using the number on your card or statement, never the one they gave you."],
  steps: ["Pressure to act now? Stop. That's the whole scam.", "Asked to pay by gift card, wire, crypto, or cash? It's a scam.", "Threatened with arrest, fines, or losing benefits? Real agencies don't do that by phone.", "Told to keep the call secret or lie to your bank? Scam.", "Hang up. Call the real company using a number you already have.", "Report it at ReportFraud.ftc.gov. Already paid? Call your bank right away."],
  cheese: "Make one rule: \"I never decide money stuff on a call I didn't make.\" Then just say \"I'll call you back\" every time.",
  avoid: ["Don't trust caller ID. It can be faked.", "Don't click links in surprise texts about packages, tolls, or accounts."],
  sources: [["FTC: Phone scams", "https://consumer.ftc.gov/articles/phone-scams"], ["FTC: Sure ways to spot a scammer", "https://consumer.ftc.gov/consumer-alerts/2024/03/sure-ways-spot-scammer"]],
  m: { kw: ["scam", "weird call", "fraud", "phishing", "suspicious"] }
},
{
  id: "lostwallet", grp: "prep", title: "Lost Wallet or Cards", short: "Wallet's gone", mins: 30, e: 2,
  voice: "Lock it down first, search second. Freezing a card is reversible. Fraud isn't.",
  callouts: ["Freeze cards in your bank app. Takes seconds, undo anytime.", "Call your card issuers to cancel and replace. Debit first.", "Place a fraud alert with one credit bureau (Equifax, Experian, or TransUnion). It tells the other two.", "Replace your license, and your insurance and Medicare cards."],
  steps: ["Freeze every card in your banking apps right now.", "Retrace your steps: last store, car, couch. Call the last place you used your wallet or cards.", "Still missing? Call each card issuer to cancel and reissue, debit cards first.", "Place a fraud alert with Experian, Equifax, or TransUnion.", "File a police report if it was stolen.", "Replace your driver's license and health insurance cards. Watch your statements for a few weeks."],
  cheese: "Photograph the front and back of every card today and keep the photos in a locked folder. Every phone number you need is on the back.",
  avoid: ["Don't wait a day \"to see if it turns up.\" Freeze now, unfreeze later.", "Don't post photos of your new cards or license."],
  sources: [["Experian: Lost or stolen wallet", "https://stg1.experian.com/blogs/ask-experian/lost-or-stolen-wallet-heres-what-to-do/"], ["GEICO: If you lose your wallet", "https://www.geico.com/living/6-things-to-do-if-you-lose-your-wallet/"]],
  m: { kw: ["wallet", "lost", "card", "stolen", "purse"] }
},
{
  id: "gokit", grp: "prep", title: "Build a Go-Bag", short: "Emergency kit, one bin", mins: 60, e: 2,
  voice: "Do this on a good day so a bad day is easier. One bin. Done is better than perfect.",
  callouts: ["Water: a gallon per person per day, several days.", "First aid kit, plus a week of your meds and copies of prescriptions.", "Flashlight, battery or hand-crank radio, spare batteries, charger.", "Documents in a waterproof bag, plus some cash."],
  steps: ["Pick one bin or duffel. Label it.", "Water and a few days of no-cook food, plus a manual can opener.", "Flashlight, radio, batteries, phone charger or power bank.", "First aid kit, meds, spare glasses, and a list of your doctors and medications.", "Copies of ID, insurance, and bank info in a waterproof bag. Small bills.", "Whistle, dust masks, wipes, trash bags, a wrench for shutoffs. Change of clothes and sturdy shoes."],
  cheese: "Build it in three trips: water and food this week, gear next week, papers and meds the week after. Each trip is a single task on your list.",
  avoid: ["Don't let the kit expire. Check food, water, and meds every 6 months. Tie it to changing the clocks.", "Don't forget pets and medical devices."],
  sources: [["Ready.gov: Build a kit", "https://www.ready.gov/kit"], ["Ready.gov: Emergency supply list (PDF)", "https://www.ready.gov/sites/default/files/2024-05/ready_supply-kit-checklist.pdf"]],
  m: { kw: ["kit", "prepare", "emergency kit", "hurricane", "prep"] }
}
);
/* tag the originals */
window.GUIDES.forEach((g) => { if (!g.grp) g.grp = g.id === "trapped" ? "sos" : g.id === "maint" ? "prep" : "life"; });
/* the porch dungeon is real, but it goes last in Emergency */
(() => { const i = window.GUIDES.findIndex((g) => g.id === "trapped"); if (i > -1) window.GUIDES.push(window.GUIDES.splice(i, 1)[0]); })();
