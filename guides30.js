/* Spare Brain field guides, part 30 (v322): When Family Won't Plan Ahead ("famplan").
   For anyone facing resistance to planning for illness, care, housing, or death: partners, chosen family,
   caregivers, dependent adults, parents, and children. No personal examples.
   Not legal, financial, or medical advice. Names and rules vary by place. Sources checked Dec 17, 2026. */
(() => {
const NIA_LIST = ["National Institute on Aging: Getting your affairs in order checklist", "https://www.nia.nih.gov/health/advance-care-planning/getting-your-affairs-order-checklist-documents-prepare-future"];
const FCA = ["Family Caregiver Alliance: Personal care agreements", "https://www.caregiver.org/resource/personal-care-agreements/"];
const TXLH = ["Texas Law Help: Planning who gets your property (Texas example, not nationwide law)", "https://texaslawhelp.org/article/estate-planning-planning-who-gets-your-property"];
const LAWHELP = ["LawHelp.org: Find free legal aid by U.S. state", "https://www.lawhelp.org/find-help"];
const ABA = ["American Bar Association: Lawyer referral services", "https://www.americanbar.org/groups/lawyer_referral/"];
const ELDER = ["Eldercare Locator: Local aging and disability services (U.S.)", "https://eldercare.acl.gov/home"];
const NAPSA = ["NAPSA: Adult Protective Services in your area (U.S.)", "https://www.napsa-now.org/help-in-your-area/"];
const NOTE = "Not legal, financial, or medical advice. Names and rules for these papers change from place to place. In danger right now? Call 911 (U.S.) or your local emergency number.";

window.GUIDES.push({
  id: "famplan", grp: "paper", title: "When Family Won't Plan Ahead", short: "Small steps, three kinds of plans, and protecting your own housing and care", mins: 15, e: 2,
  voice: "You cannot make someone plan. You can offer a small next step, learn where things stand, and protect your own needs.",
  callouts: ["Write down what's confirmed, and what's only been said.", "The medical plan: wishes, and who speaks for them.", "Money, property, and where people will live.", "Everyone this affects, including you."],
  steps: [
    "Planning is useful while someone is healthy. It doesn't mean anyone expects death or a loss of independence soon. You can say that out loud.",
    "Start small. Offer one topic, not a family meeting. For example: \"Who would you want speaking for you if you couldn't?\" Ask if now is a good time. A short talk, or a talk with an adviser they pick, both count.",
    "Keep three plans apart: the medical plan, the money and legal plan, and the practical plan for housing, care, pets, and anyone who depends on them. One \"no\" doesn't have to block all three.",
    "If you live in their home or give care, ask about that on its own: \"You decide who inherits. I need clarity about our living arrangement if you move, need more care, die, or transfer the home.\"",
    "If they still refuse, plan for yourself. Separate what's written down from what's only been said. Keep your own records. Decide what care and money you can keep giving. Get your own advice without waiting for them to agree.",
    "For help, use local legal aid, a lawyer referral service, or aging and disability services. If someone is being hurt or exploited, contact Adult Protective Services or similar local help. In danger right now, call emergency services.",
    NOTE
  ],
  more: [
    { h: "Start small and leave them in charge", p: [
        "Offer one topic at a time. Some openers:",
        "\"Who would you want speaking for you if you couldn't?\"",
        "\"Where would someone find the important papers?\"",
        "\"What happens to the people living here if things change?\"",
        "Ask permission first. Offer a short talk, or a meeting with an independent adviser they choose.",
        "Use plain words. Write it down if that helps. Give time to think it over. A \"not now\" isn't a \"never.\"",
        "Being older, being disabled, being stubborn, or disagreeing with you doesn't mean a person can't make their own decisions.",
        "No pressure to sign, no going through their things, and no secret access to accounts. Those can hurt the relationship and can be illegal.",
        "If the talk turns unsafe, with threats, rage, or fear, stop. Get independent support before you try again."
      ] },
    { h: "Three separate plans", p: [
        "Medical plan: what matters to them, treatment wishes, who decides if they can't, a backup person, and permission for doctors to talk with named people.",
        "Permission for doctors to share information (a release) is not the same as permission to make decisions.",
        "Money and legal plan: who can act for them during life, and who handles property after death.",
        "Practical plan: where people live, who gives care, who pays which costs, pets and dependents, and what happens during a hospital stay, a move, or a death."
      ], ckh: "What the papers are", ck: [
        "Will: directions for what happens to property after death.",
        "Financial power of attorney: lets a named person handle certain money matters during life. When it starts and what it covers depend on the paper and local law.",
        "Health care proxy or medical power of attorney: lets a named person make medical decisions when the law allows it. It is not control over a person who can still decide for themselves.",
        "Advance directive: written wishes about future treatment.",
        "Deeds, how property is owned, and beneficiary forms on accounts can pass things outside a will. A will doesn't control every asset.",
        "Names and rules vary by place. There's no single form that works everywhere. The Important Papers guide has more."
      ] },
    { h: "Protect housing and care arrangements", p: [
        "Keep two questions apart: \"Who inherits?\" and \"Where can I live?\" The first is their decision. The second affects your life now.",
        "To say: \"You decide who inherits. I need clarity about our living arrangement if you move, need more care, die, or transfer the home.\"",
        "Ask a local adviser about written terms for living there: who pays which costs, who handles repairs, how much notice and time to move, and future care duties.",
        "Giving care, paying bills, living in the home, or a spoken promise doesn't automatically make you an owner, an heir, or owed money back. Your rights depend on the facts and local law.",
        "Their refusal to plan also doesn't mean you have no rights. Ask a local adviser about your situation.",
        "A care agreement can spell out duties, pay, expenses, breaks for the caregiver, a backup, and how to change or end it. Set it up going forward and have it reviewed by a professional. Don't try to backdate pay for care already given.",
        "Gifts of property, putting names on a deed, and paying a caregiver can affect taxes, benefits, debts, and eligibility for long-term care help. Get advice before you do any of them. Don't do a deed or trust yourself to \"protect\" a home.",
        "When people's interests may clash, each person should get their own independent advice."
      ] },
    { h: "If they still refuse", p: [
        "You can plan your own side without their agreement. Use what helps. None of this is required.",
        "There's a message to copy in this guide if you want words for it."
      ], ck: [
        "Sort what's in writing from what's only been said, and from what nobody knows.",
        "Keep your own agreements, receipts, and a simple record of what you've paid or done.",
        "Decide how much care and money you can keep giving without wearing out.",
        "Get your own housing or legal advice now. You don't need their OK.",
        "Sketch a fallback: where you could live, rough moving costs, who to call, and what to take."
      ] },
    { h: "Help and safety", p: [
        "Free or low-cost legal help: local legal aid, or a lawyer referral service through your state or local bar.",
        "Aging and disability services can explain local care options and benefits.",
        "A neutral mediator can help some families talk. Mediation isn't right where there's abuse, threats, or control.",
        "If you think someone is being abused, neglected, or financially exploited, contact Adult Protective Services or similar local help.",
        "In immediate danger, call 911 (U.S.) or your local emergency number.",
        "A decision about who inherits that you don't like isn't abuse. It's their decision to make."
      ] }
  ],
  copy: "I respect that you don't want to discuss inheritance.\nI still need to plan my housing and finances.\nI can't make commitments based on assuming I will inherit.",
  rel: [["papers", "Important Papers: Will, Power of Attorney, and the Folder"], ["hardfam", "Hard Talk with Family"], ["aidfam", "Share Care in the Family"], ["boundary", "Say No / Set a Boundary"], ["safeolder", "Older Adults: Scams, Home, and Caregivers"]],
  shortcut: "You can't make someone plan. Offer one small topic. Keep the medical, money, and housing plans separate. Ask about your living arrangement on its own. If they refuse, plan your own side and get your own advice.",
  avoid: ["Don't push anyone to sign anything.", "Don't go through their papers or accounts in secret.", "Don't count on an inheritance or a spoken promise.", "Don't change a deed or set up a trust yourself to \"protect\" a home. Get advice first.", "Don't threaten to stop essential care to get your way."],
  sources: [NIA_LIST, FCA, TXLH, LAWHELP, ABA, ELDER, NAPSA],
  checked: "Dec 17, 2026",
  m: { head: ["overwhelmed", "anxious"], loc: ["home"], who: ["family", "alone"], kw: ["family won't plan", "won't plan", "estate planning", "inheritance", "will", "power of attorney", "advance directive", "health care proxy", "caregiver agreement", "care agreement", "living arrangement", "parents won't plan", "partner won't plan", "end of life planning"] }
});
})();
