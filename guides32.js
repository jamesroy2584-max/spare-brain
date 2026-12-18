/* Spare Brain field guides, part 32 (v328): relationships, voice and driving.
   8 relationship guides, 2 voice guides, 2 driving guides. SB's own wording. Sources are background only;
   the scripts and the readiness idea are SB adaptations, not taken from any source and not therapy.
   No pictures yet (noimg), so these guides show a text box instead of a numbered picture. No personal details. */
(() => {
const S_A = ["National Autistic Society: Repeated movements and behaviour (stimming)", "https://www.autism.org.uk/advice-and-guidance/about-autism/repeated-movements-and-behaviour-stimming"];
const S_B = ["MS Toolkit: Communication", "https://mymstoolkit.com/steps/communication/"];
const S_C = ["Zen Psychological Center: Autistic meltdowns and shutdowns in adults", "https://zenpsychologicalcenter.com/autistic-meltdowns-shutdowns-in-adults/"];
const S_D = ["Reframing Autism: All about autistic meltdowns, a guide for allies", "https://reframingautism.org.au/all-about-autistic-meltdowns-a-guide-for-allies/"];
const S_E = ["Stephen Karpman: Fairy Tales and Script Drama Analysis (the Drama Triangle), PDF", "https://karpmandramatriangle.com/pdf/DramaTriangle.pdf"];
const S_F = ["Transactional Analysis Journal (Taylor & Francis) article on transactional analysis", "https://www.tandfonline.com/doi/full/10.1080/03621537.2021.1904364"];
const S_G = ["Zen Psychological Center: OCD treatment (ERP, I-CBT)", "https://zenpsychologicalcenter.com/ocd-treatment-in-maryland-erp-i-cbt-ocd-therapy/"];
const S_H = ["International OCD Foundation: Family guidelines (expert opinion)", "https://iocdf.org/expert-opinions/expert-opinion-family-guidelines/"];
const S_I = ["NIDCD (U.S. National Institutes of Health): Taking care of your voice", "https://www.nidcd.nih.gov/health/taking-care-your-voice"];
const S_J = ["Ontario MTO Driver's Handbook: Changing directions (turns)", "https://www.ontario.ca/document/official-mto-drivers-handbook/changing-directions"];
const S_K = ["TxDOT Roadway Design Manual: Intersection sight distance", "https://www.txdot.gov/manuals/des/rdw/chapter-13--intersections/13-5-intersection-sight-distance.html"];
const S_L = ["TxDOT: Tips for highway driving", "https://www.txdot.gov/safety/driving-laws/tips-highway-driving.html"];
const S_M = ["TxDOT: Severe weather driving", "https://www.txdot.gov/safety/severe-weather.html"];
const CHECK = "Sources read Dec 18, 2026. They give background. The scripts and steps here are Spare Brain's own suggestions.";
const SAFE = "If there are threats, pressure you can't refuse, or violence, this guide isn't the right tool. Focus on getting safe. In danger, call 911. In the U.S., the National Domestic Violence Hotline is 1-800-799-7233, or text START to 88788.";
const OPT = "Everything here is an option, not a rule. Use what fits. Skip what doesn't.";
const G = (o) => window.GUIDES.push({ noimg: 1, checked: "Dec 18, 2026", checkNote: CHECK, ...o });

G({ id: "relgaze", grp: "rel", title: "Looking Away, Still Listening", short: "Attention doesn't always look like eye contact", mins: 5, e: 1,
  voice: "Attention doesn't always look like eye contact.",
  callouts: ["Ask what helps this person listen.", "Eyes elsewhere can still mean listening.", "Check whether anything needs to be seen."],
  steps: ["People take in speech and things to look at in different ways. Some listen best while looking away or moving.", "Ask what helps, instead of deciding from where someone's eyes are.", "Try: \"Is listening enough here, or is there a part we need to see?\"", OPT],
  more: [{ h: "Why gaze isn't proof", p: ["Looking away, fidgeting or repeated movements can help some people focus or stay calm.", "Making someone hold eye contact can make it harder for them to follow what you say.", "If something needs to be seen, like a form or a picture, say so and show it."] }],
  avoid: ["Don't decide someone isn't listening because they look away.", "Don't demand eye contact as proof of respect."],
  shortcut: "Ask: \"Is listening enough here, or is there a part we need to see?\"",
  sources: [S_A], rel: [["relpace", "I Need More Processing Time"]], m: { head: ["frustrated"], kw: ["eye contact", "listening", "not looking", "stimming", "attention", "partner", "relationship"] } });

G({ id: "relpace", grp: "rel", title: "I Need More Processing Time", short: "Ask for a pace or format that works", mins: 5, e: 1,
  voice: "Ask for a workable pace or format.",
  callouts: ["One point at a time.", "Let me finish before you answer.", "Writing or later can work too."],
  steps: ["MS can affect thinking and communication. A slow answer doesn't show someone doesn't care.", "Try: \"One point at a time, please. Let me finish before responding.\"", "Ask whether writing it down, or talking later, would work better.", "Make room for the other person's needs too.", OPT],
  more: [{ h: "Pace and format", p: ["Some conversations go better in writing, with time to think before answering.", "A short pause to find words is part of the conversation, not the end of it.", "Agree on a signal for \"I'm still thinking\" if that helps."] }],
  avoid: ["Don't treat a delayed answer as disinterest.", "Don't stack several questions at once."],
  shortcut: "\"One point at a time, please. Let me finish before responding.\" Writing or later is fine too.",
  sources: [S_B], rel: [["relpause", "Pause Without Losing the Topic"], ["mscog", "Brain Fog With MS"]], m: { head: ["foggy", "overwhelmed"], kw: ["processing", "slow", "pace", "ms", "brain fog", "conversation", "partner", "relationship", "communication"] } });

G({ id: "relinput", grp: "rel", title: "Too Much Input; Not Ready to Talk", short: "Lower demands now. Talk about meaning later", mins: 5, e: 1,
  voice: "Lower demands. Talk about what it meant later, when possible.",
  callouts: ["Quiet, space, company, or something else?", "Respect the answer.", "Agree on support at a calm time."],
  steps: ["Meltdowns and shutdowns can involve overwhelm and a need to recover.", "Don't diagnose from how someone looks, and don't require speech to prove they understand.", "Ask: \"Quiet, space, company, or something else?\" Respect the answer.", "No forced touch, eye contact or immediate explanation.", "Agree on what helps outside hard moments, when everyone has more capacity.", SAFE],
  more: [{ h: "Before the next hard moment", p: ["Talk at a calm time about what helps and what doesn't.", "A written or picture card can stand in for words when speech is hard.", "Coming back to the topic later is part of the plan, not avoiding it."] }],
  avoid: ["Don't push for an explanation in the middle of overwhelm.", "Don't touch or crowd someone who hasn't said yes."],
  shortcut: "Ask: \"Quiet, space, company, or something else?\" Then do what they choose.",
  sources: [S_C, S_D], rel: [["ndshut", "Meltdown or Shutdown: What Helps"], ["relpause", "Pause Without Losing the Topic"]], m: { head: ["overwhelmed"], kw: ["meltdown", "shutdown", "overwhelm", "too much", "sensory", "not ready to talk", "partner", "relationship"] } });

G({ id: "relpause", grp: "rel", title: "Pause Without Losing the Topic", short: "A pause can keep a conversation, not cancel it", mins: 5, e: 1,
  voice: "A pause can keep a conversation, not cancel it.",
  callouts: ["Write down the topic.", "Agree how to come back to it.", "Split urgent from big."],
  steps: ["Readiness here means enough capacity with support. It doesn't mean perfect calm or no pain.", "Write down the topic so it isn't lost.", "Agree how you'll come back to it when that's realistic. No countdown for recovery.", "Separate urgent practical decisions from the bigger issue.", "Chronic symptoms need accommodations, not waiting for a perfect day.", OPT],
  more: [{ h: "Keeping the thread", p: ["A note in the journal can hold the topic until you're both ready.", "Urgent things, like a bill due today, can be handled on their own first.", "\"Ready\" is a check of capacity right now. It can change, and that's fine."] }],
  avoid: ["Don't use a pause to close a topic for good.", "Don't set a timer on someone's recovery."],
  shortcut: "Write the topic down. Agree how to come back to it. Handle anything urgent on its own.",
  sources: [S_B, S_C], rel: [["relinput", "Too Much Input; Not Ready to Talk"]], m: { head: ["overwhelmed", "frustrated"], kw: ["pause", "break", "time out", "come back", "argument", "topic", "partner", "relationship"] } });

G({ id: "relfeel", grp: "rel", title: "Feelings, Uncertainty and Repair", short: "Record the feeling without proving its cause", mins: 10, e: 2,
  voice: "Record the feeling without proving its cause.",
  callouts: ["What happened.", "How I understood it.", "What I learned later."],
  steps: ["Anger, sadness, fear, joy, numbness and mixed feelings all belong here.", "Separate what happened, how you understood it, and what you understood later.", "Try: \"I felt __ when __. I understood it as __. What was happening for you?\"", "Acknowledge the impact. Choose a realistic next step together.", "Add follow-ups for later developments. Agreement or a resolution isn't required.", "This is an SB reflection prompt, not a diagnosis.", SAFE],
  more: [{ h: "Using the journal for this", p: ["An entry can be just a few words, or just a feeling.", "Follow-ups keep the first entry as it was and add what happened next.", "Not knowing why you felt something is allowed. \"Unsure\" is a real answer."] }],
  avoid: ["Don't treat your first reading of a moment as the final truth.", "Don't require the other person to agree before you can move on."],
  shortcut: "\"I felt __ when __. I understood it as __. What was happening for you?\"",
  sources: [], rel: [["apology", "Apologize Well"]], m: { head: ["frustrated", "sad"], kw: ["feelings", "repair", "argument", "fight", "upset", "hurt", "apology", "journal", "partner", "relationship"] } });

G({ id: "relpain", grp: "rel", title: "Pain, Fatigue and Difficult Conversations", short: "Note symptoms without making them the whole explanation", mins: 5, e: 1,
  voice: "Record symptoms that matter, without making them the explanation.",
  callouts: ["What part can we do now?", "What needs to wait?", "Both people's needs count."],
  steps: ["Ask which timing, pace or format is workable today.", "Keep both people's needs visible.", "Not every disagreement is a symptom.", "Try: \"What part can we do now? What needs to wait?\"", "Log delayed effects if that's useful. Chores done don't measure capacity.", OPT],
  more: [{ h: "Symptoms and talks", p: ["Pain and fatigue can change what's possible in a conversation, sometimes hours later.", "Naming a symptom is information, not an excuse or a verdict.", "The journal can note pain or fatigue as a circumstance without saying it caused anything."] }],
  avoid: ["Don't explain every disagreement away as a symptom.", "Don't judge capacity by how many chores got done."],
  shortcut: "\"What part can we do now? What needs to wait?\"",
  sources: [S_B], rel: [["relpause", "Pause Without Losing the Topic"]], m: { head: ["hurting", "tired"], kw: ["pain", "fatigue", "tired", "chronic", "conversation", "argument", "partner", "relationship"] } });

G({ id: "relroles", grp: "rel", title: "Dignity and Interaction Patterns", short: "Both people matter, including when upset or needing support", mins: 10, e: 2,
  voice: "Both people matter, including when upset or needing support.",
  callouts: ["An optional lens, not a diagnosis.", "Look at your own part first.", "Real harm is never \"playing victim\"."],
  steps: ["Eric Berne developed transactional analysis. Thomas Harris wrote \"I'm OK, You're OK\".", "Stephen Karpman's Drama Triangle describes people shifting between Persecutor, Rescuer and Victim roles. It's an optional lens, not a diagnosis.", "Reflect on your own blaming, taking over, or feeling stuck.", "Never call real harm \"playing victim\" or call disability care \"rescuing\".", "SB's readiness check is separate from the \"OK\" life positions in transactional analysis.", SAFE],
  more: [{ h: "Using a lens carefully", p: ["A pattern idea can help you notice your own habits. It can't tell you what someone else meant.", "Needing support isn't a role you're playing. Giving care isn't taking over.", "If a pattern feels stuck, a counselor can help you both look at it."] }],
  avoid: ["Don't use role labels to win an argument.", "Don't label someone's real hurt or needs as a game."],
  shortcut: "Use it on yourself first: where am I blaming, taking over, or feeling stuck?",
  sources: [S_E, S_F], rel: [["relfeel", "Feelings, Uncertainty and Repair"]], m: { head: ["frustrated"], kw: ["drama triangle", "karpman", "transactional analysis", "victim", "rescuer", "persecutor", "pattern", "dignity", "partner", "relationship"] } });

G({ id: "relocd", grp: "rel", title: "OCD Questions and Repeated Reviewing", short: "The log doesn't have to give certainty", mins: 5, e: 1,
  voice: "The log doesn't have to deliver certainty about every interaction.",
  callouts: ["Possible OCD needs a professional.", "Clarifying isn't always a compulsion.", "Hard to stop reviewing? Tell your clinician."],
  steps: ["Possible OCD deserves a professional assessment.", "Repeated checking or asking for reassurance may be part of it.", "Ordinary clarification, memory support and autistic accommodations are not automatically compulsions.", "Don't withdraw support, and don't try exposure exercises from this guide.", "If reviewing entries feels hard to stop, talk about it with your clinician."],
  more: [{ h: "About this journal", p: ["Going back to entries is fine. The journal isn't built to answer every doubt.", "You can archive entries you don't want to see for a while. They come back whenever you want."] }],
  avoid: ["Don't decide on your own that someone's questions are compulsions.", "Don't start exposure exercises without a clinician."],
  shortcut: "If reviewing feels hard to stop, talk with your clinician about it.",
  sources: [S_G, S_H], rel: [], m: { head: ["anxious"], kw: ["ocd", "reassurance", "checking", "reviewing", "doubt", "certainty", "compulsion", "relationship"] } });

G({ id: "voiceheard", grp: "social", title: "Be Heard Without Shouting", short: "Clear speech and easy breath, not throat force", mins: 5, e: 1,
  voice: "Clear speech and comfortable breath, not throat force.",
  callouts: ["Easy breath, short phrase.", "Pause to breathe again.", "Ask if it's clear.", "Cut noise or use a mic."],
  steps: ["In a quiet space, take an easy breath and say one short phrase comfortably.", "Pause to take another breath when you need it.", "Ask a listener whether it's clear.", "In a room with no microphone, check people can hear you before starting. Cut noise, move closer, or arrange a microphone if needed.", "Don't push a hoarse or tired voice, and don't shout over noise. A microphone is a tool, not a failure."],
  more: [{ h: "No quotas", p: ["No set number of breaths, no holding your breath, and no pushing through symptoms.", "Voice changes that last, or speaking that takes a lot of effort, are worth checking with a doctor or a speech-language pathologist (SLP)."] }],
  avoid: ["Don't shout over background noise.", "Don't push through hoarseness or voice pain."],
  shortcut: "Easy breath, short phrase, pause. Ask if it's clear. Lower the noise or use a mic.",
  sources: [S_I], rel: [["speakease", "Speak Clearly, Even When Nervous"], ["singease", "Sing with More Ease"], ["voiceradio", "Radio Interviews and Strong Presentation"]], m: { head: [], kw: ["voice", "loud", "louder", "shout", "projection", "project", "hoarse", "microphone", "heard", "speak"] } });

G({ id: "voiceradio", grp: "social", title: "Radio Interviews and Strong Presentation", short: "Clarity and emphasis, not maximum loudness", mins: 10, e: 2,
  voice: "Aim for clarity and emphasis, not maximum loudness.",
  callouts: ["Main message, example, closing point.", "Pauses help.", "Check the mic with the technician."],
  steps: ["These are SB practice suggestions, not a tested method.", "Prepare a main message, one example, and a closing point. Use pauses.", "Practice a short answer, sitting down if you like.", "With a technician, check where the microphone goes, the levels, and a playback before recording.", "Follow their microphone advice. Don't use one fixed distance for every mic, and don't project like you're filling a big room."],
  more: [{ h: "Practice recording", p: ["Recording a practice answer on your own phone is optional. You decide whether to keep or delete it.", "Spare Brain doesn't record, upload or score anything."] }],
  avoid: ["Don't shout into a microphone.", "Don't skip the sound check if one is offered."],
  shortcut: "Message, example, closing point. Pause. Check the mic and a playback with the technician first.",
  sources: [S_I], rel: [["voiceheard", "Be Heard Without Shouting"], ["speakease", "Speak Clearly, Even When Nervous"]], m: { head: ["anxious"], kw: ["radio", "interview", "podcast", "microphone", "presentation", "recording", "voice", "media"] } });

G({ id: "driveturn", grp: "adult", title: "Waiting to Turn With Limited Visibility", short: "A turn lane doesn't promise a clear view or a safe gap", mins: 5, e: 2,
  voice: "A turn lane doesn't guarantee a clear view or a safe gap.",
  callouts: ["Wheels straight while waiting.", "Turn only when you can see it's clear.", "Pressure behind isn't a reason to go."],
  steps: ["For a left turn, keep your wheels straight while you wait. Turned wheels can push you into oncoming traffic if you're hit from behind.", "Turn only when you can see the way is clear.", "A part of the road you can't see is not proof there's no traffic.", "Someone waiting or honking behind you is not a reason to commit.", "Plan legal alternatives while parked, like a different route with a signal. Never use the phone while driving."],
  more: [{ h: "If a spot is always hard to see", p: ["There's no one escape move that works everywhere.", "If an intersection keeps feeling unsafe because you can't see, you can ask the road authority (city, county or state transportation department) to review it."] }],
  avoid: ["Don't turn your wheels early while waiting.", "Don't go just because someone behind you is impatient."],
  shortcut: "Wheels straight while waiting. Go only when you can see it's clear. Pressure behind doesn't count.",
  sources: [S_J, S_K], rel: [["drivebad", "Difficult Driving Conditions"], ["safecar", "Car Safety Habits"]], m: { head: [], kw: ["left turn", "turn lane", "visibility", "blind", "intersection", "driving", "drive", "car"] } });

G({ id: "drivebad", grp: "adult", title: "Difficult Driving Conditions", short: "Prepare before you drive. Never use Spare Brain while moving", mins: 5, e: 2,
  voice: "Prepare before driving. Never use Spare Brain while the car is moving.",
  callouts: ["Slow down for conditions.", "More space. Stay out of truck blind spots.", "Never drive into floodwater."],
  steps: ["Read this before you drive, not on the road.", "Adjust your speed to conditions and leave more space.", "Stay out of truck blind spots and don't cut in front of trucks.", "Don't drive drowsy.", "Delay the trip when conditions are beyond what you can drive safely.", "Never drive into floodwater. Turn around safely."],
  more: [{ h: "Local guidance", p: ["Fog, heavy rain, ice and other hazards each have their own advice. Check your state or local transportation department's guidance before you go.", "This guide has no exact stopping distances or skid moves. Those depend on the vehicle, road and conditions."] }],
  avoid: ["Don't read or tap the app while driving.", "Don't drive through water over the road."],
  shortcut: "Before you go: slow down, leave space, avoid truck blind spots, don't drive drowsy. Floodwater: turn around.",
  sources: [S_L, S_M], rel: [["flood", "Flooded Road: Turn Around"], ["trailflood", "Flash Floods & Creek Crossings"], ["driveturn", "Waiting to Turn With Limited Visibility"]], m: { head: [], kw: ["driving", "drive", "weather", "rain", "fog", "ice", "flood", "truck", "highway", "car"] } });
})();
