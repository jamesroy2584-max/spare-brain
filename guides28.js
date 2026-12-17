/* Spare Brain field guides, part 28 (v320): cancer awareness, grp "isit".
   Three short guides: a change worth getting checked, home stool screening, and getting checked when care is hard to reach.
   Built from NCI, CDC, and HRSA patient pages. Sources checked December 17, 2026.
   Not clinician-reviewed. Not medical advice, and not a diagnosis tool. No quiz, risk score, tracking, or reminders. */
(() => {
const CHK = " (checked Dec 17, 2026)";
const NCISYM = ["National Cancer Institute: Symptoms of cancer" + CHK, "https://www.cancer.gov/about-cancer/diagnosis-staging/symptoms"];
const NCICRC = ["National Cancer Institute: Screening tests for colorectal cancer" + CHK, "https://www.cancer.gov/types/colorectal/screening-fact-sheet"];
const CDCCRC = ["CDC: Screening for colorectal cancer (who, when, and which test)" + CHK, "https://www.cdc.gov/colorectal-cancer/screening/index.html"];
const CDCNB = ["CDC: Breast and cervical cancer screening help for women with low incomes" + CHK, "https://www.cdc.gov/breast-cervical-cancer-screening/about/index.html"];
const HRSA = ["HRSA: Find a community health center" + CHK, "https://findahealthcenter.hrsa.gov/"];
const HRSAWHAT = ["HRSA: What is a health center?" + CHK, "https://bphc.hrsa.gov/about-health-center-program/what-health-center"];
const NACCHO = ["NACCHO: Directory of local health departments" + CHK, "https://www.naccho.org/membership/lhd-directory"];
const NOTE = "Not medical advice, and not a diagnosis. This guide can't tell you whether something is cancer. Only a clinician can check.";
const P = (o) => ({ kw: o.kw || [] });
window.GUIDES.push(
{
  id: "isitchange", grp: "isit", title: "A Change Worth Getting Checked", short: "New, unexplained, or getting worse? Get it looked at", mins: 3, e: 1,
  rel: [["isitaccess", "What to say when you call"], ["isitmole", "Does this mole look bad?"], ["isitscreen", "Screening at home"]],
  voice: "Most changes are not cancer. But a new change that sticks around or gets worse deserves a look.",
  callouts: ["Notice a change: new, unexplained, lasting, or worse.", "Compare it to your usual, not to perfect.", "Call a clinic. Say what changed and when.", "Ask how soon you should be seen."],
  steps: [
    "Most symptoms come from something other than cancer, like an illness, an injury, or a harmless growth.",
    "Still, a change that is new, unexplained, lasting, or getting worse deserves a check. Cancer often doesn't hurt, so don't wait for pain.",
    "Examples: a new lump or swelling anywhere, like the neck, armpit, belly, or groin. Bleeding or bruising with no known reason, including blood in pee or poop.",
    "More examples: a skin spot that is new or changing, or a sore that won't heal. Bowel habits that change and stay changed. A cough or hoarse voice that won't go away. Trouble swallowing. Weight loss you can't explain.",
    "These are examples, not a full checklist. If a change feels new and wrong for your body, that's reason enough to ask.",
    "Living with a long-term illness? Compare to your usual. A change from your normal, or a symptom that doesn't fit your condition, is worth mentioning.",
    "Next step: call or message a clinic. Say what changed, when it started, and whether it's getting worse. Then ask: how soon should I be seen?",
    "Don't sit on these: a new lump, bleeding you can't explain, or trouble swallowing. Contact a clinic now. Don't wait a couple of weeks to see if it passes.",
    "Severe bleeding, or bad trouble breathing: call 911 or your local emergency number.",
    "You don't need a diary or a written record first. What you remember is enough. The guide Getting Checked When Care Is Hard to Reach has a message you can copy.",
    "Skin spots: the mole guide shows what to look for. A photo can help you notice change, but a photo or an app can't rule out cancer. A clinician needs to look.",
    NOTE
  ],
  shortcut: "New, unexplained, lasting, or getting worse? Call a clinic. Say what changed, when it started, and if it's worse. Ask how soon to be seen. New lump, unexplained bleeding, or trouble swallowing: call now.",
  avoid: ["Don't wait for pain. Cancer often doesn't hurt.", "Don't use a home test or a photo to talk yourself out of a check.", "Don't brush off a change because you already have a long-term illness. Mention it.", "Don't wait to write a log first. Call with what you know."],
  sources: [NCISYM],
  m: P({ kw: ["cancer", "is it cancer", "cancer signs", "cancer symptoms", "lump", "new lump", "swelling", "swollen gland", "unexplained bleeding", "sore that won't heal", "hoarse", "hoarseness", "cough won't go away", "trouble swallowing", "weight loss", "unexplained weight loss"] })
},
{
  id: "isitscreen", grp: "isit", title: "Cancer Screening: What Can Happen at Home?", short: "Home stool tests like FIT, and what the results mean", mins: 3, e: 1,
  rel: [["isitchange", "I have a symptom"], ["isitdue", "Checkups you might be due for"], ["isitaccess", "Help with cost and access"]],
  voice: "Screening is for people who feel fine. If something has changed, that needs a check, not a home kit.",
  callouts: ["Screening is for people with no symptoms.", "Home stool kit: you collect a small sample.", "You send it back. A lab tests it.", "Get the result and ask what's next."],
  steps: [
    "Screening looks for cancer in people with no symptoms. Have a symptom, like blood in your poop or a bowel change that won't go away? That needs a check, not a screening kit. See A Change Worth Getting Checked.",
    "Some colon cancer screening can start at home. A stool test, like FIT (fecal immunochemical test), checks poop for tiny amounts of blood you can't see.",
    "How it works: a clinic gives you a kit. You collect a small sample at home and send it back. A lab does the test.",
    "It's only for eligible people. Your age, your health history, past results, and conditions like inflammatory bowel disease can change whether a home test fits you.",
    "Positive does not mean cancer. It means you need a colonoscopy to find out why. Blood can come from other things, like hemorrhoids.",
    "Negative does not rule out cancer. It also doesn't explain any symptoms you have.",
    "Follow the kit's instructions exactly. Home stool tests need repeating. Ask your clinic how often, and follow that schedule.",
    "Ask your clinic: \"Is home stool screening appropriate for me, and how would follow-up be arranged?\"",
    "Ask about cost too, including the colonoscopy if a result is positive.",
    "Don't stop or change any medicine for a test unless a professional tells you to.",
    "Who should screen and when: the CDC and NCI pages in Sources have current guidance. Your clinician decides what fits you.",
    NOTE
  ],
  shortcut: "Home stool tests are screening for people with no symptoms. Positive: you need a colonoscopy. Negative: doesn't rule out cancer. Ask if it fits you and how follow-up works.",
  avoid: ["Don't use a home kit to check a symptom. Get the symptom looked at.", "Don't treat a negative result as an all-clear.", "Don't skip the colonoscopy after a positive result.", "Don't change any medicine for a test unless a professional says to."],
  sources: [CDCCRC, NCICRC],
  m: P({ kw: ["stool test", "fit test", "fit kit", "home stool test", "poop test", "colon screening", "colorectal screening", "home cancer test", "cancer screening", "colon cancer test"] })
},
{
  id: "isitaccess", grp: "isit", title: "Getting Checked When Care Is Hard to Reach", short: "Low-cost clinics, help with costs and rides, and what to say", mins: 3, e: 1,
  rel: [["isitchange", "A change worth getting checked"], ["isitscreen", "Screening at home"]],
  copy: "I have a new change: ___. It started ___. It is getting worse / staying the same / coming and going. My access needs are ___. How soon should I be seen? Is financial or transport help available?\nWhen and how will I get results? Who do I contact if I hear nothing? What happens if a result is abnormal?",
  voice: "You don't have to sort out money, rides, and paperwork first. Reach out, say what changed, and ask what help exists.",
  callouts: ["Call or message a clinic.", "Ask about rides.", "Ask about costs, including follow-up.", "Ask how you'll get results."],
  steps: [
    "Start with a community health center (U.S.). They adjust fees based on income and family size, and serve people even if they can't pay. Find one with the HRSA link in Sources.",
    "Your local health department may offer screenings, or know who does. Search your county or city name plus \"health department\".",
    "Breast and cervical screening (U.S.): a CDC program helps women with low incomes who don't have enough insurance get screening and follow-up tests. Rules differ by state.",
    "Eligibility varies. Help may be low-cost, not free. Ask what applies to you.",
    "Ask about cost: the visit, the tests, and any follow-up if a result is abnormal. Ask if financial help is available.",
    "Ask about access: help with rides, accessible exam tables and scales, an interpreter or sign language, written or captioned information, extra time, and help booking.",
    "Phone or video visits can help you get started and set up care. Some checks still need someone to look in person.",
    "Copy the message below, fill in the blanks, and send it or read it out. It also asks when you'll get results and who to contact if you hear nothing.",
    "You don't need a detailed symptom record first. Fill in what you know and send it.",
    NOTE
  ],
  shortcut: "Community health center or local health department first. Ask about cost, follow-up, rides, and access needs. Copy the message, fill in the blanks, send it.",
  avoid: ["Don't wait until you have money, a ride, and paperwork lined up. Ask first. Help may exist.", "Don't assume care is free. Ask what it costs, including follow-up.", "Don't assume no news means good news. Ask who to contact if you hear nothing."],
  sources: [HRSA, HRSAWHAT, NACCHO, CDCNB],
  m: P({ kw: ["can't afford doctor", "low cost clinic", "free clinic", "health center", "no insurance", "cheap screening", "free mammogram", "free pap", "ride to doctor", "transport to doctor", "health department"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
