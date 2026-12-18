/* Spare Brain field guides, part 31 (v324): Sing with more ease ("singease") and Speak clearly, even when nervous ("speakease").
   For everyone: beginners, experienced singers, and people with disability, fatigue, or anxiety. No personal examples.
   Not coaching, diagnosis, or voice therapy. Sources checked Dec 17, 2026. */
(() => {
const NIDCD_CARE = ["NIDCD (U.S. National Institutes of Health): Taking care of your voice", "https://www.nidcd.nih.gov/health/taking-care-your-voice"];
const NIDCD_HOARSE = ["NIDCD: Hoarseness, including when to see a doctor and sudden voice loss", "https://www.nidcd.nih.gov/health/hoarseness"];
const UTSW = ["UT Southwestern Medical Center: Voice care, fact and fiction (whispering)", "https://utswmed.org/medblog/vocal-cords-care-qa/"];
const NIX = ["NATS Journal of Singing: John Nix, \"Shaken, Not Stirred\" (vibrato and non-vibrato singing), summary", "https://www.nats.org/cgi/page.cgi/5/_articles.html/Pedagogy/Shaken_Not_Stirred_Practical_Ideas_for_Addressing_Vibrato_and_Nonvibrato_Singing_in_the_Studio_and_the_Choral_Rehearsal"];
const MEYER = ["NATS Journal of Singing: Meyer, Nix and Okerlund, \"Practical Science in the Studio, Part 3\" (PDF)", "https://www.nats.org/_Library/JOS_On_Point/JOS_077_5_2021_633.pdf"];
const NHS_SOC = ["NHS: Social anxiety, including breaking hard situations into smaller parts", "https://www.nhs.uk/mental-health/conditions/social-anxiety/"];
const NOTE = "This is general information, not singing lessons, a diagnosis, or voice therapy.";
const CHECK = "Sources checked Dec 17, 2026. This is general information. If your voice is giving you trouble, a clinician who can examine you comes first.";

/* Shared voice-care box. Shown open on both guides. */
const VCARE = [
  "Don't sing or speak through pain, strain, hoarseness, or unusual tiredness in your voice. Stop and rest.",
  "Rest your voice when you're sick. Whispering is not a safe way around it. It can strain the voice too.",
  "Breaks, sips of water you find comfortable, and air that isn't too dry may help. There's no set amount of water for everyone. Don't change any medicine without your prescriber.",
  "Hoarse for more than three weeks? See a doctor. Go sooner if it hurts to speak or swallow, you cough up blood, you feel a lump in your neck, or your voice is gone for more than a few days.",
  "Lost your voice suddenly while shouting or singing hard? Stop using your voice and get checked soon.",
  "Trouble breathing is an emergency. Call 911 (U.S.) or your local emergency number."
];
const WHO = [
  "Trouble that keeps going or keeps coming back: start with a doctor or an ear, nose, and throat doctor (ENT).",
  "Getting a voice working well again after a problem: a speech-language pathologist (SLP) who works with voices.",
  "Style and artistic skill: a singing teacher who can hear you in person or on a live call.",
  "Each one does a different job. A teacher doesn't diagnose, and an app can't hear you."
];

window.GUIDES.push({
  id: "singease", grp: "make", title: "Sing with More Ease", short: "Easy notes, keys that fit, vibrato explained, and when to rest", mins: 10, e: 1,
  voice: "Sing a little, where it feels easy. Rest whenever you want. Nobody is grading this.",
  callouts: ["Water nearby, sipped when you like.", "A reference note to match. One is in this guide.", "Words to speak in rhythm first.", "Sit or stand, whatever is comfortable today."],
  steps: [
    "Pick a comfortable position. Sitting is fine. Lying back is fine. There's no correct posture to force.",
    "Breathe in normally. You don't need a huge breath, and don't hold it.",
    "Play one easy middle note. Gently hum it, then sing it on an easy vowel. If it doesn't match, that's fine. Try a note nearby.",
    "Sing one short phrase on that note or close to it. Stop before your air runs low.",
    "If a song feels too high or too low, change the key. A key that fits you is not cheating.",
    "Stop when you want. Five minutes counts. So does one phrase. There's no daily amount.",
    NOTE
  ],
  tone: true,
  more: [
    { h: "Ways to practice", p: [
        "Pick one. Skip any that don't feel good.",
        "One note: play a comfortable note, hum it, sing it, then try a short phrase. If a note is hard, move on. Don't keep chasing it.",
        "Hum into a vowel: start with an easy hum, then open your mouth into a vowel like \"oo\" or \"ah\". Let it sound like you. Don't copy someone else's voice or force a tone.",
        "Speak, then sing: speak the words in rhythm first. Then sing them, a few words at a time.",
        "Change the key: most music apps, karaoke tracks, and printed music can be moved up or down. Try a few until the song sits easily."
      ] },
    { h: "Range and tessitura", p: [
        "Range is every note you can reach, from lowest to highest, including notes that take a lot of effort.",
        "Tessitura (tess-ih-TOO-rah) is where a song mostly sits. That's the part that tires you or doesn't.",
        "A song can stay inside your range and still wear you out, because it keeps sitting near the top or bottom.",
        "Look for keys where most of the song feels comfortable. Chasing your highest or lowest note isn't the goal.",
        "Your voice can be different on different days. Tired, sick, or on new medicine? A lower key may suit you better that day.",
        "You don't need a voice-type label to sing. Labels like soprano or baritone don't come from your gender or how you look. A teacher who hears you over time can help, if you want one."
      ] },
    { h: "Vibrato", p: [
        "Vibrato is a regular, gentle wave in pitch around a held note. The note stays the same note. It just moves a little around it.",
        "It isn't a trill. A trill switches back and forth between two separate notes.",
        "It also isn't pulsing louder and softer on purpose. That's a different effect.",
        "Styles use different amounts. Classical singing often uses a lot. Some folk, early music, choir, and pop styles use little or none. Straight tone (no vibrato) is not automatically unhealthy.",
        "Vibrato is not a score for talent or vocal health. Teachers disagree about how to work on it, and that's normal.",
        "When vibrato shows up, it usually comes from easy coordination, not from forcing it. \"Just relax\" or \"more support\" alone rarely explain how. Nobody can promise it will show up quickly."
      ], ckh: "If you want to explore it", ck: [
        "Pick a comfortable middle note.",
        "Take an ordinary breath.",
        "Start with an easy hum.",
        "Open into \"oo\" for a short time.",
        "Finish before your air runs low.",
        "Notice whether it felt easy. You don't need a wobble. Stop if anything feels uncomfortable."
      ] },
    { h: "Vibrato: questions to notice, and what not to do", p: [
        "Some questions to notice, with no right answer:",
        "Does vibrato show up sometimes on its own?",
        "Only on certain notes, or only when you're loud or soft?",
        "Does it go away when you try hard to control the note?",
        "Don't shake your jaw. Don't pump your belly. Don't press or move your throat with your hand. Don't shake the pitch to a metronome click. Those make a wobbling sound, but they are not vibrato, and they can add strain.",
        "There's no set speed, width, or timeline you should reach. An app can't hear you and can't tell what's going on.",
        "If you feel stuck, or something feels off, a qualified singing teacher who can hear you is the next step. For pain or hoarseness, see a doctor first."
      ] },
    { h: "Classical singing: a short introduction", p: [
        "Optional. Use what's useful.",
        "Legato means smooth and connected. Notes flow into each other without bumps.",
        "Clear vowels and clear words help people understand you, even in a big room.",
        "Pick phrase lengths you can manage. It's fine to add a breath where the music doesn't mark one.",
        "Pick keys that suit your voice. Many classical songs are printed in high, medium, and low keys.",
        "Don't force a darker sound, more volume, vibrato, or more range to sound \"classical\".",
        "Registration means how the voice shifts between lighter and heavier ways of making sound across its range. The passaggio (pah-SAH-jo) is the area where that shift happens. Work on these, and on opera, is best done with a teacher who hears you over time."
      ] },
    { h: "Who helps with what", p: WHO }
  ],
  vcare: VCARE,
  avoid: [
    "Don't push through pain, strain, or hoarseness.",
    "Don't take a maximum breath or hold your breath to sing.",
    "Don't force a posture, a darker tone, or more volume.",
    "Don't shake your jaw, pump your belly, or move your throat by hand to make vibrato.",
    "Don't keep chasing a note that isn't there today.",
    "Don't use a reference note or app as a test of how healthy your voice is."
  ],
  shortcut: "Sit comfortably. Play one easy note. Hum it, then sing a short phrase. Change the key if a song is too high or low. Stop whenever you like.",
  sources: [NIDCD_CARE, NIDCD_HOARSE, UTSW, NIX, MEYER],
  checked: "Dec 17, 2026", checkNote: CHECK,
  rel: [["speakease", "Speak Clearly, Even When Nervous"], ["anxious", "Anxious: 5-4-3-2-1 Grounding"]],
  m: { head: ["bored", "anxious"], loc: ["home"], who: ["alone", "family"], kw: ["sing", "singing", "singer", "voice", "vocal", "vibrato", "hum", "humming", "choir", "karaoke", "song", "songs", "key", "range", "tessitura", "classical", "opera", "pitch", "note", "hoarse", "hoarseness", "voice care"] }
});

window.GUIDES.push({
  id: "speakease", grp: "social", title: "Speak Clearly, Even When Nervous", short: "One message, three points, a pause, and ways that don't need standing up", mins: 10, e: 2,
  voice: "You only need one clear message. Short is fine. Sitting is fine. Notes are fine.",
  callouts: ["Notes on a card. Reading from them is allowed.", "A microphone, so you don't have to push your voice.", "Water nearby.", "Close the window or door to cut background noise."],
  steps: [
    "Decide the one thing you want people to know or do. Write it in one sentence.",
    "Write an opening sentence, then up to three short points. That's the whole plan.",
    "Practice a piece you can handle. Say just the opening out loud, once. Add more only if you want to.",
    "When you speak, pause between points. Take a breath that feels comfortable. Pauses sound calmer than you think.",
    "Check people can hear you. Ask \"Can everyone hear me?\" Cut background noise or use a microphone instead of pushing your voice louder.",
    "Sitting, reading from notes, asking for more time to answer, or sending a recording or a written message are all real ways to take part.",
    NOTE
  ],
  more: [
    { h: "A simple plan for what to say", p: [
        "Works for meetings, doctor visits, introductions, phone calls, and talks.",
        "One message: what should they remember or do?",
        "Opening: one sentence that says why you're speaking. For example: \"I want to ask about my test results.\"",
        "Three points at most. Fewer is fine.",
        "An ending: say your message again, or ask your question."
      ], ckh: "Fill in the blanks", ck: [
        "My one message: ...",
        "I'll open with: ...",
        "Point 1: ...",
        "Point 2: ...",
        "Point 3 (optional): ...",
        "I'll finish with: ..."
      ] },
    { h: "Practice in small pieces", p: [
        "Breaking a hard situation into smaller parts can help. Work on one part until it feels a bit easier, then add the next if you want.",
        "Some small steps, in any order you choose: say your opening alone, say it to a pet or a recording you delete, say it to one person you trust, ask one question in a meeting.",
        "You choose the steps and the pace. Skipping a step or stopping is fine.",
        "Nerves may still show up. That doesn't mean you did it wrong. This is about getting your message across, not about feeling no fear."
      ] },
    { h: "Ways to take part that count", p: [
        "Sitting down to speak.",
        "Reading from notes or your phone.",
        "Asking for a moment to think, or for the question again.",
        "Asking for questions in writing, or for time to answer later.",
        "Sending a recording, a written statement, or a message in the chat instead.",
        "You don't have to make eye contact, stand, memorize, or act like someone you're not. Look wherever helps you think."
      ] },
    { h: "If you need words for it", p: [
        "\"I'm going to read from my notes.\"",
        "\"Can I have a moment to think about that?\"",
        "\"I'd like to answer that in writing after the meeting.\"",
        "\"I'll stay seated, if that's OK.\"",
        "\"Could you say the question again?\""
      ] },
    { h: "When to get more help", p: [
        "Lots of people feel nervous speaking. That's common and not a problem on its own.",
        "If fear of speaking or of social situations is strong, lasts, or gets in the way of work, school, health care, or relationships, it's worth talking to a doctor. Talking therapies can help.",
        "The Anxious: 5-4-3-2-1 Grounding guide has steps for the nervous moment itself."
      ] },
    { h: "Who helps with what", p: WHO }
  ],
  vcare: VCARE,
  avoid: [
    "Don't force your voice louder over noise. Lower the noise or use a microphone.",
    "Don't feel you have to stand, memorize, or make eye contact.",
    "Don't plan to say everything. One message is enough.",
    "Don't speak through pain or hoarseness."
  ],
  shortcut: "One message. An opening and up to three points. Practice just the opening. Pause and breathe between points. Use notes, sit, or send it in writing if that works better.",
  sources: [NHS_SOC, NIDCD_CARE, NIDCD_HOARSE, UTSW],
  checked: "Dec 17, 2026", checkNote: CHECK,
  rel: [["singease", "Sing with More Ease"], ["anxious", "Anxious: 5-4-3-2-1 Grounding"], ["smalltalk", "Small Talk Cheat Codes"], ["hardboss", "Hard Talk with Your Boss"]],
  m: { head: ["anxious", "overwhelmed"], loc: ["work", "out"], who: ["work", "strangers"], kw: ["speak", "speaking", "speech", "public speaking", "presentation", "present", "talk", "nervous", "nerves", "meeting", "introduction", "introduce myself", "appointment", "voice", "stage fright", "microphone"] }
});
})();
