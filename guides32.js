/* Spare Brain field guides, part 32 (v328, rewritten v329): relationships, voice and driving.
   8 relationship guides, 2 voice guides, 2 driving guides. Full guides with numbered pictures (img/g-<id>.webp).
   SB's own wording. Sources support specific points; the scripts and step order are SB suggestions, not therapy,
   not copied worksheets and not endorsed by any source. No personal details. */
(() => {
// Sources: each one is cited only where it supports the guidance.
const NAS_MELT = ["National Autistic Society: Meltdowns, a guide for all audiences", "https://www.autism.org.uk/advice-and-guidance/behaviour/meltdowns/all-audiences"];
const NAS_COMM = ["National Autistic Society: Autism and communication", "https://www.autism.org.uk/advice-and-guidance/about-autism/autism-and-communication"];
const NAS_STIM = ["National Autistic Society: Repeated movements and behaviour (stimming)", "https://www.autism.org.uk/advice-and-guidance/about-autism/repeated-movements-and-behaviour-stimming"];
const TREVISAN = ["Trevisan et al. (2017), PLoS One: How do adults and teens with self-declared autism experience eye contact?", "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0188446"];
const BOER = ["Boer et al. (2025), Journal of Neurodevelopmental Disorders: gaze aversion in adults with and without autism", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12805755/"];
const MSS_MEM = ["MS Society UK: Memory and thinking", "https://www.mssociety.org.uk/about-ms/signs-and-symptoms/memory-and-thinking"];
const MSS_TIPS = ["MS Society UK: Tips for dealing with memory and thinking problems", "https://www.mssociety.org.uk/about-ms/signs-and-symptoms/memory-and-thinking/tips-for-dealing-with-memory-and-thinking-problems"];
const NMSS_COG = ["National MS Society (U.S.): Cognitive health", "https://www.nationalmssociety.org/managing-ms/living-with-ms/cognitive-health"];
const MSS_SUPPORT = ["MS Society UK: Supporting someone who has MS", "https://www.mssociety.org.uk/living-ms/physical-and-mental-health/supporting-someone-who-has-ms"];
const MST_FATIGUE = ["MS Trust: MS fatigue", "https://mstrust.org.uk/a-z/fatigue"];
const MST_PARTNER = ["MS Trust: 10 ways to help your partner if they have MS", "https://mstrust.org.uk/news/expert/10-ways-help-your-partner-if-they-have-ms"];
const RUH_PAIN = ["Royal United Hospitals Bath NHS: Living with persistent pain (PDF)", "https://www.ruh.nhs.uk/zz_content_include/services/clinics/pain_clinic/documents/Living_with_pain.pdf"];
const LCH_PAIN = ["Leeds Community Healthcare NHS: Managing relationships (living with pain)", "https://leedscommunityhealthcare.nhs.uk/our-services-a-z/pain/living-a-better-life-with-pain-group/managing-relationships/"];
const GOTT_CALM = ["The Gottman Institute: Who has to calm down first?", "https://www.gottman.com/blog/emotional-regulation-during-an-argument/"];
const GOTT_BREAK = ["The Gottman Institute: Manage conflict, part 4 (taking breaks)", "https://www.gottman.com/blog/manage-conflict-part-4/"];
const RELATE_HACKS = ["Relate: Five communication hacks for a happy relationship", "https://www.relate.org.uk/get-help/five-communication-hacks-happy-relationship"];
const RELATE_ARGUE = ["Relate: We can't stop arguing", "https://www.relate.org.uk/get-help/we-cant-stop-arguing"];
const KARPMAN = ["Stephen Karpman (1968): Fairy tales and script drama analysis, the original Drama Triangle paper (PDF)", "https://karpmandramatriangle.com/pdf/DramaTriangle.pdf"];
const DT_REVIEW = ["PROSPERO review protocol: the Drama Triangle, noting no systematic review yet and limited measurement research", "https://www.crd.york.ac.uk/PROSPERO/view/CRD420261370486"];
const HOTLINE = ["National Domestic Violence Hotline: Warning signs of abuse", "https://www.thehotline.org/identify-abuse/domestic-abuse-warning-signs/"];
const NHS_OCD = ["NHS: Obsessive compulsive disorder (OCD), overview", "https://www.nhs.uk/mental-health/conditions/obsessive-compulsive-disorder-ocd/overview/"];
const NHS_OCD_SX = ["NHS: OCD symptoms", "https://www.nhs.uk/mental-health/conditions/obsessive-compulsive-disorder-ocd/symptoms/"];
const NIMH_OCD = ["NIMH: Obsessive-compulsive disorder, when unwanted thoughts or repetitive behaviors take over", "https://www.nimh.nih.gov/health/publications/obsessive-compulsive-disorder-when-unwanted-thoughts-or-repetitive-behaviors-take-over"];
const IOCDF_FAM = ["International OCD Foundation: Family guidelines (expert opinion)", "https://iocdf.org/expert-opinions/expert-opinion-family-guidelines/"];
const NIDCD_CARE = ["NIDCD (U.S. National Institutes of Health): Taking care of your voice", "https://www.nidcd.nih.gov/health/taking-care-your-voice"];
const NIDCD_HOARSE = ["NIDCD: Hoarseness", "https://www.nidcd.nih.gov/health/hoarseness"];
const ASHA_2026 = ["ASHA (World Voice Day 2026): Losing your voice? Millions experience persistent problems each year", "https://www.asha.org/news/2026/losing-your-voice-millions-experience-persistent-problems-each-year/"];
const NPR_EAR = ["NPR Training: The ear training guide for audio producers", "https://www.npr.org/sections/npr-training/2025/05/28/g-s1-68215/the-ear-training-guide-for-audio-producers"];
const NPR_DIY = ["NPR Training: Professional sound from a DIY studio", "https://www.npr.org/sections/npr-training/2025/05/29/g-s1-65544/professional-sound-from-a-diy-studio-it-can-be-done"];
const SHURE = ["Shure: Audio systems guide for meetings and conferences (PDF)", "https://content-files.shure.com/publications/educationalPublications/en/audio-systems-guide-for-meetings-and-conferences.pdf"];
const TX_HB = ["Texas DPS: Texas Driver Handbook (right-of-way, turning left)", "https://www.dps.texas.gov/internetforms/Forms/DL-7.pdf"];
const MTO_TURN = ["Ontario MTO Driver's Handbook: Changing directions (turns)", "https://www.ontario.ca/document/official-mto-drivers-handbook/changing-directions"];
const TXDOT_SIGHT = ["TxDOT Roadway Design Manual: Intersection sight distance", "https://www.txdot.gov/manuals/des/rdw/chapter-13--intersections/13-5-intersection-sight-distance.html"];
const TXDOT_HWY = ["TxDOT: Tips for highway driving", "https://www.txdot.gov/safety/driving-laws/tips-highway-driving.html"];
const NWS_TADD = ["National Weather Service: Turn Around Don't Drown", "https://www.weather.gov/tadd"];
const NHTSA_DROWSY = ["NHTSA: Drowsy driving", "https://www.nhtsa.gov/risky-driving/drowsy-driving"];
const FMCSA_TRUCK = ["FMCSA: Tips for driving safely around large trucks and buses", "https://www.fmcsa.dot.gov/ourroads/tips-driving-safely-around-large-trucks-or-buses"];

const CHECK = "Sources read Dec 18, 2026. They support specific points. The wording examples and step order are Spare Brain's own suggestions, not therapy, and not endorsed by any source.";
const SAFE = "If there are threats, fear of the other person, pressure you can't refuse, or violence, these communication tips aren't the right tool. Focus on getting safe. In danger, call 911. In the U.S., the National Domestic Violence Hotline is 1-800-799-7233, or text START to 88788. It's free and private.";
const OPT = "Everything here is an option, not a rule. Use what fits both of you. Skip what doesn't.";
const G = (o) => window.GUIDES.push({ checked: "Dec 18, 2026", checkNote: CHECK, ...o });

// ---------- Relationships ----------

G({ id: "relgaze", grp: "rel", title: "Looking Away, Still Listening", short: "Attention doesn't always look like eye contact", mins: 10, e: 1,
  voice: "Where someone's eyes are isn't proof of whether they're listening. Ask what helps instead of guessing.",
  callouts: ["Eyes on the table or the window. Still following every word.", "Hands busy with something small. That can help focus.", "Sitting side by side, so nobody has to face a stare.", "The paper you both need to see, held where both can look at it."],
  steps: [
    "Notice the assumption. \"They're not looking at me, so they're not listening\" is a guess, not a fact.",
    "Ask, at a calm moment, what helps this person listen. Some people follow speech best while looking away, moving, or holding something.",
    "Agree on a signal that does show attention, like a nod, a short \"mm-hm\", repeating back the main point, or a quick reply in writing.",
    "If something needs to be seen, like a form, a photo, or a screen, say so and show it. Seeing a thing is different from looking at a face.",
    "If you're the one looking away, you can say so up front: \"I listen better when I'm not looking at you. I'm with you.\"",
    "Check understanding with words, not eyes: \"What did you take from that?\" or \"Can I say back what I heard?\"",
    OPT
  ],
  more: [
    { h: "What it can mean", p: [
        "Many people, autistic or not, look away to think. A recent study found adults with and without autism report overlapping reasons for looking away, often to concentrate.",
        "For some autistic people, eye contact feels intense or even painful. In first-hand accounts, people describe it as overwhelming, and some say it makes it harder to process what's being said.",
        "Moving, fidgeting, or doodling can help some people stay calm and focused. It isn't automatically boredom or rudeness.",
        "People differ. Some like eye contact. Some like it with some people and not others. Some need less of it when tired, in pain, or overloaded. Ask the person in front of you rather than assuming."
      ] },
    { h: "Signs of attention that aren't eye contact", p: [
        "Responding to what was actually said, even after a pause.",
        "Asking a follow-up question.",
        "Saying back the main point.",
        "Staying in the conversation, even while looking away or moving.",
        "Following through on what was agreed later.",
        "None of these is a test. They're just more reliable clues than where someone's eyes land."
      ] },
    { h: "Ways to set up the talk", p: [
        "Sit side by side, walk together, or talk while doing something with your hands. Relate suggests talking while walking or driving can make hard conversations easier for some couples.",
        "Turn off the TV or music if either person finds background noise hard.",
        "Put important details in writing afterward, so nobody has to remember everything from one talk."
      ] },
    { h: "Words you could use", p: [
        "If you're the listener: \"I'm looking at the floor because it helps me think. I'm listening.\"",
        "If you're the speaker: \"Is listening enough here, or is there a part we need to look at together?\"",
        "If you're not sure you were heard: \"Can you tell me the main thing you got from that?\"",
        "If you feel ignored: \"When I can't see your face, I start to worry you've tuned out. Could you nod or say 'mm-hm' now and then?\""
      ] },
    { h: "When the first approach doesn't work", p: [
        "If you still feel unheard, name the feeling without blaming: \"I'm feeling unheard right now. Can we slow down?\"",
        "Try a different format. Some people do better with a written message, a list, or a voice note.",
        "If the topic itself is hard, attention may drop for reasons that have nothing to do with eyes. The Too Much Input guide and the Processing Time guide may fit better."
      ] },
    { h: "Limits and when to get help", p: [
        "Respect works both ways. One person's comfort doesn't cancel the other's need to feel heard. Look for ways that work for both.",
        "Looking away is not a sign of lying or a diagnosis of anything.",
        "If communication keeps breaking down, a couples counselor who understands neurodivergence can help you both find a way that fits."
      ] }
  ],
  avoid: [
    "Don't decide someone isn't listening because they look away.",
    "Don't demand eye contact as proof of respect or honesty.",
    "Don't take a fidget or doodle away from someone who uses it to focus.",
    "Don't treat looking away as a sign of guilt."
  ],
  shortcut: "Ask: \"Is listening enough here, or is there a part we need to see?\" Then check understanding with words, not eyes.",
  sources: [TREVISAN, BOER, NAS_COMM, NAS_STIM, RELATE_HACKS],
  rel: [["relpace", "I Need More Processing Time"], ["relinput", "Too Much Input; Not Ready to Talk"]],
  m: { head: ["frustrated"], kw: ["eye contact", "listening", "not looking", "stimming", "attention", "partner", "relationship"] } });

G({ id: "relpace", grp: "rel", title: "I Need More Processing Time", short: "Ask for a pace or format that works", mins: 10, e: 1,
  voice: "Slow isn't uncaring. Ask for one point at a time, a quieter room, or a written version.",
  callouts: ["One point written down at a time.", "TV off, so there's only one voice to follow.", "A pause to find words. Nobody fills it.", "A message to answer later, when there's time to think."],
  steps: [
    "Notice when it's too fast: losing track, freezing, answering just to end it, or saying yes to something you didn't follow.",
    "Ask for a slower pace right away, before you fall behind: \"Can we do one point at a time?\"",
    "Cut extra input. Turn off the TV, move away from noise, put phones down.",
    "Ask for a pause to answer: \"Give me a moment to think about that.\" The other person can wait without filling the silence.",
    "Offer another format if speaking isn't working: written notes, a text, or coming back to it later at a set time.",
    "Make room for the other person's needs too. They may need to say something now, or need to know when you'll come back.",
    "End with a short summary, said or written, so both of you know what was agreed.",
    OPT
  ],
  more: [
    { h: "What it can mean", p: [
        "Slowed thinking is common with some conditions. The MS Society says processing speed is the most common thinking problem in MS. People may need more time to respond and find it hard to follow a conversation with the TV on.",
        "Heat, tiredness, pain, and low mood can make it worse on some days than others.",
        "Many autistic people also need extra processing time, and spoken instructions broken into smaller parts.",
        "Needing more time doesn't mean someone doesn't care, isn't smart, or is avoiding the subject. It also doesn't mean the other person is talking too much on purpose. Pace differences are nobody's fault."
      ] },
    { h: "Before a hard conversation", p: [
        "Pick a time when energy is better, if you can.",
        "Agree on the topic in advance, so there's time to think about it first.",
        "Write down the one or two points that matter most to you.",
        "Choose a quiet place."
      ] },
    { h: "During", p: [
        "One topic. One point at a time. Let each person finish before the other replies.",
        "Repeat back what you heard: \"So you're saying...?\" Relate suggests paraphrasing as a way to check you've understood.",
        "It's fine to say \"I've lost the thread. Can you say that again, shorter?\"",
        "If you can't answer now, say when you will: \"I need to think. Can I answer by tonight?\""
      ] },
    { h: "Words you could use", p: [
        "If you need more time: \"One point at a time, please. Let me finish before you answer.\"",
        "If you're the faster talker: \"Am I going too fast? Do you want me to write it down?\"",
        "If you need an answer today: \"I know you need time. Could we come back at 7 so I'm not left waiting?\"",
        "\"I'm not ignoring you. My brain is just slow on this right now.\""
      ] },
    { h: "When the first approach doesn't work", p: [
        "Switch formats. The MS Society suggests that if you're put on the spot, you can say you'll get back to them by email or message.",
        "Shorten it. Ask for the most important point only.",
        "Take a short break and come back. The Pause Without Losing the Topic guide covers how.",
        "If it keeps happening, look for patterns, like time of day, heat, or tiredness."
      ] },
    { h: "Limits and when to get help", p: [
        "Extra time is an accommodation. It works best with a clear return time so the other person isn't left hanging.",
        "If thinking problems are new or getting worse, tell your doctor or MS team. An occupational therapist can help with strategies.",
        "A counselor can help couples work out a pace that works for both people."
      ] }
  ],
  avoid: [
    "Don't push for an instant answer to a big question.",
    "Don't fill every pause.",
    "Don't use \"I need time\" to drop a topic for good without saying when you'll come back.",
    "Don't compare speeds or keep score."
  ],
  shortcut: "Say: \"One point at a time, please. Let me finish before you answer.\" Cut the noise. Offer writing or a set time to come back.",
  sources: [MSS_MEM, MSS_TIPS, NMSS_COG, NAS_COMM, RELATE_HACKS],
  rel: [["relpause", "Pause Without Losing the Topic"], ["mscog", "Brain Fog With MS"]],
  m: { head: ["foggy", "overwhelmed"], kw: ["processing", "slow", "pace", "ms", "brain fog", "conversation", "partner", "relationship", "communication"] } });

G({ id: "relinput", grp: "rel", title: "Too Much Input; Not Ready to Talk", short: "Lower demands now. Talk about meaning later", mins: 10, e: 1,
  voice: "When someone is overloaded, the kindest move is fewer words, less noise, and a later time to talk.",
  callouts: ["A quiet room with the light turned down.", "Headphones or ear defenders to cut noise.", "A glass of water left nearby, no questions asked.", "A note with a time to talk later."],
  steps: [
    "Notice the early signs. Talking faster or not at all, covering ears, pacing, rocking, snapping, or going quiet can all mean too much input. Signs differ by person.",
    "Lower the input. Turn off noise, dim bright light, move to a quieter place, or step back to give space.",
    "Use fewer words. Short, calm sentences. Fewer questions. Expect a slower answer, or none for now.",
    "Offer, don't push: water, a blanket, a quiet room, headphones. Let them say yes or no.",
    "Don't try to solve the problem or discuss what caused it right now.",
    "Agree on a later time to talk, if the topic matters: \"Let's talk about this tomorrow morning.\"",
    "Afterward, talk about what helped and what didn't, when both people are calm.",
    OPT
  ],
  more: [
    { h: "What it can mean", p: [
        "The National Autistic Society describes meltdowns as an intense response to overwhelm. Withdrawing or going quiet, sometimes called a shutdown, is another response.",
        "There's often a \"rumble\" stage first: signs of distress like pacing, repeated questions, or going still. Spotting it early gives more room to help.",
        "Recovery can take a while. Someone may need time alone afterward.",
        "Overload can happen to anyone when stressed, in pain, or exhausted, not only autistic people. And going quiet doesn't always mean overload. Sometimes it's hurt, anger, or needing to think. Ask later rather than guessing."
      ] },
    { h: "Accommodation or avoidance?", p: [
        "A pause to recover is an accommodation. It helps the conversation happen later.",
        "Avoidance is when the topic never comes back, again and again.",
        "The difference usually shows in whether there's a return time and whether it's kept. This isn't a test or a diagnosis. It's a way for both people to trust that a pause isn't a door closing."
      ] },
    { h: "Plan ahead, together", p: [
        "When things are calm, talk about early signs and what helps. Some people like a code word or a card that means \"too much, need quiet.\"",
        "Agree on where the quiet place is and how long a break usually takes.",
        "Agree on how to come back: a text, a knock, a set time."
      ] },
    { h: "Words you could use", p: [
        "If you're overloaded: \"Too much. I need quiet. I'm not leaving the topic.\"",
        "If you're the other person: \"I'll give you space. Want water?\"",
        "Coming back: \"Is now OK to talk, or later?\"",
        "If you were upset by what happened: \"I was scared when that happened. Can we talk about it tomorrow when you're ready?\""
      ] },
    { h: "When the first approach doesn't work", p: [
        "If space makes things worse for this person, ask what they'd like instead. Some want company without talking.",
        "If the talk keeps getting put off, suggest a shorter time, a written version, or a walk.",
        "If the same overload keeps happening, look at what comes before it, like noise, hunger, pain, or late evenings."
      ] },
    { h: "Limits and when to get help", p: [
        "Overload isn't permission to hurt anyone. If there's danger to anyone, safety comes first.",
        SAFE,
        "If overload is frequent, an autism-aware counselor, occupational therapist, or doctor can help plan supports."
      ] }
  ],
  avoid: [
    "Don't ask lots of questions or demand an explanation mid-overload.",
    "Don't touch, hold, or block someone without their OK.",
    "Don't use the pause as a way to drop the topic forever.",
    "Don't decide what the overload \"really means\" for them."
  ],
  shortcut: "Lower noise and light. Use few words. Offer, don't push. Set a time to talk later.",
  sources: [NAS_MELT, NAS_COMM, HOTLINE],
  rel: [["ndshut", "Meltdown or Shutdown: What Helps"], ["relpause", "Pause Without Losing the Topic"]],
  m: { head: ["overwhelmed"], kw: ["meltdown", "shutdown", "overwhelm", "too much", "sensory", "not ready to talk", "partner", "relationship"] } });

G({ id: "relpause", grp: "rel", title: "Pause Without Losing the Topic", short: "A pause can keep a conversation, not cancel it", mins: 10, e: 1,
  voice: "Say you need a break, say when you'll come back, and come back.",
  callouts: ["The clock shows when you'll come back.", "The topic written down, so nobody worries it's lost.", "A walk outside to calm down, not to rehearse the fight.", "Two cups set out for the talk when you come back."],
  steps: [
    "Notice the signs of being flooded: heart racing, voice rising, can't think, wanting to shout or escape. Either person can call a pause.",
    "Ask for the pause and say when you'll be back: \"I need a break. I'll come back at 8 so we can finish.\"",
    "Write the topic down in a few words, so it isn't lost.",
    "During the break, do something calming. Walk, breathe, listen to music. Try not to replay the argument or plan your comeback.",
    "Come back at the agreed time. If you need longer, say so and give a new time.",
    "Restart smaller. One point. Short sentences. Listen first.",
    OPT
  ],
  more: [
    { h: "Why breaks can help", p: [
        "When people are very upset, it can be hard to listen or think clearly. The Gottman Institute calls this flooding.",
        "Their suggestion is a break of at least 20 minutes, and not longer than about a day, with the person who asks for the break coming back at a set time. That's one research group's recommendation, not a fixed rule. Some people need longer.",
        "Relate also suggests taking time out when arguments get heated."
      ] },
    { h: "Accommodation or avoidance?", p: [
        "A pause with a return time is a way to keep talking. It respects both people: one needs to calm down, the other needs to know the topic isn't being dropped.",
        "If pauses keep turning into never coming back, that's worth talking about, gently, at a calm time."
      ] },
    { h: "Agree on it ahead of time", p: [
        "Agree on a phrase or signal that means \"pause.\"",
        "Agree that either person can use it.",
        "Agree on how long a usual break is and how you'll come back.",
        "Relate suggests time-limiting hard talks to around 10 to 15 minutes, which can make them feel less big."
      ] },
    { h: "Words you could use", p: [
        "Asking: \"I'm too wound up to listen well. Can we stop for 30 minutes? I'll come find you.\"",
        "If the other person asks: \"OK. I'm glad we'll come back to it.\"",
        "If you need longer: \"I'm still not ready. Can we do tomorrow morning?\"",
        "Restarting: \"I want to understand. Can you tell me the main thing again?\"",
        "Validating: \"It makes sense you feel that way.\" That doesn't mean you agree with everything."
      ] },
    { h: "When the first approach doesn't work", p: [
        "If the restart gets heated again, pause again. That's fine.",
        "Try a different format: writing, a walk, or talking while doing something side by side.",
        "Split the topic into smaller parts and only do one per talk.",
        "If it's about something big, consider a third person, like a counselor."
      ] },
    { h: "Limits and when to get help", p: [
        "A pause doesn't mean one person is the problem.",
        SAFE,
        "If arguments feel stuck in the same loop, couples counseling can help. Relate and similar services offer it."
      ] }
  ],
  avoid: [
    "Don't walk off without saying you'll come back.",
    "Don't spend the break rehearsing what you'll say to win.",
    "Don't follow someone who has asked for a pause.",
    "Don't keep pushing the return time forever."
  ],
  shortcut: "Say: \"I need a break. I'll come back at [time].\" Write the topic down. Calm down. Come back.",
  sources: [GOTT_CALM, GOTT_BREAK, RELATE_ARGUE, HOTLINE],
  rel: [["relinput", "Too Much Input; Not Ready to Talk"], ["relfeel", "Feelings, Uncertainty and Repair"]],
  m: { head: ["overwhelmed", "frustrated"], kw: ["pause", "break", "time out", "come back", "argument", "topic", "partner", "relationship"] } });

G({ id: "relfeel", grp: "rel", title: "Feelings, Uncertainty and Repair", short: "Name the feeling without proving its cause", mins: 10, e: 2,
  voice: "You can say how you feel without knowing exactly why, and without proving the other person caused it.",
  callouts: ["A notebook to jot the feeling down, if writing helps.", "A short list: what happened, how I felt, what I'd like.", "A cup of tea offered to start the repair.", "Two chairs turned toward each other, not too close."],
  steps: [
    "Name the feeling in simple words: hurt, scared, lonely, embarrassed, angry, tired. More than one can be true.",
    "Separate what happened from what you think it meant. \"You didn't text back\" is what happened. \"You don't care\" is a guess.",
    "Say it as your experience: \"When I didn't hear from you, I felt worried.\" Relate suggests these kinds of I-statements.",
    "Ask, don't assume: \"What was going on for you?\"",
    "Listen to their side, even if it's different from yours. Both views can be honest.",
    "Look for a small repair: an apology for the part that's yours, a plan for next time, or just \"I'm glad we talked.\"",
    OPT
  ],
  more: [
    { h: "Feelings and uncertainty", p: [
        "Feelings are real even when the reason isn't clear. Pain, tiredness, hunger, and stress can make feelings stronger.",
        "You don't have to figure out the exact cause before you're allowed to feel it or mention it.",
        "The other person also doesn't have to accept your guess about what they meant. You can both be unsure."
      ] },
    { h: "Before you bring it up", p: [
        "Wait until the strongest part of the feeling has passed, if you can.",
        "Pick a calm time and place. Relate suggests choosing your moment rather than raising things in the middle of something else.",
        "Think about what you'd like: to be heard, an apology, a change, or help working it out."
      ] },
    { h: "Words you could use", p: [
        "\"I felt hurt earlier. I'm not sure what was going on. Can we talk?\"",
        "\"I'm not saying you meant it. I just want you to know how it landed.\"",
        "If you're hearing it: \"Thanks for telling me. I didn't mean it that way, and I'm sorry it hurt.\"",
        "If you see it differently: \"I see it another way, but I believe you felt that.\"",
        "Repair: \"Next time, could we try...?\""
      ] },
    { h: "Repair, not winning", p: [
        "A repair is anything that helps you both feel connected again. It can be small.",
        "Apologize for what's yours. You don't have to apologize for things that aren't, and you don't need the other person to apologize first.",
        "The Apologize Well guide has more on making an apology that lands."
      ] },
    { h: "When the first approach doesn't work", p: [
        "If it gets heated, pause and set a time to come back.",
        "If you're going in circles, write it down, each person separately, then swap.",
        "If the same hurt keeps coming up, it may be about a bigger need that's worth naming directly."
      ] },
    { h: "Limits and when to get help", p: [
        "Sharing feelings shouldn't be used to pressure or control the other person.",
        SAFE,
        "If feelings are overwhelming for a long time, or you feel very low, talk to your doctor or a counselor. In a crisis in the U.S., call or text 988."
      ] }
  ],
  avoid: [
    "Don't treat your guess about their motive as fact.",
    "Don't demand they feel the same as you.",
    "Don't bring up a long list of old hurts at once.",
    "Don't use feelings to win an argument."
  ],
  shortcut: "Say: \"When [what happened], I felt [feeling]. What was going on for you?\" Listen. Look for one small repair.",
  sources: [RELATE_HACKS, RELATE_ARGUE, HOTLINE],
  rel: [["apology", "Apologize Well"], ["relpause", "Pause Without Losing the Topic"]],
  m: { head: ["frustrated", "sad"], kw: ["feelings", "repair", "argument", "fight", "upset", "hurt", "apology", "journal", "partner", "relationship"] } });

G({ id: "relpain", grp: "rel", title: "Pain, Fatigue and Difficult Conversations", short: "Name symptoms without making them the whole explanation", mins: 10, e: 1,
  voice: "Pain and tiredness change how talks go. Say so, plan around it, and still take both people seriously.",
  callouts: ["A cushion and a comfortable chair, so pain isn't pulling focus.", "A simple dots card to show how much energy is left today.", "A calendar with the talk moved to a better time.", "A short list of the two points that matter most."],
  steps: [
    "Check in with yourself first. How much pain? How much energy? It's fine to say \"Today's a low day.\"",
    "Say it out loud, briefly: \"My pain's high, so I might be short. It's not about you.\"",
    "Pick the right time if you can. Big talks go better when energy is better.",
    "Keep it short. One topic. Agree on a stopping point.",
    "Get comfortable: sit, lie down, use cushions, take medicine on schedule.",
    "If you need to stop, say so and set a new time.",
    "Still listen to the other person. Their needs matter too, even on a hard day.",
    OPT
  ],
  more: [
    { h: "What it can mean", p: [
        "Pain can make it harder to concentrate, easier to snap, and easier to withdraw. An NHS pain clinic guide notes that withdrawing because of pain can be misread as rejection.",
        "MS fatigue is more than everyday tiredness. The MS Trust describes it as an overwhelming exhaustion. It can come on suddenly and change day to day.",
        "Pain and fatigue are often invisible. Other people may not know unless you tell them.",
        "Symptoms can explain some things. They usually aren't the whole story. A hard day doesn't cancel what the other person feels."
      ] },
    { h: "For the person in pain or exhausted", p: [
        "Pace your time with people. Plan important talks for a better part of the day.",
        "Try I-statements: \"I feel...\" and \"I would like...\". The MS Society suggests letting partners know about symptoms to avoid misunderstandings.",
        "Ask for what helps: a shorter talk, a quieter room, help with a task first."
      ] },
    { h: "For the partner or family member", p: [
        "Don't compare everyday tiredness with MS fatigue. The MS Society lists this as one of the things not to say.",
        "Make allowances for cancelled plans, and talk about what you'll do if plans change.",
        "Be patient with slower answers or lost words. Don't jump in to finish sentences unless asked.",
        "Look after yourself too. It's OK to need support of your own."
      ] },
    { h: "Words you could use", p: [
        "\"I'm at about a 3 out of 10 for energy. Can we do the short version?\"",
        "\"My pain is talking a bit right now. If I sound sharp, that's why. I still want to hear you.\"",
        "\"Can we move this to tomorrow morning? That's when I'm sharpest.\"",
        "From the partner: \"Is now a good time, or is today a low day?\""
      ] },
    { h: "When the first approach doesn't work", p: [
        "If talks keep getting moved, set a regular time when energy is usually better.",
        "Try writing it down instead.",
        "If symptoms are getting in the way a lot, talk to your doctor or pain team. Pain management programs and MS teams can help."
      ] },
    { h: "Limits and when to get help", p: [
        "Pain and fatigue are real. They don't make anyone a burden, and they don't give anyone permission to hurt others.",
        SAFE,
        "A counselor who works with chronic illness can help couples talk about how things have changed."
      ] }
  ],
  avoid: [
    "Don't say \"I get tired too\" to someone describing MS fatigue.",
    "Don't use symptoms to shut down every hard topic.",
    "Don't push a long, heavy talk on a bad pain day if it can wait.",
    "Don't assume withdrawal means rejection."
  ],
  shortcut: "Say: \"Today's a low day, so I might be short. It's not about you.\" Keep it short, or set a better time.",
  sources: [RUH_PAIN, LCH_PAIN, MST_FATIGUE, MSS_SUPPORT, MST_PARTNER],
  rel: [["relpause", "Pause Without Losing the Topic"], ["relpace", "I Need More Processing Time"]],
  m: { head: ["hurting", "tired"], kw: ["pain", "fatigue", "tired", "chronic", "conversation", "argument", "partner", "relationship"] } });

G({ id: "relroles", grp: "rel", title: "Dignity and Interaction Patterns", short: "Both people matter, including when upset or needing support", mins: 10, e: 2,
  voice: "One optional way to spot a stuck pattern. It's a lens, not a verdict, and never a label for a person.",
  callouts: ["A triangle sketch on paper: one way to talk about a pattern.", "A pencil, because this is a rough idea, not a diagnosis.", "Two mugs set side by side: both people count.", "A calendar note for a calm time to talk about it."],
  steps: [
    "Notice if the same argument keeps happening in the same way.",
    "Talk about the pattern, not the person. \"We get stuck when...\" works better than \"You always...\"",
    "If it helps, use the triangle idea below as a shared picture. Only if both people find it useful.",
    "Ask what each person needs: to be heard, help, space, or a decision.",
    "Offer help by asking first, and accept a no.",
    "Agree on one small change to try.",
    OPT
  ],
  more: [
    { h: "One optional lens: the Drama Triangle", p: [
        "In 1968, Stephen Karpman, a transactional analysis writer, described a triangle with three roles people can slip into in conflict: one who feels helpless, one who rescues, and one who blames. People can switch roles quickly.",
        "This is a model, not an established clinical fact. There's little research testing it. A recent research protocol notes there's no systematic review yet, and the first measurement tool only shows associations, not causes.",
        "Use it only if it helps both people talk. Don't use it to label someone."
      ] },
    { h: "Care isn't \"rescuing\"", p: [
        "Helping someone with a disability, illness, or bad day is support, not a problem pattern.",
        "Asking for help is not \"playing the victim.\"",
        "The useful question is whether help is asked for and welcome, and whether both people still have a say."
      ] },
    { h: "Words you could use", p: [
        "\"I think we get stuck in the same loop. Can we look at it together?\"",
        "\"Do you want help, or do you want me to listen?\"",
        "\"I want to help, but I don't want to take over. Tell me if I am.\"",
        "\"I need help with this. I still want to decide how.\""
      ] },
    { h: "When the first approach doesn't work", p: [
        "If talking about patterns turns into blaming, drop the model and go back to feelings and needs.",
        "Try it in writing, or with a counselor.",
        "Focus on one change, not the whole relationship."
      ] },
    { h: "When this doesn't apply", p: [
        "This lens is not for abuse. If one person controls, threatens, isolates, or hurts the other, it isn't a shared pattern. The National Domestic Violence Hotline lists warning signs like control, insults, and isolation.",
        SAFE
      ] },
    { h: "When to get more help", p: [
        "A couples counselor can help with stuck patterns.",
        "A counselor who understands disability can help with care roles."
      ] }
  ],
  avoid: [
    "Don't call someone \"the victim\" or \"the persecutor.\"",
    "Don't treat care or asking for help as a problem.",
    "Don't use this lens for abuse.",
    "Don't present the triangle as a diagnosis or a proven fact."
  ],
  shortcut: "Talk about the pattern, not the person. Ask: \"Do you want help, or do you want me to listen?\"",
  sources: [KARPMAN, DT_REVIEW, HOTLINE, RELATE_ARGUE],
  rel: [["relfeel", "Feelings, Uncertainty and Repair"]],
  m: { head: ["frustrated"], kw: ["drama triangle", "karpman", "transactional analysis", "victim", "rescuer", "persecutor", "pattern", "dignity", "partner", "relationship"] } });

G({ id: "relocd", grp: "rel", title: "OCD Questions and Repeated Reviewing", short: "Ordinary checking is fine. Endless checking needs a different plan", mins: 10, e: 2,
  voice: "Asking to clarify is normal. If checking takes over and never brings relief, a professional can help.",
  callouts: ["A notebook with one clear answer written once.", "A clock: OCD can take lots of time each day.", "A phone ready to book a doctor's appointment.", "Two people talking calmly about a plan made together."],
  steps: [
    "Know that asking to clarify, checking once, or wanting reassurance now and then is normal.",
    "Notice if it's different: the same question again and again, relief that doesn't last, distress, or lots of time each day.",
    "Don't diagnose. If it might be OCD, the person can talk to a doctor.",
    "If OCD is diagnosed, make any plan with the treatment team, not on your own.",
    "Be kind and calm. Keep words simple.",
    "Don't suddenly stop all support, or start exposure on your own.",
    OPT
  ],
  more: [
    { h: "What OCD is", p: [
        "OCD is a mental health condition with unwanted, repeated thoughts (obsessions) and things a person feels they have to do to ease the distress (compulsions).",
        "The NHS lists asking for reassurance as one possible compulsion. The NIMH notes symptoms often take more than an hour a day, cause distress, and get in the way of life.",
        "Many people have doubts or check things. That alone isn't OCD."
      ] },
    { h: "Ordinary checking vs a possible compulsion", p: [
        "Ordinary: asking once to understand, checking a detail, wanting to hear \"we're OK\" after a fight.",
        "Possibly something more: asking the same thing many times, the answer helping only briefly, distress if not answered, and the checking growing.",
        "Only a professional can tell the difference."
      ] },
    { h: "If OCD is diagnosed", p: [
        "Treatment often includes a type of CBT called exposure and response prevention. The NHS recommends seeing a GP or self-referring for talking therapy.",
        "The International OCD Foundation suggests families set any limits ahead of time, together, not in the middle of a conflict, and link them to treatment.",
        "They also suggest keeping communication simple and validating feelings."
      ] },
    { h: "Words you could use", p: [
        "\"I want to help. Can we ask your therapist how?\"",
        "\"I hear how worried you are.\"",
        "\"I answered that earlier. What does the plan say?\" (only if you've agreed this plan together with treatment)",
        "If you're the one asking: \"I know I've asked this before. I'm stuck on it. Can you help me remember what my plan says?\""
      ] },
    { h: "When the first approach doesn't work", p: [
        "If distress gets worse, go back to the treatment team.",
        "If no treatment yet, help find one.",
        "The International OCD Foundation has a directory."
      ] },
    { h: "Limits", p: [
        "This guide can't diagnose or treat OCD. Ordinary questions, checking a detail, or wanting comfort after a hard day are not signs of OCD on their own.",
        "If someone talks about harming themselves, call or text 988 in the U.S., or 911 in danger."
      ] }
  ],
  avoid: [
    "Don't call normal questions a compulsion.",
    "Don't withdraw support suddenly.",
    "Don't start exposure without a clinician.",
    "Don't mock or show frustration at checking."
  ],
  shortcut: "Clarifying is normal. If checking takes over, talk to a doctor. Make any plan with the treatment team.",
  sources: [NHS_OCD, NHS_OCD_SX, NIMH_OCD, IOCDF_FAM],
  rel: [["relfeel", "Feelings, Uncertainty and Repair"]],
  m: { head: ["anxious"], kw: ["ocd", "reassurance", "checking", "reviewing", "doubt", "certainty", "compulsion", "relationship"] } });

// ---------- Voice ----------

G({ id: "voiceheard", grp: "social", title: "Be Heard Without Shouting", short: "Clear speech and easy breath, not throat force", mins: 10, e: 1,
  voice: "Getting heard is mostly about less noise, clearer words, and a microphone. Not a louder throat.",
  callouts: ["Turn off the TV or move away from the noise.", "A small speaker or microphone does the loud part.", "Water nearby.", "Get closer to the person you're talking to."],
  steps: [
    "Cut the noise first. Turn off the TV or music, close a door, or move somewhere quieter.",
    "Get closer. Walking over is easier on your voice than calling across a room.",
    "Face the listener when you can. It helps them hear and follow.",
    "Slow down and say words clearly. Clear beats loud.",
    "Breathe easily before speaking. Use a comfortable breath, not a big gulp.",
    "Use a microphone or speaker when talking to a group or over noise.",
    "Stop if your voice hurts, feels strained, or goes hoarse.",
    OPT
  ],
  more: [
    { h: "Why not just shout?", p: [
        "Shouting and screaming strain your voice. The NIDCD advises avoiding talking in noisy places and using a microphone instead.",
        "Whispering can strain the voice too.",
        "ASHA also advises against shouting over background noise and suggests using amplification instead.",
        "The NIDCD also suggests using good breath support, drinking water, and resting your voice when it's tired."
      ] },
    { h: "Every day, around the house", p: [
        "Agree on a way to get attention that isn't calling across rooms: a text, a doorbell-style button, or walking over.",
        "Lower background noise during conversations. It helps both the speaker and the listener.",
        "If someone has trouble hearing, ask what helps them, like facing them, speaking a bit slower, or writing key words."
      ] },
    { h: "Simple ways to get attention first", p: [
        "Say their name, then pause.",
        "Tap a table or wave.",
        "Walk over.",
        "Use a bell, a text, or a call for someone in another room."
      ] },
    { h: "Words you could use", p: [
        "\"Can you turn the TV down so I can hear you?\"",
        "\"I'll come over. My voice doesn't carry.\"",
        "\"Can everyone hear me in the back?\""
      ] },
    { h: "When the first approach doesn't work", p: [
        "If you still can't be heard, write it down or text.",
        "Ask someone else to repeat it for the group.",
        "Use a small portable speaker with a mic."
      ] },
    { h: "When to get help", p: [
        "Hoarseness lasting more than two weeks is worth getting checked. ASHA and the NIDCD both say to see a doctor or speech-language pathologist.",
        "Get checked sooner if speaking is painful or your voice changes suddenly and doesn't come back."
      ] }
  ],
  avoid: [
    "Don't shout over noise.",
    "Don't whisper to save your voice.",
    "Don't speak through pain."
  ],
  shortcut: "Cut the noise. Get closer. Speak clearly. Use a mic for groups.",
  sources: [NIDCD_CARE, NIDCD_HOARSE, ASHA_2026],
  rel: [["speakease", "Speak Clearly, Even When Nervous"], ["singease", "Sing with More Ease"], ["voiceradio", "Radio Interviews and Strong Presentation"]],
  m: { head: [], kw: ["voice", "loud", "louder", "shout", "projection", "project", "hoarse", "microphone", "heard", "speak"] } });

G({ id: "voiceradio", grp: "social", title: "Radio Interviews and Strong Presentation", short: "Clarity and emphasis, not maximum loudness", mins: 10, e: 2,
  voice: "On radio or a recording, a steady voice at a good distance from the mic sounds stronger than a loud one.",
  callouts: ["Microphone a hand's width away, a little to the side.", "Headphones to hear yourself.", "Notes with three key points.", "Soft things around you, like curtains or a couch, to cut echo."],
  steps: [
    "Write down your one main message and up to three points.",
    "Find a quiet room with soft surfaces to reduce echo.",
    "Set the microphone about a hand's width away, a little to the side of your mouth.",
    "Do a short test recording, then play it back.",
    "Speak in a clear, natural voice. Don't push volume. The mic does that.",
    "Pause between points. Emphasize a few key words.",
    "Keep water nearby. Rest your voice before and after.",
    OPT
  ],
  more: [
    { h: "Mic distance and placement", p: [
        "NPR's training suggests about 4 to 6 inches from the mouth, a little off to the side, to reduce popping sounds.",
        "Shure's guide for meeting mics suggests about 4 to 12 inches for handheld mics and about 8 to 16 inches for gooseneck mics, speaking in a clear natural voice.",
        "Different mics need different distances. A test recording tells you more than any rule."
      ] },
    { h: "The room", p: [
        "Soft rooms sound better. Curtains, carpets, couches, and closets full of clothes absorb echo.",
        "Turn off fans, fridges, or noisy devices if you can."
      ] },
    { h: "Sounding strong", p: [
        "Strength comes from clarity, pace, and emphasis, not volume.",
        "Slow down a little. Pause before key points. Stress the one or two words that matter most in each sentence.",
      ] },
    { h: "Words you could use", p: [
        "\"Can we do a quick sound check?\"",
        "\"Could you repeat the question?\"",
        "\"Let me come back to that.\""
      ] },
    { h: "When the first approach doesn't work", p: [
        "If you sound too quiet, move the mic closer before speaking louder.",
        "If you sound boomy or popping, move the mic slightly to the side.",
        "If nerves are strong, see the Speak Clearly, Even When Nervous guide."
      ] },
    { h: "Voice care", p: [
        "If hoarseness lasts more than two weeks, see a doctor or speech-language pathologist.",
        "Rest your voice after long sessions."
      ] }
  ],
  avoid: [
    "Don't shout into the mic.",
    "Don't put your mouth right on the mic.",
    "Don't skip the sound check."
  ],
  shortcut: "Quiet soft room. Mic a hand's width away, off to the side. Test, play back, then speak clearly, not loudly.",
  sources: [NPR_EAR, NPR_DIY, SHURE, NIDCD_CARE],
  rel: [["voiceheard", "Be Heard Without Shouting"], ["speakease", "Speak Clearly, Even When Nervous"]],
  m: { head: ["anxious"], kw: ["radio", "interview", "podcast", "microphone", "presentation", "recording", "voice", "media"] } });

// ---------- Driving ----------

G({ id: "driveturn", grp: "adult", title: "Waiting to Turn With Limited Visibility", short: "A turn lane doesn't promise a clear view or a safe gap", mins: 10, e: 2,
  voice: "If you can't see, you can't judge the gap. Wait, creep, or choose another way. Being slow is allowed.",
  callouts: ["Your car waits in the turn lane, wheels pointed straight ahead.", "A big truck across the intersection, which can hide cars behind it.", "Oncoming traffic you have to yield to.", "A solid green light: you may turn, but only after oncoming traffic clears."],
  steps: [
    "Signal early and move into the left-turn lane, or the far-left lane in your direction.",
    "While you wait, keep your wheels pointed straight. If you're hit from behind with wheels turned, you could be pushed into oncoming traffic.",
    "Yield to oncoming traffic going straight. On a solid green or a flashing yellow arrow, oncoming traffic has the right of way.",
    "If a vehicle in the opposite turn lane blocks your view, don't guess what's behind it. Wait for it to move or for a clear look.",
    "If it's safe, ease forward a little to see past the blockage, without crossing into the oncoming lane.",
    "Turn only when you can actually see a clear gap. Finish braking before you turn the wheel.",
    "If it still doesn't feel safe, skip it. Go straight and turn somewhere easier, or plan a route with a protected arrow or right turns.",
    OPT
  ],
  more: [
    { h: "Why a blocked view is a big deal", p: [
        "To turn safely, you need to see far enough down the road to judge how fast oncoming cars are coming. Road designers call this sight distance. TxDOT's design manual explains it.",
        "Ontario's driver handbook warns that when vehicles wait opposite you in a turn lane, it may be hard to see oncoming traffic, and to go only when you're sure the way is clear.",
        "A big truck or SUV can hide a car or motorcycle completely. Fast traffic, curves, hills, glare, rain, and night all make gaps harder to judge."
      ] },
    { h: "Before you drive", p: [
        "If a turn is often hard, plan around it. Choose intersections with a green arrow or traffic light.",
        "Three right turns, or a turn at the next light and a U-turn where legal, can replace a hard left turn.",
        "Map apps often have a setting or a route option that avoids some left turns. Set it up before you leave, never while driving."
      ] },
    { h: "Talking to yourself or a passenger", p: [
        "\"I can't see past the truck. I'm waiting.\"",
        "To a passenger: \"Please don't tell me when to go. I'll go when I can see.\"",
        "If a passenger offers to help watch, they can tell you what they see, but you still decide."
      ] },
    { h: "When the first approach doesn't work", p: [
        "If drivers behind you honk, keep waiting. A honk doesn't make the gap safe.",
        "If you've already moved into the intersection on a green and the light turns yellow or red, finish the turn carefully once oncoming traffic stops. Check your state's rules, since they vary.",
        "If you often feel stuck at the same place, change the route for good."
      ] },
    { h: "Limits and when to get help", p: [
        "Signs and local laws come first. This guide doesn't replace your state's driver handbook.",
        "If vision, reaction time, numbness, fatigue, or a medicine makes driving feel harder, talk to your doctor. A driving rehabilitation specialist can test driving skills and suggest changes."
      ] }
  ],
  avoid: [
    "Don't turn your wheels while you wait.",
    "Don't turn without seeing a clear gap.",
    "Don't let honking or a passenger rush you.",
    "Don't adjust a map or phone while driving."
  ],
  shortcut: "Wheels straight. Yield to oncoming traffic. If you can't see, wait, ease forward, or choose another route.",
  sources: [TX_HB, MTO_TURN, TXDOT_SIGHT],
  rel: [["drivebad", "Difficult Driving Conditions"], ["safecar", "Car Safety Habits"]],
  m: { head: [], kw: ["left turn", "turn lane", "visibility", "blind", "intersection", "driving", "drive", "car"] } });

G({ id: "drivebad", grp: "adult", title: "Difficult Driving Conditions", short: "Prepare before you drive. Never use Spare Brain while moving", mins: 10, e: 2,
  voice: "Floods, trucks, bad weather, and drowsiness all call for the same moves: slow down, add space, or don't go.",
  callouts: ["Flooded road ahead: turn around.", "A truck coming the other way: keep to the right side of your lane and hold the wheel firmly. Its wind pushes cars away from it.", "Taillights glowing in rain. Switch your headlights fully on, not just daytime running lights, so cars behind can see you.", "A safe rest stop for a break when drowsy."],
  steps: [
    "Before you leave, check the weather and road conditions. Read this guide before the trip, never while driving.",
    "If it's bad, wait, change the route, or don't go. Canceling is a real option.",
    "Drive to conditions. Slow down below the speed limit if rain, fog, ice, or traffic call for it, and leave more space.",
    "Never drive into water on the road or around a barrier. Turn around.",
    "Give trucks room. Don't cut in front of them, and don't stay where you can't see the driver in their mirror.",
    "If you start feeling drowsy, pull over somewhere safe. Coffee alone isn't enough.",
    "Keep your phone and Spare Brain out of your hands while the car is moving.",
    OPT
  ],
  more: [
    { h: "Flooded roads", p: [
        "The National Weather Service says more than half of flood-related drownings happen when a vehicle is driven into flood water.",
        "About 12 inches of rushing water can carry away most cars, and 2 feet can carry away SUVs and trucks. The road under the water may be washed out.",
        "It's hardest to judge at night. If you can't tell how deep it is, turn around."
      ] },
    { h: "Big trucks", p: [
        "TxDOT and the FMCSA say: if you can't see the driver in the truck's mirror, the driver can't see you.",
        "Trucks have large blind spots on all four sides and need more distance to stop.",
        "When you pass, leave plenty of room before moving back in front. TxDOT suggests at least four car lengths."
      ] },
    { h: "Drowsy driving", p: [
        "Warning signs include yawning, heavy eyes, drifting from your lane, or hitting the rumble strip. TxDOT and NHTSA list these.",
        "NHTSA says drowsy-driving crashes happen most often between midnight and 6 a.m. and in the late afternoon.",
        "NHTSA says coffee alone isn't always enough. A short nap at a safe rest stop helps, but only for a while. The real fix is sleep.",
        "Some medicines cause drowsiness. Check the labels and ask your pharmacist."
      ] },
    { h: "Rain, fog, and ice", p: [
        "TxDOT says to drive to conditions, which can mean well below the posted speed.",
        "Turn on headlights, leave extra following distance, and brake gently.",
        "If you can't see, pull well off the road somewhere safe and wait."
      ] },
    { h: "Words you could use", p: [
        "\"The road's flooded. We're going another way.\"",
        "\"I'm getting sleepy. I'm pulling over at the next rest stop.\"",
        "\"I'm not driving in this. Can we go later, or can someone else drive?\""
      ] },
    { h: "Limits and when to get help", p: [
        "If a health condition or medicine affects your alertness, vision, or reaction time, talk to your doctor about driving.",
        "In danger, call 911."
      ] }
  ],
  avoid: [
    "Don't drive into water on the road or around a barrier.",
    "Don't drive drowsy.",
    "Don't cut in front of trucks.",
    "Don't use your phone or Spare Brain while driving."
  ],
  shortcut: "Check before you go. Drive to conditions with more space. Turn around at water. Give trucks room. Pull over if drowsy.",
  sources: [NWS_TADD, TXDOT_HWY, FMCSA_TRUCK, NHTSA_DROWSY, ["Texas DPS Driver Handbook (meeting a truck from the opposite direction)", "https://www.dps.texas.gov/internetforms/Forms/DL-7.pdf"], ["NY DMV Driver's Manual: Special driving conditions (headlights in rain)", "https://dmv.ny.gov/new-york-state-drivers-manual-and-practice-tests/chapter-10-special-driving-conditions"]],
  rel: [["flood", "Flooded Road: Turn Around"], ["trailflood", "Flash Floods & Creek Crossings"], ["driveturn", "Waiting to Turn With Limited Visibility"]],
  m: { head: [], kw: ["driving", "drive", "weather", "rain", "fog", "ice", "flood", "truck", "highway", "car"] } });
})();
