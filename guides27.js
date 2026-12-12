/* Spare Brain field guides, part 27 (v290): Grief & loss ("grief").
   Location-neutral where it can be. U.S. phone numbers and agencies are labeled as U.S.
   Not medical, legal, or financial advice. */
(() => {
const NIA = ["National Institute on Aging: Coping with grief and loss", "https://www.nia.nih.gov/health/grief-and-mourning/mourning-death-spouse"];
const MAYO_CG = ["Mayo Clinic: Complicated grief", "https://www.mayoclinic.org/diseases-conditions/complicated-grief/symptoms-causes/syc-20360374"];
const APA_PGD = ["American Psychiatric Association: Prolonged grief disorder", "https://www.psychiatry.org/patients-families/prolonged-grief-disorder"];
const MEDLINE = ["MedlinePlus: Bereavement (grief)", "https://medlineplus.gov/bereavement.html"];
const NIHCC = ["NIH Clinical Center: Kind ways to support someone who is grieving", "https://www.cc.nih.gov/bereavement/support"];
const USAGOV = ["USA.gov: Agencies to notify when someone dies", "https://www.usa.gov/report-a-death"];
const FTC_DEBT = ["FTC: Debts and deceased relatives", "https://consumer.ftc.gov/articles/debts-and-deceased-relatives"];
const CORNELL = ["Cornell University: Pet Loss Support Hotline", "https://www.vet.cornell.edu/about-us/outreach/pet-loss-support-hotline"];
const HC_UNEMP = ["HealthCare.gov: Health coverage if you're unemployed", "https://www.healthcare.gov/unemployed/coverage/"];
const HC_SEP = ["HealthCare.gov: Special enrollment after losing coverage", "https://www.healthcare.gov/coverage-outside-open-enrollment/special-enrollment-period/"];
const COBRA = ["U.S. Department of Labor: COBRA (keeping your work health plan)", "https://www.dol.gov/general/topic/health-plans/cobra"];
const COS = ["CareerOneStop: Unemployment benefits by state", "https://www.careeronestop.org/LocalHelp/UnemploymentBenefits/unemployment-benefits.aspx"];
const CC_BREAK = ["Cleveland Clinic: How to get over a breakup", "https://health.clevelandclinic.org/how-to-get-over-a-breakup"];
const MAYO_FR = ["Mayo Clinic: Friendships and how to make and keep them", "https://www.mayoclinic.org/healthy-lifestyle/adult-health/in-depth/friendships/art-20044860"];
const APA_DX = ["American Psychological Association: Coping with a diagnosis of chronic illness", "https://www.apa.org/topics/chronic-illness/coping-diagnosis"];
const NMSS = ["National MS Society: Taming stress and emotions (PDF)", "https://www.nationalmssociety.org/NationalMSSociety/media/MSNationalFiles/Brochures/Brochure-Emotions.pdf"];
const L988 = ["988 Suicide & Crisis Lifeline (U.S.)", "https://988lifeline.org/"];
const NOTE = "Not medical advice. If grief makes you think about ending your life, call or text 988 (U.S.) or your local emergency number now.";
const M = (o) => ({ head: ["overwhelmed", "lonely", "tired"], loc: ["home"], who: ["alone"], ...o, kw: [...new Set([...(o.kw || []), "grief", "grieving", "loss", "sad", "sadness", "mourning", "heartbroken"])] });

window.GUIDES.push(
{
  id: "grfstart", grp: "grief", title: "Grief: Start Here", short: "What grief is, what's normal, and which guide to read next", mins: 5, e: 1,
  voice: "Grief is what love does when the thing it loved is gone. There's no right way to do it.",
  callouts: ["Rest counts. Grief is tiring, even on days you do nothing.", "Eat something small and drink water, even with no appetite.", "Tell one person how you're really doing.", "Write down what you need to remember. Grief makes memory worse."],
  steps: [
    "Grief is the normal reaction to losing something or someone that mattered. It isn't only for deaths. A job, a partner, a friend, a pet, a home, or your health before a diagnosis can all bring it on.",
    "All of these are normal: numb, shocked, angry, guilty, relieved, or nothing at all. Feelings can change by the hour. Laughing on a bad week is allowed.",
    "Your body grieves too. Trouble sleeping, no appetite, an upset stomach, poor focus, and getting sick more often are all common for a while.",
    "Grief comes in waves. A song, a smell, a date on the calendar, or a store aisle can knock you flat months later. That's normal, and it doesn't mean you're going backward.",
    "Do the basics first: sleep or rest, something small to eat, water, and your regular meds. Set a reminder on the List if you keep forgetting.",
    "Put off big decisions if you can, like moving, selling a house, or quitting a job. Wait a few months if nobody is forcing a deadline.",
    "Tell one person the honest answer to \"How are you?\" One text is enough: \"Rough day. I don't need advice, just wanted someone to know.\"",
    "Write things down. Grief makes memory and focus worse. Use the List for tasks and a notebook or the Notes box on a task for everything else.",
    "Pick the guide that fits: a death, the paperwork after a death, a pet, a job, a breakup, a friendship, or a diagnosis like MS. If it all feels too heavy, read \"When Grief Gets Too Heavy\" next.",
    "There is no deadline. Most people find the pain slowly gets less sharp over months. If a year after a loss you still can't get through daily life, that's a sign to get help, not a failure.",
    NOTE
  ],
  shortcut: "Grief is normal and it comes in waves. Rest, eat something small, drink water, take your meds. Put off big decisions. Tell one person how you really are. Too heavy? Call or text 988 (U.S.).",
  avoid: ["Don't grade your grief against anyone else's. A pet or a job can hurt as much as anything.", "Don't make big money or moving decisions in the first few weeks if you can wait.", "Don't use alcohol or extra pills to stop the feelings. They make sleep and mood worse.", "Don't expect a straight line. Good days followed by bad ones is normal."],
  sources: [NIA, MEDLINE, MAYO_CG],
  m: M({ kw: ["start here", "loss", "bereavement", "griefstart", "how to grieve", "stages of grief", "is this normal"] })
},
{
  id: "grfdeath", grp: "grief", title: "When Someone You Love Dies", short: "The first days and weeks after a death", mins: 6, e: 1,
  voice: "You don't have to be okay. You just have to get through today.",
  callouts: ["Say their name. Share stories about them.", "Let people help. Say yes to specific offers.", "Eat something, even a few bites.", "Crying, numb, or angry are all normal."],
  steps: [
    "In the first days, you don't have to do everything. Most tasks can wait a week. The paperwork guide, \"After a Death: Paperwork and the First Weeks\", lists what's urgent and what isn't.",
    "Let people help. When someone says \"Let me know if you need anything,\" give them one specific job: \"Can you bring dinner Tuesday?\" or \"Can you call my work for me?\"",
    "Pick one person to share news and updates with others, so you don't have to repeat the story 30 times.",
    "Eat and drink even if you're not hungry. A few bites of something easy, like toast, soup, or a casserole someone dropped off, counts.",
    "Expect your body to react: tired all the time, trouble sleeping, headaches, an upset stomach. These usually ease with time. Keep taking your regular meds.",
    "Feelings can be all over the place: shock, anger at them or at doctors, guilt over the last conversation, even relief if they were sick a long time. All of it is normal. None of it means you loved them less.",
    "Say their name and tell stories about them. Many people are afraid to bring the person up. You can give them permission: \"I like talking about her.\"",
    "Pick something to keep: a photo, a piece of clothing, a voicemail you save. You don't have to sort their belongings now. Wait until you're ready.",
    "Plan for hard dates: their birthday, the holidays, and the anniversary of the death. Add them to Dates in the app with a note about what might help, like a call to a friend or a visit to a favorite place.",
    "Grief support groups are free in many places, through hospice programs, hospitals, and places of worship. You don't have to talk; you can just listen. Search \"grief support group\" plus your town.",
    "If after about a year you still can't accept the death, can't focus on anything else, or feel life isn't worth living, talk to a doctor or counselor. There's a name for it (prolonged grief), and treatment helps.",
    NOTE
  ],
  shortcut: "Most tasks can wait a week. Let people help with one specific job each. Eat a few bites, drink water, take your meds. Say their name. Mark hard dates in Dates. Grief support groups are free in many places.",
  avoid: ["Don't sort or give away their things in the first few weeks unless you have to.", "Don't feel you have to answer every call and text. One update person can do that.", "Don't blame yourself for feelings like anger or relief.", "Don't drink to sleep. It wrecks the sleep you get."],
  sources: [NIA, MAYO_CG, APA_PGD, MEDLINE],
  m: M({ kw: ["death", "died", "passed away", "funeral", "loved one died", "bereavement", "widow", "widower", "lost my mom", "lost my dad", "lost my husband", "lost my wife", "lost my child", "condolences"] })
},
{
  id: "grfafter", grp: "grief", title: "After a Death: Paperwork and the First Weeks", short: "Death certificates, who to call, and what can wait (U.S.)", mins: 8, e: 2,
  voice: "Paperwork after a death is slow and annoying. One call a day still gets it done.",
  callouts: ["Order several certified copies of the death certificate.", "One call a day: Social Security, banks, then the rest.", "One folder for everything, with a list of who you've called.", "Big decisions can wait. Mark real deadlines on Dates."],
  steps: [
    "This guide uses U.S. agencies. Outside the U.S., search \"what to do when someone dies\" plus your country's name; most governments have a checklist page.",
    "Order certified copies of the death certificate. The funeral home usually does this for you. Ask for 5 to 10 copies. Banks, insurance, and agencies often want an original, not a photocopy.",
    "Get one folder. Put in the death certificates, their Social Security number, their ID, any will, insurance papers, and bills that arrive. Keep a sheet with the date, who you called, and what they said.",
    "Social Security: the funeral home usually reports the death. Ask them to confirm they did. Social Security then tells Medicare. Any Social Security payment for the month they died has to be returned, so don't spend it yet. Ask Social Security about survivors benefits for a spouse, children, or a disabled adult child.",
    "Do one call a day. A good order: Social Security (if the funeral home didn't), their bank, life insurance, their employer or pension, and the VA if they were a veteran.",
    "Then, as you have energy: credit card companies, one of the three credit bureaus (they tell the other two, and they'll flag the file to block identity theft), the DMV, the passport office, voter registration, utilities, phone, and subscriptions.",
    "Debts: in the U.S., family members usually are not personally responsible for a person's debts. Debts are paid from what the person left. You may owe if you co-signed, held a joint account, or live in certain states with special rules. Don't pay a debt collector until you know you actually owe it.",
    "Taxes: someone has to file a final tax return for the year they died. It isn't due until the usual tax deadline the next year. A free tax help program or a tax preparer can do it.",
    "If there's a will, the person named in it (the executor) handles the estate. With no will, or with a house or large accounts involved, a local legal aid office or a probate lawyer can explain what your state requires.",
    "What can wait: sorting belongings, selling the house or car, closing social media accounts. None of that needs to happen in the first month.",
    "Put real deadlines in Dates, with what to bring. Ask for help with the calls. A friend can sit next to you on speaker, or make the call if the company allows it.",
    "Not legal or financial advice. Rules differ by state.",
    NOTE
  ],
  shortcut: "Get 5 to 10 certified death certificates. One folder plus a call log. Confirm the funeral home told Social Security. One call a day: bank, insurance, employer, credit bureau, DMV. Family usually doesn't owe the debts. Big decisions can wait.",
  avoid: ["Don't spend a Social Security payment for the month of death. It usually has to go back.", "Don't pay a debt collector before you know you owe it.", "Don't throw away mail. Bills, statements, and insurance letters tell you which accounts exist.", "Don't post the full date of birth or address in a public obituary. Scammers use them."],
  sources: [USAGOV, FTC_DEBT, NIA],
  m: M({ head: ["overwhelmed", "anxious", "tired"], kw: ["death certificate", "estate", "executor", "probate", "survivors benefits", "social security death", "notify agencies", "final tax return", "after a death", "funeral home"] })
},
{
  id: "grfpet", grp: "grief", title: "When a Pet Dies", short: "Pet grief is real grief", mins: 5, e: 1,
  voice: "They were family. Grieving them is not an overreaction.",
  callouts: ["Pet grief is real grief. Let yourself feel it.", "Put their things away only when you're ready.", "Keep a photo, their collar, or a paw print.", "Other pets grieve too. Keep their routine the same."],
  steps: [
    "Losing a pet can hurt as much as losing a person. They were there every day, they shaped your routine, and they loved you without conditions. Crying for weeks is normal.",
    "If you had to choose euthanasia (putting them to sleep), guilt is very common. Choosing a peaceful end to their suffering is a caring decision, not a betrayal.",
    "The empty spots hit hardest: the bed, the bowl, the time you used to walk or feed them. Put their things away when you're ready, whether that's the first day or months from now.",
    "Keep something: a photo, their collar or tag, a paw print (many vets will make one if you ask), or some fur in a small envelope.",
    "Some people find a small ritual helps: bury or scatter ashes in a favorite spot, plant something, light a candle, or write them a letter.",
    "Other pets in the home may grieve too. They may search, eat less, or get clingy. Keep their feeding and walk times the same and give them extra attention.",
    "Not everyone understands pet grief. Talk to people who do: other pet owners, an online pet loss group, or a pet loss support line.",
    "In the U.S., Cornell University's Pet Loss Support Hotline is staffed by trained veterinary students: 607-218-7457. Hours vary, so call to check. It's a listening line, not a crisis line.",
    "If kids are involved, use plain words like \"died\". Avoid \"went to sleep\", which can make a child afraid to sleep.",
    "There's no right time to get another pet. Some people need a new one soon, some never do. Neither is wrong, and it doesn't replace the one you lost.",
    NOTE
  ],
  shortcut: "Pet grief is real grief. Put their things away only when ready. Keep a photo, collar, or paw print. Keep other pets on the same routine. Talk to people who get it. U.S. pet loss line: 607-218-7457 (Cornell; call for hours).",
  avoid: ["Don't let anyone tell you it was \"just a pet\". You don't have to argue; just find people who understand.", "Don't punish yourself over a euthanasia decision. Ending suffering is care.", "Don't rush to get a new pet to stop the feeling, unless that's truly what you want.", "Don't tell kids the pet \"went to sleep\" or \"ran away\"."],
  sources: [CORNELL, NIA],
  m: M({ kw: ["pet died", "dog died", "cat died", "lost my dog", "lost my cat", "pet loss", "euthanasia", "put to sleep", "rainbow bridge", "pet grief"] })
},
{
  id: "grfjob", grp: "grief", title: "Losing a Job Suddenly", short: "The shock, the money, and health insurance (U.S.)", mins: 7, e: 2,
  voice: "Losing a job is a loss, even if you hated it. The money part has deadlines, so do that first.",
  callouts: ["The shock and shame are normal. It's a real loss.", "Apply for unemployment this week.", "Health insurance: you have 60 days to sign up for a new plan.", "Write down final pay, unused vacation days, and benefit dates."],
  steps: [
    "Getting fired or laid off can hit like a death: shock, anger, shame, and fear about money. It also takes away your routine and the people you saw every day. That's real grief.",
    "Apply for unemployment this week, even if you're not sure you qualify. In the U.S., each state runs its own program. Search \"unemployment\" plus your state's name, or call the CareerOneStop helpline at 1-877-872-5627.",
    "Ask your old employer, in writing (email is fine): when is the final paycheck, will unused vacation days be paid, when does health insurance end, and what happens to a retirement account. Write down the answers.",
    "Health insurance: losing job coverage gives you a 60-day window to sign up for a plan at HealthCare.gov or your state's marketplace. Lower income often means a lower price. You might also qualify for Medicaid.",
    "COBRA lets you keep your work health plan if the employer had 20 or more employees, but you may pay up to 102% of the full cost. Compare it to a marketplace plan before choosing.",
    "Money: list the bills that must be paid (rent, utilities, food, meds, car), and the ones that can wait. Call lenders before you miss a payment and ask about hardship plans. The Money tab's budget can help.",
    "Keep a loose daily routine: get up around the same time, get dressed, and go outside once. Job searching is work. Two or three hours a day is plenty.",
    "Tell people. Most jobs are found through someone you know. A text is enough: \"I got laid off. If you hear of anything in X, I'd love to know.\"",
    "If you have a disability, the Job Accommodation Network and your state's vocational rehabilitation office can help with the next job. The resume guide on the Money & paperwork shelf, under Adulting, covers the search.",
    "If the job was a big part of who you were, it can take months to feel like yourself again. That's normal.",
    "Not financial or legal advice. Rules differ by state.",
    NOTE
  ],
  shortcut: "Apply for unemployment this week. Ask in writing: final paycheck, vacation pay, health insurance end date, retirement account. You have 60 days to pick a new health plan. Call lenders before you miss a payment. Tell people you're looking.",
  avoid: ["Don't wait to apply for unemployment. Benefits usually start from when you apply, not when you lost the job.", "Don't sign a severance agreement on the spot. You can ask for time to read it.", "Don't let the 60-day health insurance window close.", "Don't take an expensive loan against your retirement account before checking other options."],
  sources: [COS, HC_UNEMP, HC_SEP, COBRA],
  m: M({ head: ["anxious", "overwhelmed", "lonely"], kw: ["fired", "laid off", "layoff", "lost my job", "job loss", "unemployed", "unemployment", "cobra", "severance", "terminated", "let go"] })
},
{
  id: "grfbreak", grp: "grief", title: "After a Breakup", short: "Getting through the end of a relationship", mins: 6, e: 1,
  voice: "A breakup is a loss of a person and of the future you'd pictured. Grieve it.",
  callouts: ["Basics first: sleep, food, water, and a shower.", "Lean on friends. Say what you need.", "Phone face down. Mute or unfollow them for now.", "Return their things in one trip, or have a friend do it."],
  steps: [
    "A breakup can bring the same grief as a death, even if you chose it. You lose the person, the routine, and the plans you'd made. Some people also lose shared friends or a home.",
    "Do the basics first: sleep, eat real meals, drink water, shower, and move your body a little. Breakups mess with sleep and appetite, and both make the feelings worse.",
    "Let yourself feel it. Crying, anger, and missing them even if they hurt you are all normal. Pushing it all down usually makes it last longer.",
    "Lean on friends and family. Tell them what helps: \"Can you just listen?\" or \"Can you get me out of the house Saturday?\"",
    "Make contact harder for a while. Mute or unfollow them on social media, archive the old texts, and put your phone face down when you feel the urge to check. It's not petty; it gives your brain a chance to heal.",
    "Return their things, and get yours back, in one go. Put them in a box and drop it off, mail it, or have a friend handle it, so you don't need a long goodbye conversation.",
    "If you share a lease, kids, pets, or bills, keep those talks short and in writing. Stick to facts: dates, amounts, and who does what.",
    "Be kind to yourself. Talk to yourself the way you'd talk to a friend going through this.",
    "Notice the pull to text them at night. Write the message in your notes instead of sending it. Read it in the morning.",
    "If the relationship was controlling or violent, getting out can be the most dangerous time. In the U.S., the National Domestic Violence Hotline is 1-800-799-7233, or text START to 88788.",
    NOTE
  ],
  shortcut: "Basics first: sleep, food, water, shower. Let yourself feel it. Tell friends what helps. Mute or unfollow, phone face down. Return their things in one trip or through a friend. Write the 2 am text in your notes, not to them.",
  avoid: ["Don't check their social media \"just once\". It restarts the hurt.", "Don't send the late-night text. Write it in your notes and wait until morning.", "Don't jump into big decisions, like moving or quitting, in the first few weeks unless you have to.", "Don't make friends pick sides."],
  sources: [CC_BREAK, NIA],
  m: M({ kw: ["breakup", "break up", "broke up", "divorce", "separated", "heartbreak", "dumped", "relationship ended", "split up"] })
},
{
  id: "grffriend", grp: "grief", title: "Losing a Friendship", short: "When a friend moves away, drifts off, or the friendship ends", mins: 5, e: 1,
  voice: "Friendships end quietly more often than loudly. It still counts as a loss.",
  callouts: ["Losing a friend is a real loss, even with no fight.", "Write a goodbye or thank-you note, even if you never send it.", "Drifted apart? One low-pressure text is fine.", "Moved away? New friends take time. Start small."],
  steps: [
    "Friendships end for lots of reasons: a move, a new job, kids, illness, different politics or values, or just drifting apart. There's often no big fight, which can make it harder to grieve.",
    "Name it to yourself: \"I miss this person, and the friendship isn't what it was.\" That's grief, and it's allowed.",
    "If you drifted apart but still like them, send one text with no pressure: \"Saw this and thought of you. Hope you're good.\" If they answer, great. If not, you didn't lose anything.",
    "If they moved away, pick one easy way to keep in touch: a monthly call, a group chat, or mailing a card on their birthday. Put it in Dates so you don't have to remember.",
    "If the friendship ended over a real disagreement or hurt, you're allowed to let it go. You don't have to keep people close who make you feel bad.",
    "If you want closure, write a letter: what you valued, what hurt, and what you wish for them. Sending it is optional. Writing it is the part that helps.",
    "Keep the good memories. You can be glad the friendship happened and sad that it ended.",
    "If you moved and feel alone, new friendships take time. Most people need many hours together before someone feels like a close friend. Start with one repeat thing: a class, a group, volunteering, or a regular coffee spot.",
    "The \"Lonely: Reach Out to Someone\" guide has more small ways to connect.",
    NOTE
  ],
  shortcut: "Losing a friend is real grief, even without a fight. Drifted? One no-pressure text. They moved? One easy way to keep in touch, in Dates. Ended badly? You can let it go. Write the letter even if you never send it.",
  avoid: ["Don't send a long message listing everything they did wrong.", "Don't keep reaching out over and over if they've stopped answering.", "Don't post about the falling-out online.", "Don't assume no one wants new friends. Most adults do."],
  sources: [MAYO_FR, NIA],
  m: M({ kw: ["friendship", "lost a friend", "friend moved", "best friend", "falling out", "drifted apart", "ex friend", "friend breakup", "moved away", "new town"] })
},
{
  id: "grfdx", grp: "grief", title: "Grieving a Diagnosis like MS", short: "Grief for the life you expected, and it comes back in waves", mins: 6, e: 1,
  voice: "You can grieve the old plan and still build a good life on the new one. Both are true.",
  callouts: ["Grieving the life you expected is normal.", "Using a cane or other aid is a tool, not giving up.", "Write questions down before appointments.", "Focus on what you can control: treatment, rest, and routine."],
  steps: [
    "A diagnosis like MS, diabetes, cancer, or any long-term illness can bring real grief: for your old body, your plans, your job, or how you saw yourself. Shock, anger, fear, denial, and even relief at finally having an answer are all normal.",
    "Grief often comes back with each new loss: a new symptom, a relapse, needing a cane or wheelchair, stopping driving, or stopping work. That's normal, not a sign you didn't cope the first time.",
    "Give yourself time before deciding what it all means. Early on, the worst-case stories are the loudest. Many people with MS and other long-term illnesses live full lives with treatment.",
    "Learn about your condition from trusted sources, like your doctor and the main nonprofit for your illness (for MS, the National MS Society). Limit late-night searching and online horror stories.",
    "Write down questions before each appointment and bring them. The Health tab's doctor summary and My meds list can come with you.",
    "Focus on what you can control: taking treatment, rest and pacing, moving your body how you safely can, and sleep. The Living with MS shelf and the Nurse & coach shelf have guides for each.",
    "Using a cane, walker, or other aid is a tool that keeps you doing things. It isn't giving up. The Mobility & access shelf has guides on choosing one.",
    "Find people who get it: a support group for your condition, online or in person. Hearing from someone a few years ahead of you can help a lot.",
    "Depression is more common with some illnesses, including MS. It's a real medical problem, not weakness. If you feel down or numb most days for two weeks or more, tell your doctor. A counselor who works with chronic illness can help.",
    NOTE
  ],
  shortcut: "Grieving the life you expected is normal, and it comes back with new losses. Use trusted sources. Bring written questions to appointments. Focus on what you control. Aids are tools. Down most days for two weeks? Tell your doctor.",
  avoid: ["Don't read online horror stories at night. Early fear is loudest at 2 am.", "Don't let pride keep you from using a cane or other aid that keeps you safe.", "Don't hide low mood from your doctor. Depression is treatable.", "Don't stop or change a treatment without talking to your doctor."],
  sources: [APA_DX, NMSS, NIA],
  m: M({ kw: ["diagnosis", "diagnosed", "new diagnosis", "chronic illness", "ms diagnosis", "multiple sclerosis", "disability grief", "lost my health", "illness grief", "dread disease"] })
},
{
  id: "grfheavy", grp: "grief", title: "When Grief Gets Too Heavy", short: "Signs grief needs more help, and who to call", mins: 4, e: 1,
  voice: "Needing help with grief isn't a failure. It's a sign the load is too big for one person.",
  callouts: ["Thinking about ending your life? Call or text 988 now (U.S.).", "Tell one person close to you tonight.", "Keep water by the bed. Skip alcohol and extra pills.", "Still can't function after many months? Ask for grief counseling."],
  steps: [
    "If you're thinking about ending your life, or wishing you had died too, call or text 988 now (U.S.). It's free and open 24/7. Outside the U.S., call your local emergency number. If you're in danger right now, call 911.",
    "Tell one person close to you tonight. You can say: \"I'm not okay, and I don't want to be alone right now.\"",
    "Warning signs that grief needs more help: you can't stop thinking about the loss or can't accept it, life feels empty or pointless, you can't do daily tasks like eating or bathing, you're pulling away from everyone, or you blame yourself all the time.",
    "Drinking more, using drugs, or taking extra pills to numb the pain is a warning sign. Tell your doctor or a counselor. You don't have to stop on your own.",
    "Time is part of it. If it's been about a year since a death and you still can't get through daily life, doctors call this prolonged grief. It's treatable, often with a type of talk therapy made for grief.",
    "Where to find help: your regular doctor, a grief counselor (hospice programs often offer free grief support, even if your person wasn't in hospice), or 211 (U.S.) for low-cost counseling near you.",
    "Nights are often worst. Keep a lamp on, keep water by the bed, and put the 988 number in your phone now, before you need it.",
    "You can find this guide again any time on the Guides tab, on the People shelf, under Grief & loss.",
    NOTE
  ],
  shortcut: "Thinking about ending your life? Call or text 988 (U.S.), or 911 if in danger now. Tell one person tonight. Warning signs: can't function, life feels pointless, drinking or using to numb it. Free grief help: hospice programs, your doctor, or 211.",
  avoid: ["Don't wait for it to get worse before telling someone.", "Don't use alcohol or extra pills to sleep or numb the pain.", "Don't believe the thought that you're a burden. People would rather help.", "Don't keep extra medicine or weapons within easy reach on bad nights. Ask someone to hold them for a while."],
  sources: [L988, MAYO_CG, APA_PGD, NIA],
  m: M({ head: ["overwhelmed", "lonely", "anxious"], kw: ["too much", "can't go on", "suicidal", "suicide", "988", "complicated grief", "prolonged grief", "grief counseling", "grief therapy", "hopeless", "want to die"] })
},
{
  id: "grfhelp", grp: "grief", title: "Helping Someone Who's Grieving", short: "What to say, what to do, and what not to say", mins: 5, e: 1,
  voice: "You don't need the right words. Showing up and listening does most of the work.",
  callouts: ["Bring food. Don't ask what they need; offer something specific.", "Do a chore, like mowing or taking out the trash.", "Sit with them and listen. Don't try to fix it.", "Say their person's name. Keep checking in for months."],
  steps: [
    "Say something simple: \"I'm so sorry.\" or \"I'm here.\" That's enough. You don't have to explain the loss.",
    "Skip the phrases that hurt: \"They're in a better place,\" \"Everything happens for a reason,\" \"At least...\", and \"I know how you feel.\"",
    "Offer specific help, not \"Let me know if you need anything.\" Try: \"I'm bringing dinner Thursday at 6. Is that okay?\" or \"Can I pick up your groceries this week?\"",
    "Do a chore without being asked: mow the lawn, take out the trash, walk the dog, or drive the kids. Text first; don't drop in unannounced.",
    "Listen more than you talk. Let them repeat the same story. Let them cry or be angry. Don't try to fix it or cheer them up.",
    "Say the person's name, or the pet's name, and share a memory. Most grieving people want their loved one remembered.",
    "Keep showing up. Most help disappears after the funeral or the first two weeks. Put a reminder in Dates to check in at one month, three months, and on hard dates like birthdays and the anniversary.",
    "Remember the whole family, kids included. Kids grieve too, often in short bursts between playing.",
    "These same ideas work for a job loss, a breakup, a pet, or a new diagnosis. Swap \"I'm sorry for your loss\" for \"I'm sorry. That's really hard.\"",
    "If they talk about wanting to die or not wanting to go on, take it seriously. Stay with them and call or text 988 together (U.S.).",
    NOTE
  ],
  shortcut: "Say \"I'm so sorry.\" Offer something specific: food on a set day, a chore, a ride. Text before you visit. Listen, don't fix. Say their person's name. Check in at one month, three months, and on hard dates.",
  avoid: ["Don't say \"They're in a better place\" or \"Everything happens for a reason\".", "Don't make it about your own loss story.", "Don't disappear after the funeral.", "Don't show up unannounced. Text first."],
  sources: [NIHCC, NIA],
  m: M({ head: ["fine", "anxious"], who: ["alone", "family"], kw: ["support grieving", "comfort", "condolence", "what to say", "sympathy", "help a friend", "grieving friend", "sympathy card", "meal train"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
