/* Spare Brain field guides, part 26 (v218): Handy at home ("handy") and Off-grid basics ("grid").
   Location-neutral: where rules or seasons differ by place, each guide says how to find yours.
   "With pictures" sources are for when there's internet; the text stands on its own offline. */
(() => {
const NIA_PAP = ["National Institute on Aging: Getting your affairs in order checklist", "https://www.nia.nih.gov/health/advance-care-planning/getting-your-affairs-order-checklist-documents-prepare-future"];
const NIA_AD = ["National Institute on Aging: Advance directives for health care", "https://www.nia.nih.gov/health/advance-care-planning/advance-care-planning-advance-directives-health-care"];
const CARING = ["CaringInfo: Free advance directive forms by U.S. state", "https://www.caringinfo.org/planning/advance-directives/by-state/"];
const LAWHELP = ["LawHelp.org: Free legal aid near you (U.S.)", "https://www.lawhelp.org/"];
const CFPB = ["CFPB: Managing someone else's money (power of attorney and more)", "https://www.consumerfinance.gov/consumer-tools/managing-someone-elses-money/"];
const READYFIN = ["Ready.gov: Financial preparedness and important documents", "https://www.ready.gov/financial-preparedness"];
const WP_AD = ["With pictures: Wikipedia, Advance healthcare directive (how it works in other countries)", "https://en.wikipedia.org/wiki/Advance_healthcare_directive"];
const FSIS = ["USDA: Leftovers and food safety", "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety"];
const PHA = ["Wikipedia: Why raw kidney beans must be boiled (phytohaemagglutinin)", "https://en.wikipedia.org/wiki/Phytohaemagglutinin"];
const WP_BEAN = ["With pictures: Wikipedia, Beans (types, cooking, nutrition)", "https://en.wikipedia.org/wiki/Bean"];
const WP_NKB = ["With pictures: Wikipedia, No-knead bread", "https://en.wikipedia.org/wiki/No-knead_bread"];
const CO = ["CDC: Carbon monoxide poisoning basics", "https://www.cdc.gov/carbon-monoxide/about/index.html"];
const WP_SE = ["With pictures: Wikipedia, Small engines (parts and how they run)", "https://en.wikipedia.org/wiki/Small_engine"];
const WP_SP = ["With pictures: Wikipedia, Spark plugs (reading a used plug)", "https://en.wikipedia.org/wiki/Spark_plug"];
const WP_2T = ["Wikipedia: Two-stroke oil and fuel mixing", "https://en.wikipedia.org/wiki/Two-stroke_oil"];
const READYPO = ["Ready.gov: Power outages", "https://www.ready.gov/power-outages"];
const WP_PB = ["With pictures: Wikipedia, Power banks (capacity and real-world output)", "https://en.wikipedia.org/wiki/Power_bank"];
const WP_SOL = ["With pictures: Wikipedia, Solar chargers", "https://en.wikipedia.org/wiki/Solar_charger"];
const READYW = ["Ready.gov: Water (how much to store, storage, treatment)", "https://www.ready.gov/water"];
const CDCW = ["CDC: How to make water safe in an emergency (bleach table)", "https://www.cdc.gov/water-emergency/about/index.html"];
const WP_RWH = ["With pictures: Wikipedia, Rainwater harvesting", "https://en.wikipedia.org/wiki/Rainwater_harvesting"];
const FSPO = ["FoodSafety.gov: Food safety during a power outage (keep or toss chart)", "https://www.foodsafety.gov/food-safety-charts/food-safety-during-power-outage"];
const FSISE = ["USDA: Keep your food safe during emergencies", "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/emergencies/keep-your-food-safe-during-emergencies"];
const WP_RC = ["With pictures: Wikipedia, Root cellars (cool storage without power)", "https://en.wikipedia.org/wiki/Root_cellar"];
const WP_TS = ["With pictures: Wikipedia, Transfer switches", "https://en.wikipedia.org/wiki/Transfer_switch"];
const WP_GEN = ["With pictures: Wikipedia, Engine-generators", "https://en.wikipedia.org/wiki/Engine-generator"];
const KIWIX = ["The free offline reader (nonprofit, open source)", "https://kiwix.org/en/"];
const WAY = ["Waystone Offline: Which offline Wikipedia file to pick, with sizes (checked Oct 2026)", "https://www.waystoneoffline.com/guides/offline-wikipedia/"];
const AOK = ["Awesome Offline Knowledge: list of offline libraries and sizes", "https://github.com/gdamdam/awesome-offline-knowledge"];
const WPDD = ["Wikipedia: Offline readers and downloads", "https://en.wikipedia.org/wiki/Wikipedia:Database_download"];
const NCHFP = ["National Center for Home Food Preservation: Tested recipes and how-tos", "https://nchfp.uga.edu/"];
const BOT = ["CDC: Botulism prevention (home-canned food)", "https://www.cdc.gov/botulism/prevention/index.html"];
const WP_CAN = ["With pictures: Wikipedia, Home canning", "https://en.wikipedia.org/wiki/Home_canning"];
const WP_SK = ["With pictures: Wikipedia, Sauerkraut (fermenting)", "https://en.wikipedia.org/wiki/Sauerkraut"];
const WP_TC = ["With pictures: Wikipedia, Retained-heat (thermal) cooking", "https://en.wikipedia.org/wiki/Thermal_cooking"];
const WP_CS = ["With pictures: Wikipedia, Camp stoves", "https://en.wikipedia.org/wiki/Camping_stove"];
const HYG = ["CDC: Hygiene basics (handwashing and more)", "https://www.cdc.gov/hygiene/about/index.html"];
const WP_BT = ["With pictures: Wikipedia, Bucket toilets", "https://en.wikipedia.org/wiki/Bucket_toilet"];
const READYH = ["Ready.gov: Extreme heat", "https://www.ready.gov/heat"];
const READYWW = ["Ready.gov: Winter weather", "https://www.ready.gov/winter-weather"];
const CDCH = ["CDC: Heat and your health", "https://www.cdc.gov/extreme-heat/signs-symptoms/index.html"];
const CDCHYPO = ["CDC: Preventing hypothermia", "https://www.cdc.gov/winter-weather/prevention/index.html"];
const PHZ = ["USDA: Plant hardiness zone map (U.S.; other countries have their own)", "https://planthardiness.ars.usda.gov/"];
const WP_HZ = ["Wikipedia: Hardiness zones around the world", "https://en.wikipedia.org/wiki/Hardiness_zone"];
const WP_RB = ["With pictures: Wikipedia, Raised-bed gardening", "https://en.wikipedia.org/wiki/Raised-bed_gardening"];
const WP_CG = ["With pictures: Wikipedia, Container gardening", "https://en.wikipedia.org/wiki/Container_garden"];
const WP_MUL = ["With pictures: Wikipedia, Mulch", "https://en.wikipedia.org/wiki/Mulch"];
const EPAC = ["EPA: Composting at home (greens, browns, what to leave out)", "https://www.epa.gov/recycle/composting-home"];
const WP_COMP = ["With pictures: Wikipedia, Compost", "https://en.wikipedia.org/wiki/Compost"];
const WP_SS = ["With pictures: Wikipedia, Seed saving", "https://en.wikipedia.org/wiki/Seed_saving"];
const SSE = ["Seed Savers Exchange: Seed saving how-tos (nonprofit)", "https://seedsavers.org/learn/"];
const CDCPOUL = ["CDC: Backyard poultry and staying healthy", "https://www.cdc.gov/healthy-pets/about/backyard-poultry.html"];
const WP_COOP = ["With pictures: Wikipedia, Chicken coops", "https://en.wikipedia.org/wiki/Chicken_coop"];
const WP_DARN = ["With pictures: Wikipedia, Darning", "https://en.wikipedia.org/wiki/Darning"];
const WP_HEM = ["With pictures: Wikipedia, Hems", "https://en.wikipedia.org/wiki/Hem"];
const WP_PW = ["With pictures: Wikipedia, Patchwork and patches", "https://en.wikipedia.org/wiki/Patchwork"];
const WP_LAUN = ["With pictures: Wikipedia, Laundry (hand washing and drying)", "https://en.wikipedia.org/wiki/Laundry"];
const WP_WB = ["With pictures: Wikipedia, Washboards and hand tools", "https://en.wikipedia.org/wiki/Washboard_(laundry)"];
const WP_CL = ["With pictures: Wikipedia, Clotheslines", "https://en.wikipedia.org/wiki/Clothesline"];
const WP_STONE = ["With pictures: Wikipedia, Sharpening stones", "https://en.wikipedia.org/wiki/Sharpening_stone"];
const WP_SHARP = ["With pictures: Wikipedia, Sharpening (angles and methods)", "https://en.wikipedia.org/wiki/Sharpening"];
const WP_FILE = ["With pictures: Wikipedia, Files (the tool)", "https://en.wikipedia.org/wiki/File_(tool)"];
const NWR = ["National Weather Service: Weather radio (U.S.)", "https://www.weather.gov/nwr/"];
const FRS = ["FCC: Family Radio Service (no license needed, U.S.)", "https://www.fcc.gov/wireless/bureau-divisions/mobility-division/family-radio-service-frs"];
const GMRS = ["FCC: GMRS (license, no exam, U.S.)", "https://www.fcc.gov/wireless/bureau-divisions/mobility-division/general-mobile-radio-service-gmrs"];
const ARRL = ["ARRL: Getting a ham radio license (U.S.)", "https://www.arrl.org/getting-licensed"];
const WP_PMR = ["Wikipedia: PMR446, license-free radios in Europe and elsewhere", "https://en.wikipedia.org/wiki/PMR446"];
const WP_HAM = ["With pictures: Wikipedia, Amateur (ham) radio", "https://en.wikipedia.org/wiki/Amateur_radio"];
const TOPO = ["USGS: Free topographic maps (U.S.)", "https://www.usgs.gov/programs/national-geospatial-program/topographic-maps"];
const DECL = ["NOAA: Magnetic declination calculator (anywhere in the world)", "https://www.ngdc.noaa.gov/geomag/calculators/magcalc.shtml"];
const WP_OR = ["With pictures: Wikipedia, Orienteering (map and compass)", "https://en.wikipedia.org/wiki/Orienteering"];
const WP_POL = ["With pictures: Wikipedia, Polaris (finding the North Star)", "https://en.wikipedia.org/wiki/Polaris"];
const FDAINS = ["FDA: Insulin storage in an emergency", "https://www.fda.gov/drugs/emergency-preparedness-drugs/information-regarding-insulin-storage-and-switching-between-products-emergency"];
const READYDIS = ["Ready.gov: Emergency planning for people with disabilities", "https://www.ready.gov/disability"];
const HANTA = ["CDC: Hantavirus prevention (cleaning up after mice and rats)", "https://www.cdc.gov/hantavirus/prevention/index.html"];
const WP_IMM = ["With pictures: Wikipedia, Indianmeal (pantry) moths", "https://en.wikipedia.org/wiki/Plodia_interpunctella"];
const WP_WEEV = ["With pictures: Wikipedia, Weevils", "https://en.wikipedia.org/wiki/Weevil"];
const FSTEMP = ["FoodSafety.gov: Safe cooking temperatures chart", "https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures"];
const EPAFISH = ["EPA: Choosing fish wisely (local fish advisories)", "https://www.epa.gov/choose-fish-and-shellfish-wisely"];
const CWD = ["CDC: Chronic wasting disease in deer and elk", "https://www.cdc.gov/chronic-wasting/about/index.html"];
const WP_FD = ["With pictures: Wikipedia, Field dressing game", "https://en.wikipedia.org/wiki/Field_dressing_(hunting)"];
const WP_FIL = ["With pictures: Wikipedia, Fillets", "https://en.wikipedia.org/wiki/Fillet_(cut)"];
const POISON = ["Poison Control (U.S.): online help and 1-800-222-1222", "https://www.poison.org/"];
const WP_FOR = ["Wikipedia: Foraging", "https://en.wikipedia.org/wiki/Foraging"];
const WP_HEM2 = ["With pictures: Wikipedia, Poison hemlock (a deadly lookalike)", "https://en.wikipedia.org/wiki/Conium_maculatum"];
const WP_DC = ["With pictures: Wikipedia, Death cap mushroom", "https://en.wikipedia.org/wiki/Amanita_phalloides"];
const WP_MP = ["Wikipedia: Mushroom poisoning", "https://en.wikipedia.org/wiki/Mushroom_poisoning"];
const NWSL = ["National Weather Service: Lightning safety", "https://www.weather.gov/safety/lightning"];
const NWSF = ["National Weather Service: Turn around, don't drown (floods)", "https://www.weather.gov/safety/flood-turn-around-dont-drown"];
const NWST = ["National Weather Service: Tornado safety", "https://www.weather.gov/safety/tornado"];
const WP_CLOUD = ["With pictures: Wikipedia, Cloud types", "https://en.wikipedia.org/wiki/List_of_cloud_types"];
const WP_RSKY = ["Wikipedia: Red sky at morning (why the saying sometimes works)", "https://en.wikipedia.org/wiki/Red_sky_at_morning"];
const AKNOTS = ["With pictures: Animated Knots (step-by-step tying)", "https://www.animatedknots.com/"];
const WP_BOW = ["With pictures: Wikipedia, Bowline", "https://en.wikipedia.org/wiki/Bowline"];
const WP_CLOVE = ["With pictures: Wikipedia, Clove hitch", "https://en.wikipedia.org/wiki/Clove_hitch"];
const WP_TAUT = ["With pictures: Wikipedia, Taut-line hitch", "https://en.wikipedia.org/wiki/Taut-line_hitch"];
const WP_REEF = ["With pictures: Wikipedia, Square (reef) knot", "https://en.wikipedia.org/wiki/Reef_knot"];
const WP_SHEET = ["With pictures: Wikipedia, Sheet bend", "https://en.wikipedia.org/wiki/Sheet_bend"];
const WP_2HH = ["With pictures: Wikipedia, Two half-hitches", "https://en.wikipedia.org/wiki/Two_half-hitches"];
const NISTC = ["NIST: Unit conversion tables", "https://www.nist.gov/pml/owm/metric-si/unit-conversion"];
const WP_CWM = ["Wikipedia: Cooking weights and measures", "https://en.wikipedia.org/wiki/Cooking_weights_and_measures"];
const PAGAT = ["Pagat: Rules for hundreds of card games", "https://www.pagat.com/"];
const WP_DB = ["With pictures: Wikipedia, Dots and boxes", "https://en.wikipedia.org/wiki/Dots_and_boxes"];
const WP_PIG = ["Wikipedia: Pig (dice game)", "https://en.wikipedia.org/wiki/Pig_(dice_game)"];
const WCAT = ["WorldCat: Find a book in libraries near you", "https://search.worldcat.org/"];
const NLS = ["Library of Congress: Free talking books for print disabilities (NLS)", "https://www.loc.gov/nls/"];
const WP_ILL = ["Wikipedia: Interlibrary loan", "https://en.wikipedia.org/wiki/Interlibrary_loan"];
const ESFI = ["Electrical Safety Foundation: Home electrical safety", "https://www.esfi.org/"];
const WP_LS = ["With pictures: Wikipedia, Light switches and wiring", "https://en.wikipedia.org/wiki/Light_switch"];
const WP_GFCI = ["With pictures: Wikipedia, Ground-fault (GFCI/RCD) outlets", "https://en.wikipedia.org/wiki/Ground-fault_circuit_interrupter"];
const PARK = ["With pictures: Park Tool repair help (bike how-tos)", "https://www.parktool.com/en-us/blog/repair-help"];
const WP_BT2 = ["With pictures: Wikipedia, Bicycle tires and tubes", "https://en.wikipedia.org/wiki/Bicycle_tire"];
const FTCCAR = ["FTC: Buying a used car from a dealer", "https://consumer.ftc.gov/articles/buying-used-car-dealer"];
const FTCUC = ["FTC: Used cars (history reports, recalls, inspections)", "https://consumer.ftc.gov/features/feature-0040-used-cars"];
const NHTSAR = ["NHTSA: Free recall check by VIN", "https://www.nhtsa.gov/recalls"];
const NICB = ["NICB: Free theft and salvage check by VIN", "https://www.nicb.org/vincheck"];
const VHIST = ["Vehiclehistory.gov: Official title history (NMVTIS)", "https://vehiclehistory.bja.ojp.gov/"];
const W2W = ["CDC: Where to get a birth or death certificate, by state", "https://www.cdc.gov/nchs/w2w/index.htm"];
const USABC = ["USA.gov: Replace a birth certificate", "https://www.usa.gov/birth-certificate"];
const SSACARD = ["Social Security: Replace your card", "https://www.ssa.gov/number-card"];
const REALID = ["DHS: REAL ID", "https://www.dhs.gov/real-id"];
const USADMV = ["USA.gov: Find your state motor vehicle office", "https://www.usa.gov/state-motor-vehicle-services"];
const WP_SCC = ["Wikipedia: Small claims court (how it works in different countries)", "https://en.wikipedia.org/wiki/Small-claims_court"];
const MYPLATE = ["USDA MyPlate: Healthy eating on a budget", "https://www.myplate.gov/eat-healthy/healthy-eating-budget"];
const SNAP = ["USDA: SNAP food benefits eligibility", "https://www.fns.usda.gov/snap/recipient/eligibility"];
const FBANK = ["Feeding America: Find your local food bank", "https://www.feedingamerica.org/find-your-local-foodbank"];
const FINDHELP = ["Findhelp: Free and low-cost help near you", "https://www.findhelp.org/"];
const WP_UP = ["Wikipedia: Unit price", "https://en.wikipedia.org/wiki/Unit_price"];
const WP_WHIT = ["With pictures: Wikipedia, Whittling", "https://en.wikipedia.org/wiki/Whittling"];
const WP_HARM = ["With pictures: Wikipedia, Harmonica", "https://en.wikipedia.org/wiki/Harmonica"];
const WP_UKE = ["With pictures: Wikipedia, Ukulele", "https://en.wikipedia.org/wiki/Ukulele"];
const LEGAL = "Plain-language basics, not legal advice. Rules differ by state and country.";
const SNAPSEAS = ["USDA SNAP-Ed: Seasonal produce guide", "https://snaped.fns.usda.gov/resources/nutrition-education-materials/seasonal-produce-guide"];
const WP_SEASF = ["Wikipedia: Seasonal food", "https://en.wikipedia.org/wiki/Seasonal_food"];
const WP_LOSS = ["Wikipedia: Loss leader (why stores sell some items cheap)", "https://en.wikipedia.org/wiki/Loss_leader"];
const WP_PBOOK = ["Wikipedia: Price book", "https://en.wikipedia.org/wiki/Price_book"];
const FKEEP = ["FoodSafety.gov: FoodKeeper (how long foods keep)", "https://www.foodsafety.gov/keep-food-safe/foodkeeper-app"];
const NCHFPF = ["National Center for Home Food Preservation: Freezing", "https://nchfp.uga.edu/how/freeze"];
const WP_BLANCH = ["Wikipedia: Blanching (cooking)", "https://en.wikipedia.org/wiki/Blanching_(cooking)"];
const WP_FBURN = ["Wikipedia: Freezer burn", "https://en.wikipedia.org/wiki/Freezer_burn"];
const WP_WSALE = ["Wikipedia: White sale (January linen sales)", "https://en.wikipedia.org/wiki/White_sale"];
const WP_CLEAR = ["Wikipedia: Clearance sale", "https://en.wikipedia.org/wiki/Clearance_sale"];
const DOESAVE = ["U.S. Department of Energy: Energy Saver guide (PDF)", "https://www.energy.gov/sites/prod/files/2022-08/energy-saver-guide-2022.pdf"];
const WSENSE = ["EPA: WaterSense (saving water at home)", "https://www.epa.gov/watersense"];
const LIHEAP2 = ["HHS: LIHEAP energy bill help", "https://www.acf.hhs.gov/ocs/low-income-home-energy-assistance-program-liheap"];
const LIFE2 = ["FCC: Lifeline discount on phone or internet", "https://www.fcc.gov/lifeline-consumers"];
const FSISLEFT = ["USDA FSIS: Leftovers and food safety", "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety"];
const COSRES = ["CareerOneStop (U.S. Dept. of Labor): Resumes", "https://www.careeronestop.org/JobSearch/Resumes/resumes.aspx"];
const COSRESW = ["CareerOneStop: Writing your resume", "https://www.careeronestop.org/JobSearch/Resumes/ResumeGuide/WritingYourResume/writing-your-resume.aspx"];
const COSINT = ["CareerOneStop: Interview tips", "https://www.careeronestop.org/JobSearch/Interview/interview-tips.aspx"];
const COSQ = ["CareerOneStop: Common interview questions", "https://www.careeronestop.org/JobSearch/Interview/common-interview-questions.aspx"];
const JAN = ["Job Accommodation Network (JAN): Workplace accommodations", "https://askjan.org/"];
const EEOCD = ["EEOC: Disability discrimination and your rights", "https://www.eeoc.gov/disability-discrimination"];
const TTW = ["Social Security: Ticket to Work (working while on disability benefits)", "https://choosework.ssa.gov/"];
const FTCJOB = ["FTC: Job scams", "https://consumer.ftc.gov/articles/job-scams"];
const J = (o) => ({ head: ["anxious", "fine", "bored"], loc: ["home"], who: ["alone"], ...o, kw: [...new Set([...(o.kw || []), "job", "work", "employment", "career", "job search", "hiring"])] });
const H = (o) => ({ head: ["fine", "bored", "anxious"], loc: ["home"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "handy", "diy", "self reliance", "how to"])] });
const G = (o) => ({ head: ["fine", "anxious", "bored"], loc: ["home"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "off grid", "off-grid", "no internet", "power out", "self reliance", "homestead"])] });
window.GUIDES.push(
{
  id: "papers", grp: "handy", title: "Important Papers: Will, Power of Attorney, and the Folder", short: "Who decides for you, who gets what, and where it all is", mins: 15, e: 2,
  voice: "Boring paperwork is a gift to whoever has to step in.",
  callouts: ["One folder, with a list of what's inside.", "Your health care wishes, and who speaks for you (your agent).", "Your will, and beneficiary forms for accounts.", "Two people know where the folder is."],
  steps: [
    "Start with the folder, not the lawyer. A plain folder or binder, labeled, kept somewhere a trusted person can find it. That alone puts you ahead of most people.",
    "Inside, a one-page list: IDs and where the originals are, insurance policies, doctors, meds (the My meds list prints one), bank and retirement accounts, debts, the house or lease, car titles, and who to call. Account names and where to find them, not passwords on paper.",
    "Passwords: a password manager with an emergency access feature, or one sealed sheet with the master password kept with the folder. The Home tech shelf has a guide on two-step login.",
    "Health care power of attorney (also called a health care proxy or agent): the person who makes medical calls if you can't. Pick someone who'll follow your wishes, not theirs. Name a backup.",
    "Living will or advance directive: what you want and don't want if you can't speak. Many places have free fill-in forms. In the U.S., each state has its own; a witness or notary is usually needed.",
    "Add a medical records release (in the U.S., a HIPAA authorization) so your person can actually talk to your doctors.",
    "Financial power of attorney: the person who can pay bills and deal with banks if you can't. A durable one keeps working if you become unable to decide. This one deserves the most care, because it's real power over money.",
    "Will: who gets what, and who handles it (the executor). If you have kids or pets, say who takes them. Without a will, local law decides for you.",
    "Beneficiary forms beat the will. Retirement accounts, life insurance, and many bank accounts go to whoever is named on the account's form, no matter what the will says. Log in and check each one. Update after a marriage, divorce, or death.",
    "Make copies. Give the health papers to your health care agent and your main doctor. Tell two people where the folder is. Don't lock the only copy of the health directive in a bank safe deposit box; nobody can reach it at 2 am.",
    "Free or cheap help: legal aid offices, law school clinics, senior centers, and some disability nonprofits do wills and powers of attorney. Search your area plus \"free legal aid\". Outside the U.S., ask a local legal aid or citizens' advice service.",
    "Look over the folder once a year, and after any big change. Add the review to the yearly money check.",
    LEGAL
  ],
  shortcut: "Keep one folder with the one-page list. Inside: health care agent form, advance directive, medical records release, financial power of attorney, and will. Check beneficiary forms. Two people know where the folder is.",
  avoid: ["Don't name someone just to avoid hurt feelings. Name who will actually carry out your wishes.", "Don't assume your spouse can automatically decide everything. Often they can't without papers.", "Don't sign a power of attorney someone else wrote for you without reading it, or under pressure.", "Don't forget the beneficiary forms. They override the will."],
  sources: [NIA_PAP, NIA_AD, CARING, CFPB, LAWHELP, READYFIN, WP_AD],
  m: H({ head: ["anxious", "overwhelmed", "fine"], kw: ["will", "last will", "testament", "power of attorney", "poa", "durable power of attorney", "health care proxy", "healthcare proxy", "advance directive", "living will", "hipaa", "beneficiary", "beneficiaries", "executor", "estate", "estate planning", "important papers", "documents", "paperwork", "end of life", "affairs in order"] })
},
{
  id: "pantry", grp: "handy", title: "Cheap Pantry Cooking: Beans, Rice, Bread, and Soup", short: "Four staples that turn a few dollars into a week of food", mins: 12, e: 2,
  voice: "Dried beans are the cheapest food that still tastes like dinner.",
  callouts: ["Soak beans overnight, then boil hard.", "Rice: 1 cup rice to 2 cups water, lid on.", "Bread: just four ingredients.", "Soup uses up leftovers."],
  steps: [
    "Beans, step 1: pour a pound (about 450 g) of dried beans on a plate and pick out stones and shriveled ones. Rinse.",
    "Step 2: soak. Overnight in a big bowl with water 2 to 3 inches (5 to 8 cm) over the top. Short on time: boil 2 minutes, lid on, sit 1 hour. Drain and rinse. Lentils and split peas skip soaking.",
    "Step 3: fresh water to cover by 2 inches, bring to a hard boil for 10 minutes, then lower to a gentle simmer, lid tilted. Most beans take 1 to 2 hours. Done is creamy all the way through, not chalky.",
    "Salt near the end, about 1 teaspoon per pound. Add onion, garlic, or a bay leaf at the start if you have them. Acid like tomato or vinegar slows softening, so add acid after the beans are tender.",
    "Rice: 1 cup rice to 2 cups water (1 to 1.5 for long-grain white if you like it firmer). Boil, stir once, lid on, lowest heat, 18 minutes for white, 40 to 45 for brown. Then off the heat, lid still on, 5 more minutes. Don't peek.",
    "Beans plus rice is a full meal for very little money. Add whatever's around: salsa, a fried egg, cheese, frozen vegetables, hot sauce.",
    "Easy bread, no kneading: 3 cups flour, 1.5 teaspoons salt, half a teaspoon yeast, 1.5 cups warm water. Stir until shaggy, cover, sit on the counter 12 to 18 hours. The dough gets bubbly.",
    "Shape the dough into a rough ball on a floured surface, rest 1 to 2 hours. Bake in a covered heavy pot at 450°F (230°C), 30 minutes lid on, then 10 to 15 lid off until deep brown. Cool an hour before slicing.",
    "Leftover soup: soften onion in oil, add whatever cooked beans, rice, meat, and vegetables need using, cover with broth or water plus a bouillon cube, simmer 20 minutes. Taste, salt, done.",
    "Storage: cooked beans, rice, and soup go in the fridge within 2 hours, eaten within 3 to 4 days. Freeze beans flat in bags in meal-size portions; they keep for months.",
    "Low-energy version: a slow cooker does beans with no watching. Soak first, boil 10 minutes on the stove, then low for 6 to 8 hours.",
    "IBS or low-FODMAP: big bowls of beans are high-FODMAP. Small portions of canned, rinsed lentils or chickpeas are usually easier. The Low-FODMAP shelf has the details."
  ],
  shortcut: "Beans: sort, soak, hard boil 10 minutes, simmer 1 to 2 hours, salt late. Rice: 1 cup rice to 2 cups water, lid on, 18 minutes, then 5 minutes off the heat. Bread: flour, salt, yeast, water, wait overnight.",
  avoid: ["Don't cook red kidney beans only in a slow cooker. Raw or undercooked kidney beans can make you sick; boil them hard for 10 minutes first.", "Don't leave cooked rice out overnight. Fridge within 2 hours.", "Don't slice bread hot. It finishes cooking as it cools and goes gummy if cut early.", "Don't give up on old beans that won't soften. Very old dried beans stay hard; buy fresher next time."],
  sources: [FSIS, PHA, WP_BEAN, WP_NKB],
  m: H({ head: ["hungry", "fine", "bored"], kw: ["beans", "dried beans", "rice", "bread", "no knead", "soup", "pantry", "cheap food", "cheap meals", "budget meals", "cooking", "lentils", "staples", "from scratch", "bake", "baking", "leftovers"] })
},
{
  id: "smallengine", grp: "handy", title: "Small Engine Care: Mower, Trimmer, and Chainsaw", short: "Fresh fuel, clean air, a good spark, and winter storage", mins: 12, e: 2,
  voice: "Most dead engines are just old gas.",
  callouts: ["Pull the spark plug wire off first, so it can't start.", "Fresh fuel, plus fuel stabilizer.", "Clean the air filter. Check the spark plug.", "The same care works for trimmers."],
  steps: [
    "Safety first, every time: engine off and cool, then pull the boot off the spark plug before touching a blade, chain, or anything underneath. That stops an accidental start.",
    "Read the label or manual for two things: is the engine a 4-stroke (oil goes in its own spot) or a 2-stroke (oil mixed into the gas)? And what plug and oil it wants. Snap a photo of the label for later.",
    "Fuel: gas starts to go stale in about a month. Buy small amounts, add fuel stabilizer to the can if the gas will sit, and use ethanol-free gas if it's sold near you. Ethanol-free gas is kinder to small engines.",
    "2-stroke mix: use the exact ratio on the tool (often 50 to 1, which is 2.6 oz of 2-stroke oil per gallon, or 20 ml per liter). Mix in the can, never in the tool. Label the can.",
    "Air filter: pop the cover, look. Foam ones get washed in soapy water, dried, and lightly oiled. Paper ones get tapped clean or replaced if dark. A clogged filter means hard starts and black smoke.",
    "Spark plug: once a season, unscrew the plug with a plug socket. Light tan tip is good. Black and sooty means too rich or a dirty air filter. Wet means flooded. Replace the plug if worn; plugs are cheap. Check the gap with a gap tool if the manual lists one.",
    "Oil (4-stroke): check before each use with the engine level. Change the oil once a year or about every 50 hours, warm engine, drained into a pan. Take old oil to an auto parts store or recycling center.",
    "Blades and chains: a dull mower blade tears grass instead of cutting. Sharpen or swap once or twice a season, keeping the blade balanced. Chainsaw chains need a file sized to the chain; if the chain makes dust instead of chips, the chain is dull.",
    "Won't start, in order: fresh gas? Choke on for a cold start? Primer pushed 3 to 5 times? Spark plug wire on? Air filter clean? Plug dry and clean? If the engine starts then dies, old gas or a dirty carburetor is the usual suspect.",
    "End of season: either add stabilizer and run the engine 5 minutes so the treated gas reaches the carburetor, or run the tank dry. Change the oil, clean the deck, and store the tool dry.",
    "Low-energy version: do one thing per day. Monday the filter, Tuesday the plug. Pulling a starter cord is hard on bad days; a battery or electric model may be worth it for the next one."
  ],
  shortcut: "Pull the spark plug wire off first. Fresh fuel with stabilizer. Clean air filter, good spark plug, oil checked. Run the engine dry or add stabilizer for winter. Outdoors only.",
  avoid: ["Never run an engine in a garage, shed, or near an open window, even briefly. The exhaust is carbon monoxide and can kill without any smell.", "Don't refuel a hot engine. Let it cool; spilled gas on a hot muffler can catch fire.", "Don't tip a mower with the air filter or carburetor side down. Oil and gas run where they shouldn't.", "Don't put straight gas in a 2-stroke. It can wreck the engine in minutes."],
  sources: [CO, WP_SE, WP_SP, WP_2T],
  m: H({ head: ["fine", "bored"], loc: ["home"], kw: ["mower", "lawn mower", "lawnmower", "trimmer", "weed eater", "weed whacker", "string trimmer", "chainsaw", "small engine", "engine", "spark plug", "carburetor", "two stroke", "2 stroke", "4 stroke", "won't start", "yard", "leaf blower", "generator"] })
},
{
  id: "phonepower", grp: "grid", title: "Keep the Phone Alive: Power Banks, Solar, and Watts", short: "Stretch the battery, size a power bank, and charge from the sun or car", mins: 12, e: 1,
  voice: "Every percent you don't spend is one you don't have to make.",
  callouts: ["Save battery first: low power mode, dim screen.", "A 10,000 mAh power bank gives about 2 phone charges.", "Use solar to charge the power bank, not the phone directly.", "Hand-crank charger as a backup, enough for texts."],
  steps: [
    "Save before you charge. Turn on battery saver, dim the screen, close games and video, and turn off Bluetooth and location when you don't need them. With no signal, airplane mode helps most; a phone hunting for a tower drains fast.",
    "Text instead of calling. Texts get through when calls won't and use less power. Check messages a few times a day instead of keeping the screen on.",
    "This app, its guides, and the trackers work offline once installed. Downloaded maps and music help too.",
    "Power banks: most phones hold about 4,000 to 5,000 mAh. A 10,000 mAh bank gives about 1.5 to 2 full charges, because some energy is lost as heat. A 20,000 gives about 3 to 4. Keep one bank charged, and top the bank up every few months.",
    "Watts in plain words: watts = volts x amps. A phone charges at roughly 5 to 25 watts. Watt-hours (Wh) are the tank size: mAh x 3.7 / 1000. So a 10,000 mAh bank is about 37 Wh. Airlines usually cap carry-on banks at 100 Wh.",
    "Solar: a folding panel of 20 to 30 watts is the useful size for phones. In real sun you'll get maybe half the label. Charge a power bank during the day, then charge the phone from the bank at night. Phones get cranky with clouds and stop and start.",
    "Aim the panel straight at the sun, move the panel every hour or two, and keep the bank and phone in the shade. Heat slows charging and wears batteries.",
    "Car: a car charger works with the engine running. Run the car outdoors in open air, never in a garage. A car battery alone can be drained in a few hours, then the car won't start.",
    "Other sources: hand-crank radios with a USB port give a little, enough for a text. Laptops charge phones from their battery. Some portable power stations run phones for days.",
    "Batteries last longer kept between about 20% and 80%, and away from heat and freezing. Don't leave a phone or bank on a hot dashboard.",
    "Make a short power plan for your household: which banks, where they live, who charges what, and the order you'd use them in. Write it in the folder or the Notes here."
  ],
  shortcut: "Battery saver, dim, airplane mode when there's no signal, text instead of calling. 10,000 mAh is about 2 charges. Solar charges the bank by day. Charge from the car only outdoors with the engine running.",
  avoid: ["Never run a car or generator in a garage to charge things, even with the door open. Carbon monoxide can kill without any smell.", "Don't leave batteries in a hot car or in direct sun.", "Don't use swollen, puffy, or hot power banks. Take them to battery recycling.", "Don't buy tiny solar panels under about 10 watts. They rarely charge anything useful."],
  sources: [READYPO, CO, WP_PB, WP_SOL],
  m: G({ head: ["anxious", "fine"], kw: ["phone battery", "battery", "charge phone", "charging", "power bank", "battery pack", "portable charger", "solar", "solar panel", "solar charger", "watts", "mah", "power outage", "no power", "blackout", "car charger"] })
},
{
  id: "generator", grp: "grid", title: "Generator Safety: Fuel, Cords, and Carbon Monoxide", short: "Run it far outside, plug things in the safe way, and store fuel right", mins: 10, e: 2,
  voice: "A generator outside keeps the lights on. One inside is how people die in storms.",
  callouts: ["Generator outside, 20 feet from the house.", "Carbon monoxide alarms inside.", "Heavy-duty cords, or a transfer switch put in by an electrician.", "Let it cool before adding fuel."],
  steps: [
    "Outside only. At least 20 feet (6 meters) from the house, with the exhaust pointed away from doors, windows, and vents. Never in a garage, carport, porch, basement, or shed, even with the door open.",
    "Put battery CO alarms inside on every sleeping floor, and test them before you need them. If one goes off, or anyone gets a headache, dizziness, or nausea, everyone outside to fresh air and call 911.",
    "Keep the generator dry. Run the generator on a flat spot under an open canopy if it's raining. Dry your hands before touching the generator.",
    "Plugging in, the simple way: heavy-duty outdoor extension cords run from the generator to the things you need. Check the cord is rated for the load (look for the watts or amps on the tag) and not cut or crushed.",
    "Plugging in, the whole-house way: an electrician installs a transfer switch or interlock. Then you can run chosen circuits safely. This is worth it if outages are common where you live.",
    "Never plug a generator into a wall outlet (backfeeding). It can shock or kill utility workers down the line and start a fire in your house.",
    "Pick a generator size that fits your needs. Add the running watts of what you'll use at once (fridge, a fan or space heater, phone chargers, medical gear) and allow extra for motors that surge at start. The label on each device lists watts.",
    "Fridge strategy: you don't need to run the fridge all day. A few hours on, a few hours off, door closed, keeps the food cold and saves fuel.",
    "Refuel only when the generator is off and cool. Spilled gas on a hot engine can catch fire.",
    "Store fuel in approved cans, outside the house, away from heat. Add stabilizer if it will sit longer than a month. Keep only what you can use in a few months.",
    "Medical needs (CPAP, oxygen, powered wheelchair, fridge meds): tell your power company and local emergency office ahead of time. Many places keep a list and check on people.",
    "Battery power stations are a quieter, indoor-safe option for small loads like phones, lights, and a CPAP. They don't make exhaust."
  ],
  shortcut: "Run the generator at least 20 feet from the house with the exhaust pointed away, and put carbon monoxide (CO) alarms inside. Connect with extension cords or a transfer switch, never by plugging into a wall outlet. Turn it off and let it cool before refueling.",
  avoid: ["Never run a generator, grill, or camp stove indoors or in a garage. Carbon monoxide has no smell and kills sleeping people first.", "Never backfeed through a wall outlet or dryer plug.", "Don't use thin indoor extension cords. They overheat.", "Don't store gas in the house or in milk jugs."],
  sources: [CO, READYPO, WP_TS, WP_GEN],
  m: G({ head: ["anxious", "fine"], kw: ["generator", "portable generator", "carbon monoxide", "co alarm", "backfeed", "transfer switch", "interlock", "extension cord", "power outage", "blackout", "storm", "hurricane", "ice storm", "fuel", "gas can", "cpap"] })
},
{
  id: "waterhome", grp: "grid", title: "Water at Home: Store It, Stretch It, Catch It", short: "How much to keep, how to store it, and rain collection basics", mins: 12, e: 2,
  voice: "Water's boring right up until the tap coughs.",
  callouts: ["Store 1 gallon per person per day.", "The water heater holds clean water you can drain.", "Fill the tub before a storm.", "Rainwater is for plants unless you treat it."],
  steps: [
    "How much: at least 1 gallon (about 4 liters) per person per day, for drinking and basic washing. Aim for 3 days to start, 2 weeks if you have room. Hot weather, illness, and nursing can double that amount. Pets need water too.",
    "Easiest start: sealed store-bought water. Keep the water in the original containers in a cool, dark place, and use it by the date.",
    "Filling your own: food-grade containers only, cleaned and rinsed. Fill from the tap, cap tightly, label the date, and replace every 6 months. Don't reuse milk jugs; they're hard to clean and break down.",
    "Keep stored water off concrete floors in the sun and away from gas, paint, and chemicals; plastic can pick up fumes.",
    "Hidden water if the taps stop: the water heater tank (turn off its power or gas first, let it cool, drain from the bottom valve), the toilet tank (not the bowl, and not if it has a cleaner tablet), ice cubes, and canned fruit and vegetable liquid.",
    "When a storm is coming, fill the bathtub for flushing and washing, and fill pots and jugs for drinking.",
    "Stretching your water: drink what you need, don't ration. Save on everything else: wipes or a basin for washing, paper plates, and flush with saved wash water.",
    "Unsure tap or stored water: boiling is best. Bring the water to a full rolling boil for 1 minute (3 minutes at high elevation). The Make Water Safe to Drink guide has the details.",
    "Bleach if you can't boil: plain unscented bleach. For the common 5 to 9% strength, 8 drops per gallon or 2 drops per liter, stir, wait 30 minutes. Double the bleach if the water is cloudy or very cold. Check the label first.",
    "Rain catchment: a barrel under a downspout with a screen on top for bugs and leaves. A first-flush diverter dumps the dirtiest first rain off the roof. Great for gardens, pets' outdoor water, flushing, and washing.",
    "Rain is not safe to drink straight off a roof. It picks up bird droppings, roofing grit, and germs. Filter and boil or treat it first.",
    "Rules about collecting rain differ by place. Most areas allow barrels, some limit size, and a few offer rebates. Search your city or county name plus \"rain barrel\"."
  ],
  shortcut: "1 gallon per person per day, 3 days minimum, 2 weeks better. Food-grade, sealed, dated, swapped every 6 months. Boil, or 8 drops of bleach per gallon. Rain water is for plants unless treated.",
  avoid: ["Don't drink from radiators, boilers, waterbeds, pools, or the toilet bowl.", "Don't use scented, splash-less, or color-safe bleach for water.", "Don't store water next to fuel or chemicals.", "Don't drink rain or creek water untreated."],
  sources: [READYW, CDCW, WP_RWH],
  m: G({ head: ["anxious", "fine"], kw: ["water", "water storage", "store water", "drinking water", "emergency water", "rain barrel", "rainwater", "rain catchment", "water heater", "bleach", "boil water", "water outage", "no water", "boil notice"] })
},
{
  id: "nofridge", grp: "grid", title: "Food Without a Fridge", short: "What to keep, what to toss, and how to eat well with no power", mins: 10, e: 1,
  voice: "Eat the fridge first, the freezer second, the pantry last.",
  callouts: ["Keep doors shut, with a thermometer inside.", "Cooler with ice and frozen water jugs.", "Food that doesn't need a fridge.", "Produce that keeps in a cool spot."],
  steps: [
    "Power just went out: keep the fridge and freezer doors closed. A closed fridge stays safe about 4 hours. A full freezer about 48 hours, a half-full one about 24.",
    "Ahead of time: keep a cheap appliance thermometer in each. 40°F (4°C) or below in the fridge, 0°F (-18°C) in the freezer. Fill empty freezer space with frozen water jugs. They keep the freezer cold longer and become drinking water later.",
    "Eat in order: fridge leftovers and soft stuff first, then thawing freezer food (cooked right away), then the pantry.",
    "Past 4 hours above 40°F: toss meat, fish, poultry, eggs, leftovers, milk, soft cheese, and cooked rice and pasta. Hard cheese, butter, fresh whole fruit and vegetables, jams, mustard, and ketchup usually keep. The FoodSafety.gov chart (in sources) lists everything.",
    "Never taste-test to decide. Bad food often looks and smells fine.",
    "A cooler stretches the safe time: ice, frozen jugs, or gel packs, with the most perishable things on the bottom. Open the cooler as little as possible. Dry ice works for longer outages; handle with gloves and keep air flowing.",
    "Shelf-stable stockpile, no cooking needed: peanut butter, canned beans, tuna, chicken, chili, soup, fruit, crackers, cereal, nuts, dried fruit, shelf-stable milk, protein bars. Buy what you'll actually eat and rotate it.",
    "Fresh food that keeps without a fridge: potatoes, onions, garlic, winter squash, apples, cabbage, carrots, and citrus last weeks somewhere cool, dark, and dry. Keep potatoes and onions apart.",
    "Eggs: if they were sold unrefrigerated (much of the world), they can stay on the counter for a couple of weeks. If they were sold cold (U.S., Canada), they've been washed and need to stay cold.",
    "Hot weather means faster spoilage. Shorten every time above by a lot, and keep food in the coolest room.",
    "Diet notes: if you're low-FODMAP, diabetic, or on a texture-modified diet, stock a few days of your safe foods specifically. Generic emergency kits rarely fit."
  ],
  shortcut: "Keep the fridge and freezer doors shut. The fridge stays cold about 4 hours, a full freezer about 48. Eat fridge, then freezer, then pantry. Toss perishables after 4 hours over 40°F. Never taste-test.",
  avoid: ["Don't taste food to check if it's safe.", "Don't refreeze food that's fully thawed and warm.", "Don't keep food outside in the snow; sun and animals make it unreliable. Use a cooler.", "Don't run a grill or camp stove indoors to cook. Cook outside."],
  sources: [FSPO, FSISE, WP_RC],
  m: G({ head: ["hungry", "anxious", "fine"], kw: ["fridge", "refrigerator", "freezer", "no fridge", "food safety", "power outage food", "cooler", "dry ice", "shelf stable", "pantry", "spoiled", "keep or toss", "food storage", "root cellar", "eggs"] })
},
{
  id: "offlib", grp: "grid", title: "An Offline Library: Wikipedia and More on Your Phone", short: "Optional free downloads, what size fits your phone, and how to set it up", mins: 10, e: 1,
  voice: "Pick the size that fits. Pictures cost the most space.",
  callouts: ["A free reader app.", "A memory card for the big downloads.", "A whole encyclopedia, no internet needed.", "Download it while on Wi-Fi."],
  steps: [
    "This offline library is optional and separate from Spare Brain. The library adds nothing to this app's size. It's for people who want a whole encyclopedia that works with no internet.",
    "You'll need the free, open-source offline reader app (linked in sources; search your app store for \"offline Wikipedia\"). It's made by a nonprofit and has no ads.",
    "Check your free space first: phone Settings, then Storage. Leave at least a few GB free so the phone keeps running well.",
    "Small and useful (fits almost any phone): the medical encyclopedia without pictures, about 1.0 GB (1.7 GB with pictures), and the best-of Wikipedia without pictures, about 2.6 GB. Together, about 3.6 GB.",
    "For off-grid and fix-it skills: an appropriate-tech wiki, about 555 MB, and a repair guide library, about 3.3 GB.",
    "Middle size: best-of with pictures, about 6.5 GB. Or the short opening summary of every article, about 13 GB.",
    "Everything: all of English Wikipedia without pictures, about 49 GB, or with pictures, about 119 GB. That's laptop or memory card territory.",
    "Sizes are as of late 2026 and grow a little each year. The app shows the current size before you download.",
    "Download on Wi-Fi, plugged in. Big files take a while; the small set is usually under an hour on home internet.",
    "Memory card: if your phone has a card slot, a 128 GB card holds the full version. Format the card as exFAT (the phone or app usually offers this). Older FAT32 cards can't hold any single file over 4 GB.",
    "Update once or twice a year if you want, or never. An old copy still works fine.",
    "Bookmark the articles you use most inside the reader, and tell the household the library is there."
  ],
  shortcut: "Optional. Free offline reader app. Start with the medical and best-of editions without pictures (about 3.6 GB). Wi-Fi, plugged in. Use a memory card for the full edition with pictures.",
  avoid: ["Don't fill your phone to the top. A nearly full phone gets slow and glitchy.", "Don't download big files on cell data; it can burn through a plan.", "Don't pay for offline Wikipedia apps. The good one is free.", "Don't trust the offline library for current events or drug doses. It's a snapshot, and medical decisions need a pro."],
  sources: [KIWIX, WAY, AOK, WPDD],
  m: G({ head: ["bored", "fine"], kw: ["wikipedia", "offline wikipedia", "encyclopedia", "offline library", "offline", "no internet", "kiwix", "wikimed", "download", "memory card", "sd card", "storage", "reference", "research"] })
},
{
  id: "preserve", grp: "grid", title: "Preserving Food: Canning, Drying, Fermenting", short: "Tested methods, the botulism rules, and what's safe to keep", mins: 12, e: 2,
  voice: "Use a tested recipe every time. Botulism doesn't care how good grandma's was.",
  callouts: ["Water-bath canner for high-acid food like tomatoes and fruit.", "Dry food at low heat, slowly.", "Keep fermenting food under the salt water.", "Store on a cool, dark shelf. Check the lid seals."],
  steps: [
    "Pick the easiest method for the food. Freezing is simplest if your power is reliable. Drying needs little gear. Fermenting needs a jar and salt. Canning needs the most care.",
    "Canning rule one: only tested recipes, from the USDA home canning guide or a current canning book from a jar maker (the National Center for Home Food Preservation is in sources). Old family recipes and internet improvising are how botulism happens.",
    "High-acid foods (most fruit, jams, pickles, and tomatoes with added lemon juice or citric acid) can go in a boiling-water canner.",
    "Low-acid foods (plain vegetables, beans, meat, soups, stock) need a pressure canner. Never water-bath them. Boiling water isn't hot enough to kill botulism spores.",
    "If you live above 1,000 feet (300 m), recipes need longer times or more pressure. Tested recipes include an altitude chart. Look up your elevation once and write it on the recipe.",
    "Canning basics: clean jars, new flat lids, leave the headspace the recipe says, wipe the rims, and start the timer only once the water is at a full boil. Let jars cool 12 to 24 hours without touching them.",
    "Check seals: press the lid center. If the lid doesn't flex or pop, the jar sealed. If the lid does flex, refrigerate that jar and eat the food within a few days. Take the rings off, label with the date, and use within about a year for best quality.",
    "Botulism warning signs: a bulging or leaking lid, liquid spurting when opened, foam, a cloudy look, or an off smell. Don't taste the food. Bag the jar and throw it out. Bad jars can also look perfectly fine, which is why the recipe rules matter.",
    "Drying: a dehydrator at about 135°F (57°C) for fruit and vegetables, or the oven on its lowest setting with the door cracked. Slice evenly and thin. Dry until leathery or crisp, cool, then store airtight in a cool, dark place.",
    "Jerky: heat meat to 160°F (71°C), or 165°F (74°C) for poultry, before or after drying. Drying alone doesn't kill germs in meat.",
    "Fermenting sauerkraut: shred cabbage and mix in non-iodized salt, about 3 tablespoons per 5 pounds (about 2% by weight). Pack the cabbage into a jar until the juice covers it, and keep the cabbage under the brine with a weight.",
    "Leave the jar at room temperature, ideally 65–75°F (18–24°C), for 3 to 6 weeks, then refrigerate. A thin white film on top can be skimmed off. Pink, slimy, fuzzy mold, or a rotten smell means toss the batch.",
    "Garlic or herbs in oil must stay in the fridge and be used within a few days. At room temperature they're a botulism risk.",
    "Low-energy version: drying and fermenting can be done seated and in small batches. Canning means a heavy pot of boiling water, so have a helper lift the pot, or stick to small jars and batches."
  ],
  shortcut: "Tested recipes only. Water bath for high-acid, pressure canner for low-acid. Check seals. Bulging or spurting means toss the jar, no tasting. Dry low and slow. Keep ferments under the brine.",
  avoid: ["Don't water-bath vegetables, beans, meat, or soup.", "Don't use old or untested recipes, or oven or dishwasher 'canning'.", "Don't taste a suspect jar. Throw it out.", "Don't keep garlic in oil at room temperature.", "Don't reuse flat lids for canning."],
  sources: [NCHFP, BOT, WP_CAN, WP_SK],
  m: G({ head: ["hungry", "fine", "bored"], kw: ["canning", "can food", "preserving", "preserve food", "pressure canner", "water bath", "jars", "botulism", "dehydrate", "dehydrator", "drying food", "jerky", "ferment", "fermenting", "sauerkraut", "pickles", "jam", "food storage"] })
},
{
  id: "nopower", grp: "grid", title: "Cooking Without Power", short: "Camp stoves, grills, and retained-heat cooking, done safely", mins: 8, e: 1,
  voice: "Flames go outside. Every time.",
  callouts: ["Camp stove, outside only.", "Grill well away from the house.", "An insulated box keeps hot food cooking without fuel.", "Extinguisher and water close by."],
  steps: [
    "The rule that matters most: grills, charcoal, camp stoves, and generators go outside, never in the house or garage, even with the door open. They make carbon monoxide, which you can't see or smell.",
    "If you have a gas range, the burners can often be lit with a match when the power is out. The oven usually won't work if it has electronic controls. Keep a battery carbon monoxide alarm running either way.",
    "Some single-burner butane stoves are labeled for indoor use. Follow the label exactly, crack a window, and keep the alarm on. If you're unsure, cook outside.",
    "A camp stove is the easiest outdoor setup: a sturdy table, out of the wind, nothing hanging overhead. Small propane cylinders get stored outside or in a shed, never indoors.",
    "Charcoal or gas grill: at least 10 feet (3 m) from the house and away from eaves and overhangs. Put cooled ashes in a metal can and wait about 2 days before they go in the trash.",
    "Retained-heat cooking saves fuel and effort: bring a lidded pot to a full boil for a few minutes, then put the pot in a cooler or box packed with blankets or towels. The food keeps cooking for hours with no flame.",
    "Rice takes about an hour in the box. Soaked beans and stews take 3 to 4 hours. Before eating, make sure the food is still steaming hot. If the food has cooled to warm, bring it back to a boil first.",
    "Easier still: no-cook meals. Canned food can be eaten cold from the can. Wraps, peanut butter, tuna, crackers, and cereal with shelf-stable milk all work.",
    "One-pot meals keep it simple: pasta, rice, canned beans, and canned meat. Less fuel, fewer dishes, less standing.",
    "Grease fire: put a lid on the pan and turn off the fuel. Never throw water on burning grease. Keep an extinguisher or a bucket of water nearby for anything else.",
    "Seated option: set the stove on a table at a height you can reach from a chair, with everything you need on the table before you light the stove."
  ],
  shortcut: "Flames outside only, never in the garage. Grill 10 feet from the house. Boil, then wrap the pot in blankets to finish cooking. No-cook meals count. Lid on a grease fire, no water.",
  avoid: ["Don't use a grill, charcoal, or camp stove indoors or in the garage.", "Don't heat the house with the oven or stove.", "Don't store propane cylinders indoors.", "Don't put water on a grease fire.", "Don't eat retained-heat food that has cooled to lukewarm without reboiling it."],
  sources: [READYPO, CO, WP_TC, WP_CS],
  m: G({ head: ["hungry", "fine"], kw: ["cook", "cooking", "no power", "power outage", "camp stove", "grill", "charcoal", "propane", "butane", "hay box", "retained heat", "thermal cooking", "no-cook", "outage meals", "carbon monoxide"] })
},
{
  id: "sanitation", grp: "grid", title: "Toilets and Washing Without Running Water", short: "Bucket toilets, handwashing, and keeping clean when the taps stop", mins: 8, e: 1,
  voice: "Nobody likes this one. A little prep makes it no big deal.",
  callouts: ["Bucket with a seat and a bag liner.", "Cover each use with sawdust or litter.", "Wash station: jug, soap, basin.", "Tied bags wait in a lidded can outside."],
  steps: [
    "First, find out why. If only the water is off and the sewer still works, you can flush by pouring about a gallon (4 L) of saved wash water straight into the bowl.",
    "If the sewer is broken or backing up (flooding, earthquake, a boil notice that mentions sewage), don't flush. Use a bucket toilet until you're told it's fixed.",
    "Bucket toilet: a sturdy 5-gallon bucket, two heavy-duty trash bags as a liner, and a snap-on toilet seat lid (sold cheap at hardware and camping stores). Or bag the bowl of your existing toilet after emptying the water out of it.",
    "Balance or mobility issues: a bucket is low and tippy. A bedside commode from a pharmacy or medical supply store is steadier, has arms, and uses the same bags. Put it next to something solid you can hold.",
    "After each use, cover the waste with a scoop of sawdust, cat litter, peat, or shredded paper. That keeps the smell down. Keep the lid closed.",
    "Peeing into a separate container cuts the smell and fills the bag much more slowly. Ask local officials where you're allowed to dump urine.",
    "When the bag is about half full, tie the inner bag off, then tie the outer bag. Keep tied bags in a lidded outdoor trash can until your trash service or local emergency office says how to dispose of them.",
    "Handwashing station: a water jug with a spigot over a basin, plus soap and a towel. Wash for 20 seconds, especially after the toilet and before food. Hand sanitizer (at least 60% alcohol) works when hands aren't visibly dirty.",
    "Staying clean: a basin sponge bath, no-rinse wipes or body wash, and dry shampoo. Faces, armpits, and private areas first. That's plenty.",
    "Dishes: paper plates and bowls save water. Otherwise, wash in one basin, rinse in a second, and let them air dry.",
    "Kit to keep in one bin: bucket and seat lid, a roll of heavy bags, a bag of litter or sawdust, gloves, wipes, sanitizer, and a few gallons of water just for washing."
  ],
  shortcut: "Sewer working: flush with a gallon of wash water. Sewer broken: bucket or commode, double bag it, cover the waste after each use, tie the bag off at half full, lidded can outside. Wash hands 20 seconds.",
  avoid: ["Don't flush if the sewer is backing up.", "Don't use a wobbly bucket if your balance is off. Use a commode.", "Don't mix bleach into the bags. It can react with urine and give off fumes.", "Don't use your drinking water for flushing."],
  sources: [HYG, WP_BT, READYW],
  m: G({ head: ["anxious", "fine"], kw: ["toilet", "bucket toilet", "no water", "sanitation", "sewer", "flush", "commode", "hygiene", "handwashing", "wash hands", "sponge bath", "camping toilet", "water outage", "boil notice", "wipes"] })
},
{
  id: "tempcomfort", grp: "grid", title: "Staying Cool and Warm Without AC or Heat", short: "Shade, airflow, layers, and the danger signs, when the system is out", mins: 8, e: 1,
  voice: "Change the room before you change your plans. Change your plans before you get sick.",
  callouts: ["Curtains shut on the sunny side.", "Fan blowing over ice, plus a damp cloth on your skin.", "Layers, a hat, and something warm.", "Watch the room's temperature on a thermometer."],
  steps: [
    "Heat first. During the day, close curtains and blinds on the sunny side. Light-colored or reflective ones work best. Open windows at night, or whenever it's cooler outside than inside.",
    "Use a fan to move cool air, not to blow hot air on you. In the high 90s°F (mid 30s°C) and up, a fan alone won't keep you safe. Add water: a damp cloth on your neck, a cool foot bath, or a spray bottle in front of the fan, with a bowl of ice nearby.",
    "Drink water before you're thirsty. Eat lighter, cooler meals. Stay on the lowest floor. Skip the oven.",
    "Go somewhere cool for a few hours if you can: a cooling center, library, or store. Your local emergency office or 211 (U.S.) can tell you where cooling centers are.",
    "Some conditions and medicines, including MS, heart problems, and diuretics, make heat hit harder. Ask your pharmacist if yours raise heat risk, and start cooling down sooner.",
    "Danger signs: heavy sweat, dizziness, or nausea means heat exhaustion, so cool down now. Hot skin, confusion, or fainting means heat stroke. Call emergency services. The Overheating guide under Emergencies has the details.",
    "Cold next. Pick one small room, ideally interior with few windows, and close it off. Hang blankets over doorways and windows. Everyone in one room shares body heat.",
    "Dress in layers: wool or synthetic, not cotton. Add a hat, warm socks, and a blanket under you as well as on top. A sleeping bag, or a blanket tent over the bed, holds heat well.",
    "Warm drinks and regular meals help your body make heat. Skip alcohol; it makes you feel warm while you lose heat faster.",
    "Hot water bottles help, but fill them with hot tap water, not boiling. If you have numbness or reduced feeling, wrap them in a towel and check your skin. Burns can happen without pain.",
    "Space heaters: indoor-rated only, 3 feet (1 m) from anything that can burn, plugged straight into the wall, and turned off when you sleep or leave the room. Never use the oven, grill, or camp stove for heat.",
    "Hypothermia signs: shivering, confusion, slurred speech, fumbling, very sleepy. Get warm and dry right away, and call emergency services if the person isn't improving or the person is confused.",
    "Watch the room temperature. Long stretches below about 65°F (18°C) or above about 90°F (32°C) are risky, especially for older or disabled people. That's the point to go somewhere else."
  ],
  shortcut: "Hot: curtains shut by day, windows open at night, fan plus water, drink, go somewhere cool. Cold: one small room, layers, hat, warm drinks. Never heat with a stove or grill. Know the danger signs.",
  avoid: ["Don't heat the house with the oven, a grill, or a camp stove.", "Don't rely on a fan alone in extreme heat.", "Don't drink alcohol to warm up.", "Don't run a space heater on an extension cord or while you sleep.", "Don't wait until you feel sick to leave a dangerous room."],
  sources: [READYH, CDCH, READYWW, CDCHYPO, CO],
  m: G({ head: ["anxious", "fine"], kw: ["heat", "hot", "too hot", "no ac", "air conditioning", "ac out", "heat wave", "fan", "cooling center", "cold", "too cold", "no heat", "furnace out", "winter storm", "freeze", "space heater", "hypothermia", "layers", "blankets"] })
},
{
  id: "growfood", grp: "grid", title: "Growing Some of Your Own Food", short: "Start small: pots or one raised bed, easy crops, and less work", mins: 10, e: 2,
  voice: "One bed you keep up beats five you give up on.",
  callouts: ["Raised bed at sitting height.", "Pots work too. Big ones.", "Water the soil at the base, not the leaves.", "Mulch on top keeps the soil damp."],
  steps: [
    "Find your season first. Look up your last spring frost and first fall frost dates (search \"last frost date\" plus your town), and your hardiness zone. The U.S. map is in sources; most countries have their own. A local garden center or extension office knows both.",
    "Start small: three to five big pots, or one raised bed. You can grow more next year once you know what you'll keep up with.",
    "Sun: tomatoes, peppers, squash, and beans need 6 to 8 hours of direct sun. Lettuce, spinach, herbs, and kale get by on 3 to 4.",
    "Easy first crops: lettuce, radishes, bush beans, zucchini, cherry tomatoes, herbs like basil and parsley, and potatoes in grow bags.",
    "Cool-season crops (lettuce, peas, spinach, radishes) go in around the last frost and again in late summer. Warm-season crops (tomatoes, peppers, beans, squash) go in once nights stay above about 50°F (10°C). In hot climates, the main season may be fall through spring.",
    "Containers: at least 5 gallons (20 L) for a tomato or pepper, with drainage holes. Fill with potting mix, not garden dirt; dirt packs down in pots.",
    "Raised bed: 24 to 30 inches (60–75 cm) tall lets you garden from a chair or standing without bending. Keep the bed no wider than 4 feet (1.2 m), or 2 feet if you can only reach from one side. Fill with garden soil mixed with compost.",
    "Water deeply at the base of the plant, in the morning. Check by pushing a finger into the soil. Dry an inch (2–3 cm) down means water. A soaker hose or drip line on a cheap timer saves a lot of energy.",
    "Mulch: 2 to 3 inches of straw, shredded leaves, or wood chips around the plants. Mulch holds water, blocks weeds, and means less work. Keep mulch an inch away from stems.",
    "Feed with compost, or a balanced fertilizer used as the label says. More isn't better.",
    "Pests: look under the leaves a couple of times a week. Pick off big bugs, spray aphids off with water, and use netting against birds and caterpillars. Most damage is cosmetic.",
    "Harvest often. Beans, zucchini, and herbs make more when you keep picking.",
    "Low-energy gear: long-handled tools, a garden kneeler that flips into a seat, a wheeled cart, and a hose reel by the bed."
  ],
  shortcut: "Look up your frost dates. Start with pots or one raised bed in full sun. Easy crops first. Potting mix in pots. Water at the roots in the morning, mulch, harvest often.",
  avoid: ["Don't start big. Burnout kills more gardens than bugs.", "Don't use garden dirt in pots.", "Don't plant warm-season crops before the nights warm up.", "Don't overdo fertilizer.", "Don't water the leaves in the evening; it invites disease."],
  sources: [PHZ, WP_HZ, WP_RB, WP_CG, WP_MUL],
  m: G({ head: ["bored", "fine"], kw: ["garden", "gardening", "grow food", "vegetables", "vegetable garden", "raised bed", "container garden", "pots", "tomatoes", "lettuce", "herbs", "frost date", "hardiness zone", "planting", "mulch", "watering"] })
},
{
  id: "seedcompost", grp: "grid", title: "Saving Seeds and Making Compost", short: "Free seeds from this year's plants, and turning scraps into soil", mins: 8, e: 1,
  voice: "Seeds and soil, for free. Mostly you just wait.",
  callouts: ["Dry seeds on a screen.", "Store seeds in envelopes inside a sealed jar.", "Compost: layer greens (food scraps) and browns (dry leaves).", "Dark, crumbly, smells like earth: it's done."],
  steps: [
    "Seed saving: start with plants that come true from seed. Beans, peas, lettuce, and tomatoes are easiest. They need to be heirloom or open-pollinated varieties, not hybrids (marked F1). Hybrid seeds grow into something different.",
    "Skip squash, pumpkins, melons, and corn at first. They cross with each other and need more care to save true seed.",
    "Beans and peas: leave a few pods on the plant until they're brown and rattle. Shell them and dry the seeds another week or two on a screen or plate.",
    "Tomatoes: scoop seeds and goo from a ripe tomato into a jar with a little water. Leave the jar 2 to 4 days until a film forms, rinse the seeds in a strainer, and dry them on a plate or coffee filter.",
    "Lettuce: let one plant bolt (grow tall and flower), wait for the fluffy seed heads, then shake them into a paper bag.",
    "Store seeds bone dry, in paper envelopes inside an airtight jar, somewhere cool, dark, and dry. The fridge works. Write the plant and year on each envelope. Most last 2 to 5 years.",
    "Test old seeds: put 10 on a damp paper towel in a plastic bag. Count how many sprout in a week. 7 of 10 means 70%, so plant a little extra.",
    "Compost: mix greens (fruit and vegetable scraps, coffee grounds, tea, fresh grass) with browns (dry leaves, plain cardboard, paper, straw). Use roughly 1 part greens to 2 or 3 parts browns.",
    "Keep the pile as damp as a wrung-out sponge. Too wet and smelly means add browns. Dry and not breaking down means add water or greens.",
    "Hot or cold: turning the pile every week or two makes compost in about 2 to 3 months. Never turning the pile works too; it just takes about a year. The no-turn way is fine for low energy.",
    "Leave out meat, fish, dairy, oils, pet or human waste, and diseased plants. They bring pests and smells.",
    "Compost is done when it's dark, crumbly, and smells like soil. Spread it on beds or mix it into potting soil.",
    "No yard: a worm bin under the sink, a sealed countertop bin for a community drop-off, or burying scraps a foot deep in a bed. Check what your city collects, since some take food scraps."
  ],
  shortcut: "Save seed from heirloom beans, peas, lettuce, and tomatoes. Dry them completely and store them in envelopes in a sealed jar. Compost: 1 part greens to 2–3 parts browns, damp like a sponge. Turn the pile, or just wait a year.",
  avoid: ["Don't save seed from hybrid (F1) plants and expect the same plant.", "Don't store seeds damp or in the heat.", "Don't compost meat, dairy, oil, or pet waste.", "Don't let the pile get soggy. Add browns."],
  sources: [SSE, WP_SS, EPAC, WP_COMP],
  m: G({ head: ["bored", "fine"], kw: ["seeds", "seed saving", "save seeds", "heirloom", "open pollinated", "compost", "composting", "compost bin", "worm bin", "food scraps", "greens and browns", "soil", "germination"] })
},
{
  id: "chickens", grp: "grid", title: "Backyard Chickens: Is It for You?", short: "Rules to check, real costs, safe coops, and daily care", mins: 10, e: 2,
  voice: "Check the rules, lock the coop, wash your hands. The hens handle the rest.",
  callouts: ["Pen wrapped in strong wire mesh, coop locked at night.", "Feeder and water, always full.", "Nest box: collect eggs every day.", "Wash or sanitize your hands after."],
  steps: [
    "Check the rules first. Cities, counties, and HOAs often limit how many hens you can keep, ban roosters, or require a permit. Search your city name plus \"backyard chickens\", or call city hall.",
    "Know the commitment: food and water daily, eggs daily, cleaning weekly. Hens live 6 to 10 years, but laying slows a lot after year 2 or 3. Trips need a chicken sitter.",
    "Start with 3 or 4 hens. They're social and get stressed alone. No rooster is needed for eggs.",
    "Space: about 4 square feet (0.4 m²) per bird inside the coop and about 10 square feet (1 m²) each in the run. One nest box per 3 or 4 hens, plus a roost bar higher than the nest boxes.",
    "Predators are the biggest danger. Use hardware cloth (stiff welded mesh) instead of chicken wire, which keeps chickens in but doesn't keep raccoons out. Bury the mesh or lay a mesh apron a foot out from the base. Lock the coop every night.",
    "Feed: layer feed for laying hens, crushed oyster shell in a separate dish for strong eggshells, and clean water at all times. Keep treats and scraps under about a tenth of what they eat.",
    "Don't feed them avocado, raw dried beans, chocolate, or anything moldy.",
    "Eggs: collect every day. Leave clean eggs unwashed; they keep on the counter for a couple of weeks. Once washed, refrigerate them.",
    "Germs: chickens can carry salmonella even when they look healthy. Wash your hands after touching birds, eggs, or anything in the coop. Keep sanitizer at the gate, wear dedicated shoes, and keep birds out of the house. Don't kiss or snuggle them.",
    "Higher risk from those germs: kids under 5, adults over 65, and anyone with a weakened immune system, including people on immune-suppressing medication. Gloves and extra handwashing help.",
    "Bird flu: if several birds get sick or die suddenly, don't handle them barehanded. Call your state or national agriculture department or a vet.",
    "Weather: shade and extra water in heat. In cold, keep the coop dry and draft-free but ventilated up high. A heated water base keeps water from freezing.",
    "Low-energy setup: a big feeder and waterer that last a week, an automatic coop door, and deep litter (keep adding shavings, then clean out twice a year)."
  ],
  shortcut: "Check local rules first. 3–4 hens, no rooster needed. Cover coop openings with hardware cloth (strong wire mesh) and lock the coop every night. Layer feed, oyster shell, water always. Collect eggs daily. Wash hands after.",
  avoid: ["Don't use chicken wire alone against predators.", "Don't keep just one hen.", "Don't bring chickens indoors or kiss them.", "Don't wash eggs and then leave them on the counter.", "Don't handle sick or dead birds barehanded."],
  sources: [CDCPOUL, WP_COOP],
  m: G({ head: ["bored", "fine"], kw: ["chickens", "backyard chickens", "hens", "coop", "chicken coop", "eggs", "fresh eggs", "poultry", "layer feed", "rooster", "salmonella", "bird flu", "homestead", "farm animals"] })
},
{
  id: "mending", grp: "grid", title: "Mending Clothes: Hems, Patches, Darning", short: "Fix hems, rips, worn knees, and holey socks, seated and simple", mins: 10, e: 1,
  voice: "Small stitches, good light, no rush. Visible mends are in style anyway.",
  callouts: ["Hem: tiny stitches that barely catch the front fabric.", "Patch the worn spot, like a knee.", "Fix a sock hole: stitch rows across, then weave through them.", "Magnifier and a needle threader help."],
  steps: [
    "Kit: a pack of assorted hand needles, a needle threader, all-purpose polyester thread in black, white, navy, and gray, small sharp scissors, pins, a seam ripper, safety pins, iron-on patches, and fusible hem tape. For buttons, see the Sew a Button guide.",
    "Make it easy on your eyes and hands: a bright lamp or magnifier lamp, the threader, and a needle with a big eye. Sit at a table with everything in a tray.",
    "Thread: cut a piece about as long as your arm. Use the thread single, not doubled, for hems and seams. Tie a small knot at the end.",
    "Fallen hem: fold the hem back where it was, press the fold with an iron or your fingers, and pin it. Working from the inside, take a tiny bite of the outer fabric (one or two threads), then slide the needle along inside the fold about 1/4 to 1/2 inch (6–12 mm). Repeat. Tiny bites keep the stitches invisible from outside.",
    "No-sew hem: fusible hem tape between the layers, then a hot iron as the package says. Good for pants and curtains. It may need redoing after many washes.",
    "Split seam: turn the garment inside out and sew along the old stitch line with a backstitch. Take a stitch forward, come back halfway, and repeat. It's strong and easy.",
    "Worn or torn knees: iron a patch on the inside or outside, then stitch around the edge with small stitches so it lasts through washing. A contrasting patch looks deliberate, and it is.",
    "Sock or sweater hole: stretch the hole over a darning egg, a lightbulb, or an orange. Sew rows of running stitches across the hole, a little beyond the edges. Then weave over and under those rows the other way, like a tiny basket.",
    "Knit holes: catch any loose loops with a stitch first so they don't keep unraveling.",
    "Small tear in a shirt: iron a piece of fusible interfacing behind the tear, then stitch back and forth over the tear.",
    "Stuck zipper: rub a pencil tip or bar soap along the teeth. Broken pull: clip on a replacement pull or a small key ring.",
    "Worth taking to a tailor or dry cleaner: zippers in jeans and coats, lined jackets, and taking things in or letting them out. It often costs less than you'd guess.",
    "Low-energy: mend one thing per sitting. Keep a pre-threaded needle stuck in a pincushion so the hard part is already done."
  ],
  shortcut: "Good light and a threader. Hem: tiny bites of the outside fabric, or fusible hem tape. Seams: backstitch. Knees: iron on a patch, then stitch the edge. Sock holes: sew rows of thread across the hole, then weave thread through them the other way.",
  avoid: ["Don't pull stitches tight; the fabric puckers.", "Don't iron fusible tape or patches on fabrics the label says not to iron.", "Don't use a long thread; it tangles.", "Don't throw out good clothes over a small hole."],
  sources: [WP_HEM, WP_DARN, WP_PW],
  m: G({ head: ["bored", "fine"], kw: ["mend", "mending", "sewing", "sew", "hem", "hemming", "patch", "darn", "darning", "sock hole", "torn jeans", "rip", "seam", "zipper", "needle", "thread", "visible mending"] })
},
{
  id: "handlaundry", grp: "grid", title: "Washing Clothes by Hand", short: "Two tubs, a plunger, and a line: laundry with no machine", mins: 8, e: 2,
  voice: "Soak does most of the work. You just slosh and squeeze.",
  callouts: ["Two tubs: soapy, then rinse.", "A clean plunger works as the scrubber.", "Roll clothes in a towel to squeeze out water.", "Hang on a line or rack to dry."],
  steps: [
    "Set up two tubs or buckets at table height so you can sit: one with warm, soapy water, one with clean rinse water.",
    "Use much less detergent than a machine load: about a tablespoon (15 mL) per few gallons. Too much soap means extra rinsing.",
    "Soak 15 to 30 minutes. Soaking loosens most dirt by itself.",
    "Agitate: push a new, clean plunger (only for laundry) up and down for a couple of minutes, or knead the clothes like dough. Rub stains together or on a washboard.",
    "Even easier: a 5-gallon bucket with a lid and a hole cut for the plunger handle. Slosh with the lid on and there's no splashing.",
    "Rinse in the second tub, squeezing and dunking. Rinse twice if the clothing still feels soapy.",
    "Wring without hurting your hands: roll each item in a dry towel and press or sit on it. A mop bucket with a wringer is the low-effort champion.",
    "Dry on a line or rack in moving air and sun. Indoors, near an open window or a fan. Shake things out and hang them by the hem so they dry smoother. Heavy items like jeans and towels take a day or more.",
    "Choose what actually needs washing: underwear, socks, and shirts first. Jeans, sweaters, and outer layers can go several wears. Sheets can wait or get aired out in the sun.",
    "Soiled or medical laundry: wear gloves, wash it separately in the hottest water the fabric can take, and add bleach where the label allows. Wash your hands after.",
    "Save the rinse water for flushing the toilet if your water is off (see the Toilets and Washing guide).",
    "Pour used wash water on the ground well away from wells, gardens you eat from, and creeks, where local rules allow."
  ],
  shortcut: "Two tubs at table height. Little soap, soak 15–30 minutes, plunge or knead, rinse twice. Roll in a towel or use a mop wringer. Dry on a line in moving air. Wash only what needs it.",
  avoid: ["Don't use a lot of detergent.", "Don't twist delicates or wool hard; press instead.", "Don't reuse your bathroom plunger.", "Don't dump soapy water into creeks or near wells."],
  sources: [WP_LAUN, WP_WB, WP_CL],
  m: G({ head: ["fine", "bored"], kw: ["laundry", "hand wash", "wash clothes", "washing clothes", "no washer", "washing machine broke", "clothesline", "drying rack", "plunger washer", "wringer", "bucket washer", "power outage laundry"] })
},
{
  id: "sharpen", grp: "grid", title: "Sharpening and Caring for Tools", short: "Knives, hoes, shovels, and pruners, plus keeping rust away", mins: 10, e: 2,
  voice: "Sharp is safer. Dull tools slip and make you push harder.",
  callouts: ["Sharpening stone on a damp towel. Hold the blade at a low angle.", "File garden tool edges with the tool in a vise, pushing away from you.", "Brush off rust, then wipe on a little oil.", "Hang tools clean and dry."],
  steps: [
    "Knife on a whetstone: soak a water stone about 10 minutes (oil stones get a few drops of oil instead). Set the stone on a damp towel so it can't slide.",
    "Hold the blade at a low angle, about 15 to 20 degrees. That's roughly the height of two stacked coins under the spine of a kitchen knife. Keep that angle steady; it matters more than the exact number.",
    "Stroke the full edge across the coarse side about 10 times, then the other side. Repeat until you can feel a tiny rough lip (a burr) along the whole opposite edge.",
    "Switch to the fine side and do lighter, alternating strokes to remove the burr. Finish with a few edge-trailing strokes on newspaper or leather.",
    "Test: the knife should slice cleanly through a sheet of paper. Wipe and dry the knife.",
    "Low-energy option: a pull-through sharpener is fast and fine for everyday kitchen knives. A honing rod between sharpenings straightens the edge but doesn't sharpen it.",
    "Garden tools (hoes, shovels, spades): clamp the tool in a vise or hold it firmly on a bench. Run a flat file along the existing bevel, pushing away from your body. Files cut on the push, so lift on the way back.",
    "Pruners and loppers: file or use a small diamond hone on the beveled side only, keeping the flat side flat. A drop of oil on the pivot keeps them smooth.",
    "Mower blades: disconnect the spark plug wire (or remove the battery) first. Mark the blade's top, remove the blade, file both ends equally, and check that the blade balances on a nail before reinstalling.",
    "Tool care after each use: knock off dirt, dry the metal, and wipe it with a little oil. Scrub rust with a wire brush or steel wool first.",
    "Wooden handles: sand rough spots smooth and rub in linseed oil once a year. Cracked handles get replaced, not taped.",
    "Store tools dry and hanging, with blades protected, out of reach of kids. Rags with linseed oil can catch fire on their own: lay them flat outside to dry before throwing them away."
  ],
  shortcut: "Stone on a damp towel, steady low angle, coarse until a burr forms, then fine. File garden tools with strokes pushing away from you. Pull the mower's spark plug wire off first. Clean, dry, oil, hang.",
  avoid: ["Don't sharpen toward your body or hand.", "Don't work on a mower blade without disconnecting the spark plug or battery.", "Don't bunch up oily linseed rags; they can self-ignite.", "Don't use a dull knife because it seems safer. It isn't."],
  sources: [WP_STONE, WP_SHARP, WP_FILE, WP_SE],
  m: G({ head: ["fine", "bored"], kw: ["sharpen", "sharpening", "knife", "dull knife", "whetstone", "honing", "file", "hoe", "shovel", "pruners", "mower blade", "rust", "tool care", "tools", "linseed oil"] })
},
{
  id: "radio", grp: "grid", title: "Radios: Weather, Walkie-Talkies, and Ham", short: "Staying informed and in touch when phones and internet are down", mins: 10, e: 1,
  voice: "Listening needs no license. Talking sometimes does. Start with listening.",
  callouts: ["Hand-crank or solar weather radio.", "Walkie-talkies for the people in your home.", "Ham radio: needs a license, reaches the farthest.", "A written plan for when and how to check in."],
  steps: [
    "Start with listening. A hand-crank or solar emergency radio with AM, FM, and weather bands keeps you informed when power, cell service, and internet are down. Many also charge a phone a little.",
    "In the U.S., weather radio stations broadcast warnings around the clock. Radios with an alert feature turn on by themselves for warnings in your county. Many other countries have similar services, or warnings on local AM and FM stations.",
    "Write down your local emergency AM and FM stations and keep the list with the radio. Your car radio works too.",
    "Short-range talking: walkie-talkies are fine for the household, neighbors, or a group outing. In the U.S. these are FRS radios and need no license. In Europe and many other places, license-free radios are called PMR446.",
    "Real range is usually a fraction of a mile to a couple of miles. Hills, buildings, and trees cut it down a lot. Ignore the big numbers on the box.",
    "More range: in the U.S., GMRS radios can use repeaters and more power. They need an FCC license, but there's no exam, it costs about $35 for 10 years, and it covers your immediate family.",
    "Longest reach: ham (amateur) radio, across town or across the world. You need a license, which means a multiple-choice exam: in the U.S., 35 questions for the entry level. Local radio clubs give exams and help beginners. Check your own country's rules.",
    "Until you're licensed, you can still listen on a ham radio or a scanner. In a true life-or-death emergency, U.S. rules allow anyone to use any radio to call for help. Otherwise, transmitting without a license isn't allowed.",
    "CB radio needs no license in the U.S. and many other countries. Channel 9 is for emergencies, and truckers often use channel 19 for road conditions.",
    "Make a check-in plan and write it down: which radio, which channel, and what times you'll check in (for example, the top of every hour). Tape a copy near the radio. Everyone should practice once.",
    "Power: keep spare batteries or a power bank that matches. Turn radios off between check-ins to save battery.",
    "Hearing or speech differences: radios with a volume boost, earbuds, or text messaging (some GMRS and ham radios support it) can help. Agree on simple code words ahead of time, like \"OK\" or \"need help\"."
  ],
  shortcut: "Get a crank or solar weather radio first. Walkie-talkies (no license) for close range. GMRS (license, no exam) for more. Ham (exam) for the longest reach. Write a channel-and-time check-in plan.",
  avoid: ["Don't believe the range on the box.", "Don't transmit on licensed radios without a license, except in a real emergency.", "Don't wait for an emergency to learn the radio. Practice once.", "Don't leave radios on all day and run the batteries flat."],
  sources: [NWR, FRS, GMRS, ARRL, WP_PMR, WP_HAM],
  m: G({ head: ["anxious", "fine", "bored"], kw: ["radio", "weather radio", "emergency radio", "crank radio", "walkie talkie", "two way radio", "frs", "gmrs", "ham radio", "amateur radio", "cb radio", "scanner", "no cell service", "communication", "check in"] })
},
{
  id: "navigate", grp: "grid", title: "Finding Your Way Without GPS", short: "Paper maps, a simple compass, the sun and stars, and what to do if lost", mins: 10, e: 1,
  voice: "Know where you are before you need to. Then keep track as you go.",
  callouts: ["A paper map of the area.", "A simple flat compass (baseplate compass).", "The sun: east in the morning, west in the evening.", "Pick landmarks you can see."],
  steps: [
    "Before you go: tell someone where you're going and when you'll be back. Carry a paper map of the area, and download offline maps on your phone too. Phone GPS often still works with no cell signal if the map is already downloaded.",
    "Maps: a road atlas for driving, a park or trail map for walks, a topographic map for real backcountry. Topographic maps are free to print in the U.S. (in sources); most countries have a national mapping agency with their own.",
    "Driving without GPS: write the turns on a card in big letters before you leave, with road names and landmarks, like \"left after the gas station\".",
    "Compass basics: hold the compass flat at waist level, away from metal, phones, and car dashboards. The red end of the needle points to magnetic north.",
    "To walk a direction: turn the dial so the direction you want lines up with the travel arrow. Then turn your whole body until the red needle sits inside the outlined arrow on the dial. Walk where the travel arrow points.",
    "Magnetic north isn't exactly true north, and the gap (declination) depends on where you are. Look yours up once with the free calculator in sources and write it on the compass. Close to home it barely matters; over long distances it does.",
    "Line up the map: lay the compass on the map with its edge along a north-south line, then turn the map and compass together until the needle points to north. Now the map matches the land in front of you.",
    "Use handrails: roads, rivers, power lines, fences, and ridges you can follow. Pick a landmark ahead (a tall tree, tower, or peak), walk to it, then pick the next one.",
    "The sun rises roughly in the east and sets roughly in the west. Around midday it's toward the south if you're north of the tropics, and toward the north if you're south of them.",
    "At night in the Northern Hemisphere: find the Big Dipper. The two stars at the outer edge of its cup point up to the North Star, about five times the gap between them. The North Star stays put while everything else turns.",
    "If you're lost: stop. Sit down, drink some water, and think. Look around for anything you recognize. If you can't figure it out, stay where you are, especially if someone knows your plan. Moving makes you harder to find.",
    "Signal for help: three of anything is the distress signal. Three whistle blasts, three flashes, or three shouts. A bright cloth helps searchers spot you."
  ],
  shortcut: "Tell someone your plan. Paper map plus offline phone maps. Compass flat, away from metal: red needle in the outlined arrow, walk the travel arrow. Sun east in the morning, west in the evening. Lost: stop, stay, three whistle blasts.",
  avoid: ["Don't rely on one device with one battery.", "Don't use a compass next to your phone, car, or a metal railing.", "Don't keep walking when you're lost. Stop and think first.", "Don't skip telling someone where you're going."],
  sources: [TOPO, DECL, WP_OR, WP_POL],
  m: G({ head: ["anxious", "fine", "bored"], kw: ["navigation", "navigate", "compass", "map", "paper map", "topographic map", "lost", "no gps", "gps", "directions", "north star", "orienteering", "hiking", "offline maps", "whistle"] })
},
{
  id: "medplan", grp: "grid", title: "Medications When the Pharmacy Is Hard to Reach", short: "A backup supply, a written list, and keeping meds safe through storms and outages", mins: 10, e: 1,
  voice: "Plan it on a good day so a bad day doesn't decide for you.",
  callouts: ["Weekly pill box, filled ahead.", "Keep original bottles. Use the oldest first.", "A written list of your meds and refill dates.", "Fridge meds: keep cool, never frozen."],
  steps: [
    "This guide is planning help, not medical advice. Your doctor and pharmacist know your meds best, so ask them about anything here.",
    "Aim for a backup supply: at least a week, two weeks if you can. Ask your doctor for a 90-day prescription, and ask the pharmacy what your plan allows. Mail-order and 90-day fills often cost less.",
    "Refill on the first day you're allowed, not the day you run out. Ask the pharmacy to sync all your refills to one date. One trip, one reminder.",
    "Use the oldest first. Put new bottles at the back and check expiration dates every few months.",
    "Write down each med's name, dose, and times, plus allergies, conditions, doctor, and pharmacy phone numbers. Keep a copy in your wallet and one in your go bag. My meds in Health can show a staff card on your phone too.",
    "Ask your doctor or pharmacist which of your meds are dangerous to stop suddenly. Common examples include some seizure, nerve pain, anxiety, blood pressure, antidepressant, and steroid medicines. Those get top priority for a backup supply.",
    "Controlled meds (strong pain medicines, ADHD stimulants, some anxiety and sleep medicines) have stricter refill rules. Talk to your prescriber now about what to do if you can't get to the pharmacy.",
    "Fridge meds like insulin: per the FDA, insulin in its original vial or pen can stay out of the fridge at 59–86°F (15–30°C) for up to 28 days. Keep the insulin cool and out of the sun, and never let it freeze. Don't put it directly on ice; use a small cooler with a cloth between. Other fridge meds differ, so check yours with the pharmacist.",
    "Store meds in a cool, dry place, not the bathroom or the car. Heat and moisture break many of them down.",
    "Running out in an emergency: call your pharmacy, or any pharmacy, first. Pharmacists can often give a short emergency supply. During declared disasters, shelters and relief programs can help with replacements. For anything life-sustaining, go to urgent care or the ER.",
    "Supplies count too: test strips, needles, ostomy and catheter supplies, inhaler spacers, and hearing aid batteries. Keep at least two weeks' worth.",
    "Powered medical equipment (CPAP, oxygen, nebulizer, power chair): ask your power company about a medical priority list and keep a backup battery plan. The Keep the Phone Alive guide covers batteries.",
    "Go bag: meds in their original bottles, a few days in a pill organizer, your written list, and a copy of your insurance card."
  ],
  shortcut: "Get a week or more of backup. Ask for 90-day fills and synced refills, and refill early. Use the oldest first. Keep a written list. Know which meds are dangerous to stop. Insulin is OK at room temperature up to 28 days; never freeze it.",
  avoid: ["Don't stop or ration a medicine without asking your doctor or pharmacist.", "Don't store meds in the bathroom or a hot car.", "Don't freeze insulin or put it straight on ice.", "Don't throw out the original bottles; they help staff identify your meds.", "Don't share prescription meds."],
  sources: [FDAINS, READYDIS],
  m: G({ head: ["anxious", "fine"], kw: ["medication", "meds", "medicine", "prescription", "refill", "pharmacy", "backup supply", "90 day", "insulin", "fridge meds", "pill organizer", "med list", "running out", "emergency meds", "cpap", "oxygen", "go bag"] })
},
{
  id: "pantrypests", grp: "grid", title: "Keeping Bugs and Mice Out of Stored Food", short: "Airtight containers, freezing new grains, and cleaning up when they get in", mins: 8, e: 1,
  voice: "Bags are a suggestion. Jars are a rule.",
  callouts: ["Airtight jars and bins.", "Freeze new flour and grains for a few days first.", "A sticky trap warns you early.", "If you find bugs: empty, vacuum, and wipe the shelf."],
  steps: [
    "Common pantry pests: small moths, weevils, and flour beetles. Signs include webbing or clumps in flour or cereal, tiny holes in bags, and little bugs crawling on the shelf.",
    "Keep dry food in airtight containers: glass jars, thick plastic bins with gasket lids, or metal tins. Paper bags, cardboard boxes, and thin plastic bags don't stop bugs.",
    "Freeze new flour, rice, oats, cornmeal, nuts, and dried beans for about a week (0°F, −18°C) when you bring them home. Freezing kills eggs that came from the store.",
    "Buy amounts you'll use in a few months, and use the oldest first.",
    "Keep storage cool and dry, off the floor, and away from the stove and dishwasher. Bugs and mold like warmth and moisture.",
    "Pet food, birdseed, and dried flowers are common sources. Keep them sealed too, away from people food.",
    "Sticky moth traps catch moths and show you early when there's a problem. They don't fix an infestation by themselves.",
    "If you find bugs: bag up the infested food and take it to the outside trash. Check every package nearby, including spices, pasta, and crackers.",
    "Clean the shelf: empty it, vacuum the corners and cracks, wipe with soapy water, let it dry, and empty the vacuum outside. Keep bug sprays away from food shelves.",
    "Keep checking for a few weeks. Eggs you missed can hatch later.",
    "Long-term storage: white rice and dried beans in sealed mylar bags with oxygen absorbers, inside food-grade buckets, last for years. Flour, brown rice, and nuts have oils that go rancid, so store less and rotate faster.",
    "Mice and rats: droppings or chewed packages mean any food they touched goes in the trash. Seal gaps around pipes with steel wool and use snap traps along walls.",
    "Clean droppings safely: open windows, wear gloves, and spray the droppings with disinfectant or a bleach solution. Wait 5 minutes, then wipe them up with paper towels. Don't sweep or vacuum droppings dry; the dust can carry hantavirus."
  ],
  shortcut: "Airtight containers, not bags. Freeze new grains for a week. Buy less, rotate. Found bugs: toss, check everything, vacuum, wipe, recheck. Mouse droppings: spray, wait, wipe. Never sweep them dry.",
  avoid: ["Don't sweep or vacuum mouse droppings dry.", "Don't spray insecticide on food shelves.", "Don't keep infested food to 'use up'. Toss it outside.", "Don't store pet food open next to people food."],
  sources: [HANTA, WP_IMM, WP_WEEV],
  m: G({ head: ["fine", "anxious"], kw: ["pantry moths", "moths", "weevils", "bugs in flour", "pantry pests", "flour beetles", "mice", "rats", "mouse droppings", "rodents", "food storage", "airtight", "mylar", "oxygen absorbers", "hantavirus"] })
},
{
  id: "fishgame", grp: "grid", title: "Cleaning Fish and Game Safely", short: "Keep it cold, clean it simply, cook it through, and know the local rules", mins: 10, e: 2,
  voice: "Cold fast, clean hands, cooked through. Everything else is technique.",
  callouts: ["Cut-resistant glove and a sharp knife.", "Put it on ice right away.", "Fillets: cut along the backbone, then remove the skin.", "Use a thermometer to check it's cooked."],
  steps: [
    "Rules first: fishing and hunting need licenses, seasons, and limits that vary by state and country. Your wildlife agency lists them. Also check local fish advisories, which say which waters' fish to eat less of because of mercury or chemicals.",
    "Keep the catch cold. Put fish on ice right away and clean them within a few hours. Field-dress game soon after the kill and cool the meat below 40°F (4°C) as fast as you can.",
    "Gear: a sharp fillet knife, a cut-resistant glove on the hand that holds the fish, a clean cutting board, a bucket of clean water, and a trash bag. Many people sit at a table to do this.",
    "Small panfish: scale from tail to head with the back of a knife, slit the belly from the vent to the gills, pull out the insides, and rinse the cavity. Cook whole.",
    "Filleting: cut behind the gill down to the backbone. Turn the knife flat and slide it along the backbone toward the tail. Flip and repeat. Trim off the rib bones, then hold the tail end and slide the knife between the skin and the meat.",
    "Larger game: wear gloves, avoid cutting into the stomach, intestines, or bladder, and get the meat cool fast. A local meat processor will butcher it for a fee. Many hunters do this.",
    "Skip any animal that acted sick or strange. Where deer and elk carry chronic wasting disease, wildlife agencies offer testing. Wait for the result before eating, and avoid handling brain and spinal tissue.",
    "Rabbits and squirrels: wear gloves while cleaning, and skip any that seemed slow or sick.",
    "Cook to safe temperatures: fish to 145°F (63°C) or until it flakes and is opaque. Ground game to 160°F (71°C). Steaks and roasts to 145°F (63°C) with a 3-minute rest. Game birds to 165°F (74°C).",
    "Bear and wild pig: cook to 160°F (71°C) all the way through. They can carry trichinella, a parasite.",
    "Don't eat wild freshwater fish raw.",
    "Freezing: wrap tightly to prevent freezer burn. Fish keeps best within 3 to 6 months, game a bit longer.",
    "Scraps: double-bag them for the trash, or bury them deep where allowed. Don't dump them at boat ramps or docks. Wash the board, knife, and your hands in hot soapy water."
  ],
  shortcut: "Check local rules and fish advisories. Ice it right away. Use a glove and a sharp knife. Fish to 145°F, ground game 160°F, birds 165°F, bear and wild pig 160°F. Skip sick animals.",
  avoid: ["Don't let fish or game sit warm.", "Don't fillet without a cut-resistant glove if your grip is unsteady.", "Don't eat animals that acted sick.", "Don't undercook bear or wild pig.", "Don't eat wild freshwater fish raw."],
  sources: [FSTEMP, EPAFISH, CWD, WP_FD, WP_FIL],
  m: G({ head: ["hungry", "fine", "bored"], kw: ["fish", "fishing", "clean fish", "fillet", "filleting", "gut fish", "scale fish", "hunting", "deer", "venison", "game", "wild game", "field dress", "rabbit", "squirrel", "cwd", "fish advisory"] })
},
{
  id: "forage", grp: "grid", title: "Foraging Carefully: Wild Food for Beginners", short: "Easy starters, deadly lookalikes, permission, and the 100 percent rule", mins: 10, e: 1,
  voice: "If you're not 100 percent sure, it's a picture, not a snack.",
  callouts: ["Two plant guidebooks for your area.", "Start with easy ones, like blackberries.", "Wild mushrooms: look, don't eat.", "Take a little. Leave plenty."],
  steps: [
    "The rule: eat nothing unless you're 100 percent sure what it is. Not 90. Plants and mushrooms that kill people often look ordinary.",
    "Learn from more than one source: two field guides written for your region, plus an experienced local person. Foraging groups, nature centers, and extension offices often run walks. Apps can help with guesses, but they don't decide what you eat.",
    "Easy starters with few dangerous lookalikes: blackberries and raspberries (berries made of little bumps), mulberries, and dandelions (smooth leaves, one flower per hollow stem, all parts edible).",
    "Purslane is a good one too, but learn its lookalike, spurge, which has milky sap. Purslane's sap is clear.",
    "Beginners, skip the carrot family entirely: anything with flat umbrella-shaped clusters of small white flowers. Poison hemlock and water hemlock are among the deadliest plants in North America and Europe, and they look like wild carrot. Wild parsnip sap can blister skin in sunlight.",
    "Mushrooms: don't eat any wild mushroom unless an expert has identified it in person. Death caps and destroying angels look plain, taste fine, and cause liver failure. Symptoms often start 6 to 24 hours later, when poisoning is harder to treat.",
    "Where: get permission on private land, and check the rules in parks. Many ban foraging. Avoid roadsides, sprayed lawns, railroad edges, polluted water, and spots where dogs go.",
    "Take only a small share of any patch and leave plenty for wildlife and regrowth. Skip anything rare.",
    "Trying something new: wash the food, eat a small amount, and wait a day before eating more. Try one new food at a time, so you'll know what caused trouble.",
    "Cook plants from water, like watercress, rather than eating them raw. They can carry parasites.",
    "If someone feels sick after eating a wild plant or mushroom: in the U.S., call Poison Control at 1-800-222-1222 (other countries have their own). Save a piece of what was eaten. With mushrooms, call even before symptoms start.",
    "Seated foraging works well: berry bushes at chest height, dandelions in your own unsprayed yard, a stool and a basket."
  ],
  shortcut: "100 percent sure or don't eat it. Two regional guides plus a local expert. Start with blackberries, mulberries, dandelions. Skip white umbrella flowers and all wild mushrooms. Permission, clean spots, small amounts. Poison Control if sick.",
  avoid: ["Don't eat anything identified only by an app.", "Don't eat wild mushrooms without an in-person expert ID.", "Don't touch or eat white umbrella-flowered plants as a beginner.", "Don't forage roadsides or sprayed areas.", "Don't wait for symptoms after a mushroom mistake. Call right away."],
  sources: [POISON, WP_FOR, WP_HEM2, WP_DC, WP_MP],
  m: G({ head: ["bored", "fine", "hungry"], kw: ["foraging", "forage", "wild food", "wild edibles", "edible plants", "blackberries", "mulberries", "dandelion", "purslane", "mushrooms", "wild mushrooms", "hemlock", "poison", "poisonous plants", "field guide"] })
},
{
  id: "weather", grp: "grid", title: "Reading the Weather", short: "Clouds, wind, and pressure that warn you, plus when to get inside", mins: 8, e: 1,
  voice: "The sky usually gives notice. Learn to read it, then still check the forecast.",
  callouts: ["Towering cloud with a flat top: storm.", "High wisps that thicken: rain within a day or so.", "Air pressure dropping on a barometer: weather is coming.", "Weather radio for official warnings."],
  steps: [
    "Weather mostly moves west to east in the middle latitudes (most of the U.S., Canada, Europe). Look west to see what's coming. Near the tropics and the poles, weather often moves the other way.",
    "Puffy white clouds with flat bottoms usually mean fair weather. If they keep growing taller through the afternoon, storms may form by evening.",
    "A tall, towering cloud with a flat, spread-out top shaped like an anvil is a thunderstorm. Get ready to go inside.",
    "High, thin, wispy clouds that slowly thicken into a gray sheet often mean rain or snow within a day or so. A ring (halo) around the sun or moon is the same sign.",
    "\"Red sky at night\" sometimes works in the middle latitudes: red sunset light means clearer air to the west. A red sunrise can mean moisture moving in. Treat it as a hint, not a forecast.",
    "Pressure: a barometer that drops quickly means stormy weather is coming. Rising means clearing. Many phones have a pressure sensor and free barometer apps that work offline.",
    "Wind: a sudden shift in direction, a cool gust, or a sudden calm before a dark cloud often comes right before a storm.",
    "Thunder: if you can hear thunder, you're close enough to be struck. Go inside a building or a hard-topped car. Wait 30 minutes after the last thunder before going back out.",
    "Distance to a storm: count seconds from flash to thunder. Divide by 5 for miles, or by 3 for kilometers. Under 30 seconds means go in now.",
    "Tornado signs: a dark, greenish sky, large hail, a loud roar like a train, or a low, rotating cloud. Go to the lowest floor, an interior room with no windows, and cover your head.",
    "Floods: turn around at water over a road. Six inches (15 cm) of moving water can knock you down, and a foot (30 cm) can float many cars.",
    "Watch vs. warning: a watch means conditions are right for that kind of storm, so get ready. A warning means the storm is happening or about to, so act now.",
    "The sky is a backup. A weather radio, an alert app, or local radio is the main source (see the Radios guide). Heat and cold have their own guide too."
  ],
  shortcut: "Look west. Puffy clouds growing tall by afternoon: storms later. Anvil top: storm now. Thickening high wisps or a halo: rain in a day or so. Falling pressure: weather coming. Hear thunder, go inside. Turn around at flooded roads.",
  avoid: ["Don't stay outside when you can hear thunder.", "Don't shelter under a lone tree in a storm.", "Don't drive or walk into floodwater.", "Don't rely on sky signs instead of official warnings."],
  sources: [NWSL, NWST, NWSF, WP_CLOUD, WP_RSKY],
  m: G({ head: ["anxious", "fine", "bored"], kw: ["weather", "clouds", "storm", "thunderstorm", "lightning", "thunder", "tornado", "flood", "barometer", "pressure", "forecast", "red sky", "halo", "watch vs warning", "severe weather"] })
},
{
  id: "knots", grp: "grid", title: "Six Knots Worth Knowing", short: "A fixed loop, a quick tie to a post, an adjustable line, and joining ropes", mins: 10, e: 1,
  voice: "Six knots cover nearly everything around the house and yard.",
  callouts: ["Bowline: a loop that won't slip.", "Clove hitch: a quick tie around a post.", "Taut-line hitch: slides to tighten a line.", "Square knot: ties up a bundle."],
  steps: [
    "The picture shows where each knot gets used. For tying, the step-by-step pictures in sources are much clearer than words, so look there when you have internet. Practice each knot with a shoelace first.",
    "Words used here: the working end is the end you tie with. The standing part is the rest of the rope.",
    "Bowline (a fixed loop that won't slip or jam, and unties easily after a load): make a small overhand loop in the standing part. Bring the working end up through it (out of the hole), around behind the standing part (around the tree), and back down through the small loop (down the hole). Pull tight.",
    "Clove hitch (a quick tie to a post or rail): wrap the rope around the post, cross over the first wrap, wrap again, and tuck the end under that second wrap. A clove hitch can loosen if the pull shifts, so add two half hitches for anything important.",
    "Two half hitches (tie a rope to a ring, tree, or handle): pass the end around the object, then wrap the end around the standing part and tuck it through the loop you just made. Do this twice in the same direction.",
    "Taut-line hitch (an adjustable loop for tent lines, tarps, and clotheslines): pass the end around the stake. Wrap the end twice around the standing part inside the loop, then once more outside the loop, and tuck the end through. Slide the knot to tighten or loosen the line.",
    "Square knot (tie up a bundle, a bag, or a bandage): right over left and under, then left over right and under. The two loops should lie flat and match. If they don't lie flat, you've tied a granny knot, which slips.",
    "Sheet bend (join two ropes, even different thicknesses): make a U-bend in the thicker rope. Bring the thinner rope up through the U, around behind both sides, and tuck the thinner rope under itself.",
    "Square knots and clove hitches are not for heavy loads. Use a sheet bend to join ropes that will be pulled hard.",
    "Rope care: tape or melt the ends of synthetic rope so they don't unravel. Store rope coiled, dry, and out of the sun.",
    "Hand weakness or tremor: cam buckle straps, ratchet straps, hook-and-loop straps, and clips do most of these jobs with no knot at all.",
    "Never use homemade knots to lift or hold people, or for climbing. That takes training and rated gear."
  ],
  shortcut: "Bowline: fixed loop. Clove hitch: quick post tie. Two half hitches: tie to a ring. Taut-line: adjustable tent line. Square knot: bundles only. Sheet bend: join two ropes. Straps work if knots are hard on your hands.",
  avoid: ["Don't use a square knot to join ropes under heavy load.", "Don't trust a granny knot. Retie it as a square knot.", "Don't use knots to lift people or climb.", "Don't leave synthetic rope ends raw; they unravel."],
  sources: [AKNOTS, WP_BOW, WP_CLOVE, WP_2HH, WP_TAUT, WP_REEF, WP_SHEET],
  m: G({ head: ["bored", "fine"], kw: ["knots", "knot", "tie a knot", "rope", "bowline", "clove hitch", "half hitch", "taut line", "square knot", "reef knot", "sheet bend", "tarp", "tent line", "clothesline", "tie down"] })
},
{
  id: "reftables", grp: "grid", title: "Quick Reference Tables", short: "Cooking measures, temperatures, lengths, weights, and power, all offline", mins: 3, e: 1,
  voice: "No signal, no problem. The numbers live here.",
  callouts: ["Kitchen measurements.", "Length: inches and centimeters.", "Temperatures worth knowing.", "Write your own on a card."],
  steps: [
    "Kitchen: 3 teaspoons = 1 tablespoon. 16 tablespoons = 1 cup. 1 cup is about 240 mL. 1 tablespoon is about 15 mL, and 1 teaspoon about 5 mL.",
    "Liquids: 2 cups = 1 pint. 2 pints = 1 quart (about 0.95 L). 4 quarts = 1 gallon (about 3.8 L). 1 liter is a little more than a quart.",
    "Weight: 1 ounce is about 28 g. 1 pound (16 oz) is about 454 g. 1 kilogram is about 2.2 pounds.",
    "Water weighs about 8.3 pounds per gallon (1 kg per liter). A 5-gallon jug is over 40 pounds, so get help or use smaller jugs.",
    "Temperature: °C = (°F − 32) × 5 ÷ 9. °F = °C × 9 ÷ 5 + 32. A quick estimate: double the °C and add 30.",
    "Temperatures to know: water freezes at 32°F (0°C) and boils at 212°F (100°C) at sea level. Fridge 40°F (4°C) or below. Freezer 0°F (−18°C).",
    "Cooking: fish and whole cuts of meat 145°F (63°C). Ground meat 160°F (71°C). Poultry and leftovers 165°F (74°C).",
    "Oven: 300°F ≈ 150°C. 350°F ≈ 175°C. 375°F ≈ 190°C. 400°F ≈ 200°C. 425°F ≈ 220°C. 450°F ≈ 230°C.",
    "Length: 1 inch = 2.54 cm. 1 foot is about 30 cm. 1 yard is about 0.9 m. 1 meter is about 39 inches. 1 mile is about 1.6 km, and 1 km about 0.6 miles.",
    "Body rulers (measure yours once): the top joint of your thumb is often about an inch. Your normal walking step is often about 2 to 2.5 feet. Count steps to measure a room.",
    "Area: 1 square meter is about 10.8 square feet. 1 acre is about 43,560 square feet (about 0.4 hectares).",
    "Power: watts = volts × amps. Household outlets are about 120 volts in North America and 220–240 volts in most other places. Watt-hours = watts × hours, so a 10-watt device for 5 hours uses 50 watt-hours.",
    "Daylight left: hold your arm straight out with your fingers sideways under the sun. Each finger width between the sun and the horizon is about 15 minutes until sunset.",
    "Water safety (from the Water at Home guide): 8 drops of plain unscented bleach per gallon of clear water, or about 2 drops per liter. Wait 30 minutes.",
    "Add your own: write the numbers you use (your meds, your doctor, your shoe size, your fuel mix) on a card or in your phone's notes. Keep a printed copy with your important papers."
  ],
  shortcut: "1 cup ≈ 240 mL. 1 kg ≈ 2.2 lb. 1 in = 2.54 cm. 1 mi ≈ 1.6 km. °C ≈ (°F − 32) × 5/9. Fridge 40°F, freezer 0°F. Cook 145, 160, 165°F. Watts = volts × amps.",
  avoid: ["Don't mix up teaspoons and tablespoons on medicine. Use the dosing cup or syringe that came with it.", "Don't assume your outlet voltage when traveling. Check before plugging in.", "Don't guess safe cooking temperatures. Use a thermometer."],
  sources: [NISTC, WP_CWM, FSTEMP],
  m: G({ head: ["fine", "bored"], kw: ["conversion", "convert", "measurements", "cups to ml", "teaspoon", "tablespoon", "ounces to grams", "pounds to kg", "fahrenheit", "celsius", "inches to cm", "miles to km", "oven temperature", "watts", "volts", "amps", "reference", "chart", "table"] })
},
{
  id: "offgames", grp: "grid", title: "Games With No Power or Screens", short: "Card, dice, pencil, and talking games for one or a crowd", mins: 5, e: 1,
  voice: "One deck of cards. Infinite evenings.",
  callouts: ["A deck of cards.", "Dice, a pencil, and paper.", "A checkers board.", "Use a lantern, not candles, when you can."],
  steps: [
    "Kit for a drawer or go bag: two decks of cards, five dice, pencils, a pad of paper, and a checkers board. Add large-print cards and a card holder if your hands or eyes need them.",
    "Solo card games: solitaire (the classic seven-column kind), clock patience, and pyramid. Good for quiet focus on a low day.",
    "Two or more: war (no thinking needed, good with kids), crazy eights, go fish, gin rummy, and hearts or spades for four. The card game rules site in sources has hundreds more.",
    "Dice: pig, for two or more players. Roll as long as you want, adding up the points. Roll a 1 and you lose that turn's points. Bank before you get greedy. First to 100 wins.",
    "Five-dice scoring games: roll five dice up to three times per turn, chasing combinations like three of a kind, a full house, or a straight. Draw your own score sheet.",
    "Pencil and paper: tic-tac-toe, dots and boxes (take turns drawing lines; finish a box to claim it), hangman, and sea battle on two grids.",
    "Board games: checkers and chess, or a backgammon board if you have one. Draw a checkers board on paper and use coins or buttons if you don't.",
    "No equipment: 20 questions, I spy, the alphabet game (name things in a category from A to Z), the geography game (each place starts with the last letter of the one before), and pass-it-on stories, one sentence each.",
    "Low-energy friendly: everyone can play lying down or seated. Keep rounds short, with no timers and no pressure. Stop whenever.",
    "Lighting: a battery lantern or headlamp is safer than candles, especially with kids, pets, or drowsiness. If you use candles, keep them on a plate, away from anything that burns, and never leave them alone."
  ],
  shortcut: "Two decks, five dice, a pencil, paper, and a checkers board. Solitaire alone. War, crazy eights, rummy, or hearts with people. Pig with dice. Dots and boxes on paper. 20 questions with nothing at all. Lantern over candles.",
  avoid: ["Don't leave candles burning unattended or near bedding.", "Don't run a generator indoors to power a game console. Cards are cheaper anyway.", "Don't make the game competitive if someone's running on empty. Play for fun."],
  sources: [PAGAT, WP_DB, WP_PIG],
  m: G({ head: ["bored", "lonely", "fine", "anxious"], kw: ["games", "card games", "dice games", "board games", "no power", "power outage", "bored", "solitaire", "checkers", "chess", "pencil games", "family games", "kids games", "no screens", "rummy", "war", "go fish"] })
},
{
  id: "library", grp: "handy", title: "Getting the Most From Your Library", short: "Free books, research help, and services most people never hear about", mins: 6, e: 1,
  voice: "The most underrated free service in town. Ask a librarian anything.",
  callouts: ["Ask a librarian. It's their job.", "Free computers and Wi-Fi.", "Call numbers on the spine show where a book sits on the shelf.", "One free library card gets you all of it."],
  steps: [
    "Get a card: usually free with an ID and proof of address. Many libraries let you sign up online. If you can't get there, ask about cards by mail or for homebound people.",
    "Free with the card in most places: ebooks and audiobooks through free library apps, plus movies, music, magazines, and newspapers.",
    "Research databases are free too, and they're often paid sites elsewhere: product reviews, car repair manuals, legal forms, health encyclopedias, genealogy, test prep, and language learning.",
    "Ask a librarian: in person, by phone, by chat, or by email. Tell them what you're actually trying to do, not just a book title. \"I need to fight a landlord deposit\" gets better help than \"books on law\".",
    "Can't find a book? Ask for interlibrary loan. The library will borrow the book from another library for you, often free. WorldCat (in sources) shows which libraries have the book.",
    "Many libraries also lend Wi-Fi hotspots, laptops, tools, kitchen gear, seeds, games, and museum or park passes. Ask what's on their \"library of things\" list.",
    "Help with forms and tech: printing, scanning, faxing, notary service at some libraries, job applications, tax forms, and one-on-one tech help.",
    "Accessibility: large print, audiobooks, e-readers with adjustable text, homebound delivery, and quiet rooms. In the U.S., the free talking-book service (in sources) mails audiobooks and players to anyone who can't read or hold regular print, including because of a physical disability.",
    "Finding a book on the shelf: the call number on the spine works like an address. Write it down, or ask staff to walk you there.",
    "Research tips for anything: check who wrote the source and when, prefer .gov, .edu, and major nonprofits, and confirm important facts in a second source.",
    "Outside the U.S.: public libraries offer most of the same. Ask at the desk what your card includes."
  ],
  shortcut: "Get a free card. Borrow ebooks and audiobooks, use the free databases, and ask a librarian anything. Interlibrary loan for missing books. Ask about hotspots, tools, homebound delivery, and talking books.",
  avoid: ["Don't pay for a book, database, or class before checking whether the library has it free.", "Don't let late fees scare you off; many libraries have dropped them, and staff can often waive them.", "Don't just search the catalog. Ask a person."],
  sources: [WCAT, NLS, WP_ILL],
  m: H({ head: ["bored", "fine"], kw: ["library", "library card", "librarian", "research", "ebooks", "audiobooks", "free books", "interlibrary loan", "databases", "hotspot", "library of things", "talking books", "large print", "homebound"] })
},
{
  id: "switchoutlet", grp: "handy", title: "Replacing a Light Switch or Outlet", short: "A like-for-like swap: power off, test, match the wires, and when to call a pro", mins: 15, e: 2,
  voice: "Breaker off, tester says dead, then you touch it. Never in any other order.",
  callouts: ["Turn the breaker off first.", "Check the wires with a voltage tester before you touch them.", "Black wire to brass screw, white to silver, bare copper to green.", "Screwdriver, pliers, and a photo of the old wiring."],
  steps: [
    "First check whether you're allowed. In some countries, states, and cities, even simple wiring legally requires a licensed electrician, and renters usually need the landlord to do it. Search your area plus \"homeowner electrical work\".",
    "This guide covers one-for-one swaps of a standard switch or outlet in North America. If anything you see doesn't match, stop and call an electrician.",
    "Buy a match: same type and same amp rating as the old one (the rating is stamped on the device, usually 15 or 20). Also get a non-contact voltage tester and a plug-in outlet tester. Both are cheap.",
    "Turn off the breaker for that circuit. Check the tester on an outlet you know is live first to make sure the tester works, then on the device you're replacing. The tester should stay silent.",
    "Remove the cover plate and the two mounting screws, and gently pull the device out. Test the wires again with the tester.",
    "Take a photo of the wiring before you disconnect anything.",
    "Move the wires one at a time to the same spots on the new device. Outlets: black (hot) to the brass screw, white (neutral) to the silver screw, bare copper or green to the green screw. Basic switches: the two wires go on the two brass screws, and the ground goes on green.",
    "Bend each wire into a hook and wrap it clockwise around the screw, so tightening pulls it in. Tighten firmly. Use the side screws, not the push-in holes on the back.",
    "Fold the wires back neatly, screw the device in, add the plate, and turn the breaker on. Test the outlet with the plug-in tester, or flip the switch.",
    "Stop and call a pro if: the wire is dull silver (aluminum), there are scorch marks or melted plastic, there are more wires than screws, it's a light with two switches (three-way), a smart switch needs a neutral you can't find, or there's no ground wire and you want a three-prong outlet.",
    "Kitchens, bathrooms, garages, and outdoor outlets often need ground-fault (GFCI) outlets, the ones with test and reset buttons. Press test once a month; it should click off.",
    "Outside North America, wire colors are different (often brown live, blue neutral, green-yellow earth) and rules are stricter. Use a local guide or an electrician."
  ],
  shortcut: "Check that local rules let you do your own electrical work. Match the old part. Turn the breaker off, test your voltage tester on a working outlet, then test the wires. Photo first. Black to brass, white to silver, ground to green, clockwise. Call an electrician for aluminum wires, scorch marks, three-way switches, or anything that doesn't match.",
  avoid: ["Don't trust the switch being off. Turn off the breaker and test.", "Don't use the push-in holes on the back.", "Don't work on aluminum wiring or scorched boxes yourself.", "Don't put a three-prong outlet on a box with no ground unless it's a GFCI installed correctly.", "Don't work alone on a ladder or when you're fatigued or shaky."],
  sources: [ESFI, WP_LS, WP_GFCI],
  m: H({ head: ["fine", "bored"], kw: ["light switch", "outlet", "replace outlet", "replace switch", "electrical", "wiring", "breaker", "gfci", "voltage tester", "receptacle", "plug", "dead outlet", "electrician", "diy electrical"] })
},
{
  id: "bikefix", grp: "handy", title: "Simple Bike Fixes", short: "Air, brakes, chain, and a flat tire, the fixes that keep you rolling", mins: 15, e: 2,
  voice: "Most bike trouble is air, brakes, or chain. Check those three first.",
  callouts: ["Pump to the pressure printed on the tire.", "Tire levers and a patch kit for flats.", "One drop of oil on each chain link.", "Squeeze the brakes before every ride."],
  steps: [
    "The quick check before a ride: air, brakes, chain. It takes a minute.",
    "Air: the right pressure is printed on the tire's sidewall. Use a floor pump with a gauge. Tires lose air slowly, so check weekly.",
    "Brakes: squeeze each lever. The bike should stop firmly before the lever touches the handlebar. Worn pads (grooves gone) get replaced. A barrel adjuster near the lever tightens a loose cable.",
    "Chain: wipe the chain with a rag, put one drop of bike chain oil on each link while turning the pedals backward, then wipe off the extra. A squeaky or rusty chain needs this.",
    "Flat tire, step 1: shift to the smallest rear gear, open the brake if the brake has a quick release, and take the wheel off (a quick-release lever or a wrench on the axle nuts).",
    "Step 2: let out any remaining air. Hook two tire levers under the tire's edge, pull one side off the rim, and pull out the tube.",
    "Step 3: find the hole. Pump the tube up and listen, or dunk the tube in water and look for bubbles. Then run your fingers carefully inside the tire to find the thorn or glass, or you'll flat again.",
    "Step 4: patch or replace. Patching: rough up the spot with the sandpaper in the kit, spread the glue, let it dry until it's no longer shiny, then press the patch on hard. A new tube is quicker if you have one.",
    "Step 5: put a little air in the tube so the tube holds its shape, tuck the tube in starting at the valve, and push the tire edge back onto the rim with your thumbs. Use levers only if you have to; they can pinch the tube. Pump the tire up and check that the tire is seated evenly.",
    "Seat height: with the pedal at the bottom, your knee should be just slightly bent.",
    "Take the bike to a bike shop for wobbly wheels, gears that won't shift cleanly, hydraulic brakes, or anything in the bottom bracket or headset.",
    "If balance or energy makes a regular bike hard, adult tricycles, recumbents, and electric-assist bikes are worth trying. Many bike shops have demo days."
  ],
  shortcut: "Before rides: air to the number on the tire, squeeze both brakes, chain clean and oiled. Flat: wheel off, use tire levers to take the tire off, find the hole and the thorn, patch or new tube, reinstall without pinching, pump up.",
  avoid: ["Don't ride with brakes that touch the handlebar.", "Don't over-oil the chain; wipe off the extra.", "Don't skip checking inside the tire after a flat.", "Don't put oil on the rims or brake pads."],
  sources: [PARK, WP_BT2],
  m: H({ head: ["fine", "bored"], kw: ["bike", "bicycle", "flat tire", "bike tire", "patch tube", "inner tube", "bike chain", "chain oil", "brakes", "bike brakes", "tire pressure", "seat height", "trike", "ebike", "bike repair"] })
},
{
  id: "usedcar", grp: "handy", title: "Buying a Used Car Without Getting Burned", short: "Budget, free VIN checks, a real test drive, and an independent inspection", mins: 12, e: 2,
  voice: "Buy the inspection before you buy the car.",
  callouts: ["Check the fluids yourself.", "Put a coin in the tire tread to check its depth.", "Paperwork: title, vehicle history report, and Buyers Guide sticker.", "Have your own mechanic inspect it."],
  steps: [
    "Budget the whole thing: price, tax, registration, insurance, gas, and a repair cushion. Get an insurance quote on the exact model before you buy; it can surprise you.",
    "Get pre-approved for a loan at a bank or credit union first if you need one. Then you know your rate and can compare the dealer's offer.",
    "Research reliable models and fair prices with the free pricing guides and the library's consumer databases (see the library guide).",
    "Free checks with the VIN (the vehicle ID number on the dashboard and door frame): open recalls from NHTSA, theft or salvage from NICB, and title history from vehiclehistory.gov (all in sources).",
    "Look in daylight: rust underneath, uneven gaps between panels or mismatched paint (old accident), a musty smell or silt under the carpet (flood), and fluid puddles under the car.",
    "Tires: put a coin upside down in the tread. If the tread doesn't reach the coin's design, the tires are nearly worn out. Uneven wear can mean alignment problems.",
    "Start the car cold if you can. Dashboard warning lights should come on briefly, then go off.",
    "Test drive at least 20 minutes, including a highway. Check for a straight pull, firm brakes, smooth shifting, and no clunks, grinding, or burning smells.",
    "Get an independent pre-purchase inspection from a mechanic you choose. It costs a little and can save thousands. If a seller won't allow one, walk away.",
    "Dealers: in the U.S., they must post a Buyers Guide showing whether the car is sold \"as is\" or with a warranty. There's no automatic 3-day right to return. Get every promise in writing, and say no to add-ons you didn't ask for.",
    "Private sellers: the title should be in the seller's name with a VIN that matches the car, and no lien. Meet somewhere safe, write a bill of sale, and pay by cashier's check at a bank.",
    "Scam signs: a price far below market, a seller who can't meet, \"shipping from out of state\", or payment by gift card or wire. Walk away.",
    "Accessibility: if you need hand controls, a ramp, or a lift, a driver rehabilitation specialist can evaluate you before you buy. Seat height and door size matter more than you'd think with a cane, so try getting in and out a few times.",
    "Outside the U.S., the checks are similar. Your country's transport agency has its own history and recall lookups."
  ],
  shortcut: "Budget everything, including insurance. Get loan pre-approval. Free VIN checks for recalls, theft, and title. Daylight look, coin in the tread, 20-minute drive with highway. Independent inspection, or walk. Promises in writing.",
  avoid: ["Don't skip the independent inspection.", "Don't shop by monthly payment; compare total cost.", "Don't pay by gift card, wire, or cash to a stranger.", "Don't sign anything with blank spaces.", "Don't buy a car whose title isn't in the seller's name."],
  sources: [FTCCAR, FTCUC, NHTSAR, NICB, VHIST],
  m: H({ head: ["anxious", "fine"], kw: ["used car", "buy a car", "car buying", "car shopping", "vin", "vin check", "car history", "recall", "test drive", "inspection", "mechanic", "dealer", "buyers guide", "car title", "car loan", "car scam"] })
},
{
  id: "govpapers", grp: "handy", title: "Replacing ID, Birth Certificates, and Cards", short: "Which office, what to bring, and how to avoid fake sites and wasted trips", mins: 10, e: 1,
  voice: "Get the papers in order once. Then every office after that gets easier.",
  callouts: ["A certified copy of your birth certificate.", "Two papers that prove your address, like bills.", "Your current ID or old card.", "Keep it all in one folder."],
  steps: [
    "Start with the birth certificate. Most other papers need it. Order a certified copy from the vital records office of the state or country where you were born. The CDC list in sources has every U.S. state's office and fee.",
    "Social Security card: replacements are free. Many people can request one online through Social Security; others apply at an office. You rarely need the card itself; knowing the number is usually enough.",
    "State ID or driver's license: go to your state's motor vehicle office. Usually bring proof of identity (birth certificate or passport), your Social Security number, and two proofs of address, like utility bills, bank statements, or official mail.",
    "REAL ID (U.S.): you now need a REAL ID, a passport, or another accepted ID to fly within the U.S. A REAL ID is marked with a star. Ask for it when you renew.",
    "Ask about discounts. Many states offer free or reduced-fee ID cards for seniors, people with disabilities, veterans, or people experiencing homelessness.",
    "Disability parking placard: usually a form your doctor signs, turned in at the motor vehicle office. Some states let you mail it in.",
    "Name changed? Bring the chain of documents that links the names: marriage certificates, divorce decrees, or court orders.",
    "Before you go: check the office's website for the exact document list, make an appointment if they offer one, and bring originals, not photocopies.",
    "Accessibility: you can ask for an accommodation, like a seat while you wait, help with forms, or a home visit for a photo ID in some places. Call ahead.",
    "Use official government sites only (ending in .gov in the U.S.). Look-alike sites charge extra fees for the same free forms.",
    "Keep everything in one folder or envelope, and add copies to your important papers (see the Important Papers guide).",
    "Outside the U.S., your national civil registry handles birth records, and the national or regional ID office handles cards. The order is the same: birth record first."
  ],
  shortcut: "Birth certificate first, from the vital records office where you were born. Social Security card replacements are free. For a license or ID: identity, SSN, and two proofs of address, all originals. Ask about disability discounts. Only use .gov sites.",
  avoid: ["Don't pay a look-alike website for forms the government gives free.", "Don't bring photocopies when originals are required.", "Don't carry your Social Security card in your wallet.", "Don't go without checking the document list and appointment rules online first."],
  sources: [W2W, USABC, SSACARD, REALID, USADMV],
  m: H({ head: ["anxious", "fine", "overwhelmed"], kw: ["id", "state id", "driver license", "replace id", "birth certificate", "social security card", "real id", "dmv", "motor vehicle", "vital records", "proof of address", "name change", "disability placard", "parking placard", "lost id", "paperwork"] })
},
{
  id: "smallclaims", grp: "handy", title: "Small Claims Court, Step by Step", short: "When someone owes you and won't pay: the letter, the filing, and the hearing", mins: 12, e: 2,
  voice: "Facts, receipts, and a calm two-minute story. No lawyer needed.",
  callouts: ["A neat folder of proof.", "The judge just wants the facts.", "Photos of the damage.", "The court clerk's office helps with forms."],
  steps: [
    "This guide is general information, not legal advice. For your situation, free legal aid (in sources) can help.",
    "What it's for: getting money back from a person or business, like a security deposit, a bad repair, unpaid wages, or damaged property. Most places have a dollar limit. In the U.S., it ranges by state from a few thousand dollars up to about $25,000.",
    "Lawyers aren't required, and some states don't allow them. The process is built for regular people.",
    "Step 1: send a demand letter. Say what happened, how much you're owed, and a deadline (for example, 14 days). Keep a copy and send it in a way you can prove, like certified mail or email. Many cases end here.",
    "Step 2: find the right court. Usually it's the county or district where the other person lives or where the problem happened. Search your county name plus \"small claims\". The clerk's office can explain the forms but can't give legal advice.",
    "Step 3: file the claim. Fees are often under $100 in the U.S., and you can ask for a fee waiver if money is tight. Use the person's or business's exact legal name and address.",
    "Step 4: the other side gets served (officially notified). The court explains how; often it's a sheriff, certified mail, or a process server.",
    "Step 5: prepare. Put everything in order in a folder: contracts, receipts, texts, emails, photos, estimates, and a short timeline. Make three copies: you, the judge, the other side.",
    "Write a one-page summary: what happened, what you're asking for, and how you got that number. Practice saying it in about two minutes.",
    "At the hearing: arrive early, dress neatly, call the judge \"Your Honor\", and speak to the judge, not the other person. Stick to facts. Let them talk without interrupting.",
    "Accessibility: you can ask the court ahead of time for accommodations like a seat, breaks, an interpreter, or attending remotely if the court allows it.",
    "Winning is step one. If they don't pay, the clerk can explain collection options, like wage garnishment or a bank levy, which depend on your state.",
    "Outside the U.S.: many countries have a small claims track, and some run it online. Search your country plus \"small claims\"."
  ],
  shortcut: "Demand letter with a deadline first. File in the right county and ask about a fee waiver. Folder of proof, three copies. A two-minute facts-only story. Ask for accommodations. If the other side doesn't pay what the court orders, ask the clerk about collection.",
  avoid: ["Don't skip the demand letter.", "Don't miss the hearing date; you'll usually lose automatically.", "Don't argue with the other side in court. Talk to the judge.", "Don't sue for more than the limit, or you may give up the rest."],
  sources: [LAWHELP, WP_SCC],
  m: H({ head: ["anxious", "fine", "overwhelmed"], kw: ["small claims", "small claims court", "sue", "lawsuit", "court", "owed money", "deposit back", "security deposit", "demand letter", "judge", "file a claim", "contractor", "refund", "dispute", "legal"] })
},
{
  id: "budgetgrocery", grp: "handy", title: "Grocery Shopping on a Tight Budget", short: "Lists, unit prices, cheap staples, and help when money runs short", mins: 8, e: 1,
  voice: "The list is the budget. The store's job is to make you forget it.",
  callouts: ["Shop from a list.", "Compare the unit price (price per ounce) on the shelf tag.", "Store brands and basics, often on the lower shelves.", "Frozen vegetables count as vegetables."],
  steps: [
    "Check what you have first, then plan a few simple meals around it. Write the list and stick to it.",
    "Shop once a week, not hungry. Every extra trip adds impulse buys.",
    "Online ordering with pickup or delivery saves energy and stops impulse buys. Pickup is often free over a minimum.",
    "Compare unit prices: the small number on the shelf tag shows price per ounce, pound, or count. The bigger package isn't always cheaper.",
    "Store brands are usually the same quality for less. Cheaper items are often on the lowest and highest shelves; eye level is prime real estate.",
    "Cheap, filling staples: rice, dried or canned beans, lentils, oats, pasta, eggs, potatoes, cabbage, carrots, onions, bananas, peanut butter, and frozen vegetables.",
    "Frozen and canned fruits and vegetables are as nutritious as fresh and don't spoil. Pick low-sodium or no-salt-added cans when you can.",
    "Buy meat on sale and freeze it in portions. Whole chickens and bigger cuts cost less per pound than pieces. Beans and eggs make a cheap protein swap a few nights a week.",
    "Pre-cut and ready-made foods cost more, but if energy is your tightest budget, they can be worth it. Spend money where it saves the most effort.",
    "Store loyalty programs and digital coupons help, but only for things already on your list.",
    "Special diets (low-FODMAP, diabetic, allergy-safe): build a short list of your cheapest safe foods, and buy those in bulk when they're on sale.",
    "Help when money runs short: SNAP food benefits (U.S.; can often be used for online orders), WIC for pregnancy and young kids, local food banks and pantries, and findhelp (all in sources). Other countries have their own programs; a local social services office knows them."
  ],
  shortcut: "Check what you have, make a list, shop weekly and not hungry. Compare unit prices and buy store brands. Rice, beans, oats, eggs, potatoes, frozen veg. Pickup saves energy. SNAP, WIC, and food banks if money's short.",
  avoid: ["Don't shop hungry or without a list.", "Don't assume bulk is cheaper; check the unit price.", "Don't buy deals you won't use before they spoil.", "Don't skip food assistance out of pride. It's there for exactly this."],
  sources: [MYPLATE, SNAP, FBANK, FINDHELP, WP_UP],
  m: H({ head: ["hungry", "anxious", "fine"], kw: ["groceries", "grocery", "budget", "cheap food", "save money food", "grocery list", "unit price", "store brand", "coupons", "meal plan", "snap", "food stamps", "ebt", "wic", "food bank", "food pantry", "pickup"] })
},
{
  id: "seatedhobby", grp: "handy", title: "Low-Energy Seated Hobbies", short: "Whittling, harmonica, ukulele, and more you can do from a chair", mins: 6, e: 1,
  voice: "Ten minutes in a good chair counts. Stop while it's still fun.",
  callouts: ["Whittling, with a cut-resistant carving glove.", "Ukulele: four chords play lots of songs.", "Harmonica: fits in a pocket.", "Cards and puzzles on a lap tray."],
  steps: [
    "Whittling: get a block of basswood (soft and forgiving), a small carving knife, and a cut-resistant glove for the hand holding the wood, plus a thumb guard for the knife hand. Beginner kits come with all of it.",
    "Cut away from yourself with short, shallow strokes. Start with simple shapes, like a spoon blank, a bird, or a ball in a cage. Sit with a towel on your lap to catch shavings.",
    "Harmonica: a 10-hole harmonica in the key of C is the standard beginner choice. It's cheap and fits in a pocket. Breathing in and out through the holes is also gentle breathing practice.",
    "Ukulele: four nylon strings, easy on fingertips. The soprano or concert size is good for beginners. Tune it with a free tuner app.",
    "Learn four chords, C, A minor, F, and G, and you can play hundreds of songs. Fingertips get sore at first; short sessions help.",
    "Hand-friendly crafts: loom knitting is easier on hands than needles. Crochet with a fat, cushioned hook. Diamond painting and paint-by-number are low-skill and relaxing.",
    "Puzzles and games: jigsaws on a lap tray or board you can slide away, crosswords and word searches, and cards (see the Games With No Power guide).",
    "Watching hobbies: birdwatching from a window with a feeder and a cheap pair of binoculars, stargazing from a lawn chair, or people-watching with a sketchbook.",
    "Drawing and journaling: a pencil and a notebook. No rules, no audience.",
    "Pacing: pick one hobby, do 10 to 15 minutes, and stop before you're tired or sore. Keep everything in one basket by your chair, so starting takes no effort.",
    "Hand pain or tremor: foam grips on tools and pencils, a lap desk, and a book stand or tablet holder help. Your library may lend instruments, kits, and tools (see the library guide).",
    "Free lessons: libraries, community centers, and senior centers often run classes, and online video lessons cover nearly everything."
  ],
  shortcut: "Pick one: whittling (basswood, carving glove, cut away), harmonica in C, or ukulele with C, A minor, F, and G. Or loom knitting, puzzles, or birdwatching. 10–15 minutes, everything in one basket by the chair.",
  avoid: ["Don't whittle without a glove on the holding hand.", "Don't cut toward yourself.", "Don't push through hand pain; switch hobbies or stop.", "Don't buy expensive gear before you know you like it."],
  sources: [WP_WHIT, WP_HARM, WP_UKE],
  m: H({ head: ["bored", "lonely", "fine"], kw: ["hobby", "hobbies", "seated hobbies", "low energy", "whittling", "carving", "wood carving", "harmonica", "ukulele", "music", "crafts", "loom knitting", "crochet", "puzzles", "birdwatching", "drawing", "something to do"] })
},
{
  id: "seasonfood", grp: "handy", title: "Buying Food When It's Cheap", short: "Produce seasons and the holiday sales calendar, so you buy before prices climb", mins: 8, e: 1,
  voice: "Buy strawberries in May and turkey in November. The calendar does the haggling.",
  callouts: ["In-season produce: piled high and cheap.", "Holiday sales: baking supplies go on sale before the holidays.", "A simple calendar of what's cheap when.", "Stock up, then freeze or store it."],
  steps: [
    "Food in season is cheaper because there's a lot of it. Out of season it's shipped from far away or stored, and the price goes up. When a fruit or vegetable is piled high at the front of the store, it's usually in season.",
    "Rough seasons in the Northern Hemisphere: winter for citrus, cabbage, and root vegetables; spring for asparagus, strawberries, peas, and greens; summer for tomatoes, corn, peaches, berries, melons, and zucchini; fall for apples, pears, pumpkins, winter squash, and sweet potatoes.",
    "How to find yours: seasons shift with climate. In the Southern Hemisphere they're roughly flipped, and the tropics run on wet and dry seasons. Search your area's name plus \"seasonal produce guide,\" or ask a local farm extension office or farmers market. The SNAP-Ed guide (in sources) covers the U.S.",
    "Stores run the same holiday sales every year. In the U.S.: baking supplies (flour, sugar, butter, chocolate chips), canned pumpkin, and broth drop in price in November and December.",
    "Turkey is often cheapest in the weeks before Thanksgiving, sometimes sold below cost to get you in the door. Ham goes on sale around Easter and Christmas. Buy an extra one and freeze it.",
    "Grilling foods (hot dogs, burgers, buns, condiments, charcoal) go on sale around the big summer holiday weekends. Chips, dips, and wings go on sale before big championship games.",
    "Many stores hold canned-goods or \"case lot\" sales in spring or fall. Holiday candy is often half price the day after the holiday. Other countries have their own sale calendars around their own holidays.",
    "Watch for markdowns: meat, bread, and produce near their date get marked down, often in the morning. Freeze meat and bread the same day. Bruised fruit is fine for smoothies, sauce, and baking.",
    "Buy only what you'll eat and can store. A deal you throw away costs full price. The Freezing Food at Its Cheapest guide and the Sale Cycles guide cover storing and how much to buy.",
    "Keep it simple: write a short list in your phone's notes, like \"November: butter, flour, turkey. May: strawberries to freeze,\" and check it at the start of each month."
  ],
  shortcut: "In-season produce is cheaper, so buy what's piled high. U.S. holiday sales: baking supplies and turkey in Nov–Dec, ham at Easter, grilling foods on summer holidays, candy the day after. Look up a seasonal guide for your area. Only buy what you can store and use.",
  avoid: ["Don't buy more than you can store or eat before it spoils.", "Don't assume a big sign means a good price; check the unit price.", "Don't forget your seasons may differ from these; look up your area.", "Don't stock up on foods your diet can't handle just because they're cheap."],
  sources: [SNAPSEAS, WP_SEASF, WP_LOSS],
  m: H({ head: ["hungry", "anxious", "fine"], kw: ["seasonal", "in season", "seasonal food", "produce", "cheap food", "save money food", "holiday sales", "stock up", "turkey", "baking", "sales calendar", "markdowns", "farmers market", "budget"] })
},
{
  id: "stockup", grp: "handy", title: "Sale Cycles and Stocking Up Smart", short: "Know a real low price, buy enough to reach the next sale, and rotate it", mins: 8, e: 1,
  voice: "Sales come back around. Buy enough to get to the next one, not enough to fill the garage.",
  callouts: ["A notebook of prices for things you usually buy.", "Check the sale tag against your notebook.", "Buy just enough to last until the next sale.", "Oldest in front, newest in back."],
  steps: [
    "Most stores put the same items on sale every few weeks, often every 6 to 12 weeks. When something hits its low price, buy enough to last until it comes around again.",
    "Keep a price book: a page in your phone's notes with the 10 to 20 things you buy most and the lowest price you've seen for each, per ounce, pound, or count. After a month or two you'll know a real deal from a fake one.",
    "A \"sale\" sign doesn't always mean a low price. Compare the unit price to your price book. If the price isn't at or near your lowest, skip it.",
    "Stores sell some items very cheap (loss leaders) on the front page of the weekly ad to get you in the door. Buy those and stick to your list for the rest.",
    "How much to buy: roughly how much you use per week times the weeks until the next sale. A family that uses one jar of peanut butter a week and sees a sale every 8 weeks buys about 8.",
    "Check the date and your space before you buy. Canned and dry goods keep a long time. Fresh food needs a freezer plan. The FoodKeeper (in sources) shows how long things last.",
    "Rotate: put new stock behind the old, so you use the oldest first. Write the purchase month on cans and boxes with a marker.",
    "Warehouse clubs and bulk bins can be cheaper per unit, but not always. Check the unit price, and only buy big sizes of things you use fast. Splitting a big pack with a friend or neighbor works too.",
    "Grow a small cushion slowly: grab one extra of a staple you use each week it's on sale. In a few months you have a pantry that also covers bad weeks and power outages.",
    "Low on energy: online ordering shows the sale prices and keeps you on your list. Stocking up also means fewer trips."
  ],
  shortcut: "Sales repeat every 6–12 weeks. Track your usual items' lowest unit price. When one hits it, buy enough to reach the next sale. Check dates and space, write the month on each item, and use the oldest first.",
  avoid: ["Don't buy a sale item you don't normally use.", "Don't stock more fresh food than your freezer holds.", "Don't trust the sign over the unit price.", "Don't overbuy so much it strains this month's budget; build up slowly."],
  sources: [WP_PBOOK, WP_LOSS, FKEEP],
  m: H({ head: ["anxious", "fine", "hungry"], kw: ["stock up", "stockpile", "sales cycle", "sale", "price book", "unit price", "loss leader", "weekly ad", "bulk", "warehouse", "pantry", "rotate", "first in first out", "save money", "budget"] })
},
{
  id: "freezepeak", grp: "handy", title: "Freezing Food at Its Cheapest", short: "Freeze produce, meat, and bread while it's cheap, without freezer burn", mins: 10, e: 2,
  voice: "The freezer turns a one-week sale into six months of cheap dinners.",
  callouts: ["Fruit frozen flat on a tray first.", "Vegetables boiled briefly (blanched), then dunked in ice water.", "Flat bags with the air pressed out, labeled.", "Freezer at 0°F (−18°C) or colder."],
  steps: [
    "Keep the freezer at 0°F (−18°C) or colder. Food kept that cold stays safe indefinitely; only the quality fades over time. A cheap freezer thermometer tells you for sure.",
    "Fruit: wash, dry, cut if needed, and spread in one layer on a tray. Freeze until hard (a few hours), then move to a bag. The fruit won't clump, so you can grab a handful. Berries, peaches, bananas, and mango all work.",
    "Most vegetables need blanching first: drop into boiling water briefly (often 2 to 4 minutes, depending on the vegetable), then straight into ice water to stop cooking. This keeps color, texture, and flavor. Times for each vegetable are in the National Center for Home Food Preservation guide (in sources).",
    "Onions, peppers, and fresh herbs can be chopped and frozen raw. Herbs freeze well in ice cube trays with a little water or oil.",
    "Meat: freeze in meal-size portions. Wrap tightly or use freezer bags with the air pressed out. Flat bags freeze and thaw faster and stack like books.",
    "Bread, tortillas, butter, cheese (best shredded), and cooked rice and beans freeze well. So do soups, chili, and casseroles in single portions, which makes a cheap ready meal for low-energy days.",
    "Don't freeze well: lettuce, cucumbers, raw potatoes, eggs in the shell, and mayonnaise-based salads. They turn mushy or split.",
    "Freezer burn (dry, pale patches) comes from air. Freezer-burned food is safe to eat but tastes flat. Press out the air, double-wrap, and use food within the suggested times.",
    "Label every bag with what it is and the month. Keep a short list on the freezer door or in your phone, so nothing gets lost in the back.",
    "Thaw in the fridge, in cold water in a sealed bag, or in the microwave if you cook it right away. Don't thaw meat on the counter. Food thawed in the fridge can be refrozen, though it loses some quality.",
    "Power out: keep the door shut. A full freezer stays cold about 48 hours, a half-full one about 24. The Food Without a Fridge guide covers what to do next."
  ],
  shortcut: "Freezer at 0°F/−18°C. Fruit on a tray first, then bag. Blanch most vegetables, then ice water. Meat in flat, air-free portions. Label with the month. Thaw in the fridge, not on the counter.",
  avoid: ["Don't freeze lettuce, cucumbers, raw potatoes, or eggs in the shell.", "Don't leave air in the bag.", "Don't thaw meat on the counter.", "Don't pack a warm pot straight into the freezer; cool it in the fridge first, in shallow containers."],
  sources: [NCHFPF, WP_BLANCH, WP_FBURN, FKEEP],
  m: H({ head: ["hungry", "fine", "bored"], kw: ["freeze", "freezing", "freezer", "freezer burn", "blanch", "blanching", "frozen fruit", "frozen vegetables", "meal prep", "batch cooking", "thaw", "save money food", "stock up", "seasonal"] })
},
{
  id: "offseason", grp: "handy", title: "Off-Season Buys Beyond Food", short: "Coats in spring, fans in fall: when stores clear what nobody's buying yet", mins: 7, e: 1,
  voice: "Buy the thing when nobody else wants it. Then wait for the weather to catch up.",
  callouts: ["Winter coats on clearance in spring.", "Fans and grills marked down at summer's end.", "Holiday decorations the day after the holiday.", "Notes on what to buy next year."],
  steps: [
    "Stores clear out what's done selling to make room for the next season. Buying a season early, or right at the end, is often the cheapest time.",
    "Clothes: winter coats, boots, and sweaters are cheapest in late winter and early spring. Shorts, sandals, and swimsuits are cheapest in late summer.",
    "Heating and cooling: fans, window air conditioners, and pool gear go on clearance at the end of summer. Space heaters, blankets, and electric throws are cheaper in spring.",
    "Outdoor and garden: grills, patio furniture, hoses, and garden tools get marked down at the end of summer and in early fall. Seeds and plants go cheap late in the planting season.",
    "Home: sheets and towels often go on sale in January (\"white sales\"). Holiday decorations, wrapping paper, and cards are half price or less right after the holiday, so buy for next year then.",
    "School and office supplies are cheapest during back-to-school sales (late summer in the U.S.). Stock up on pens, paper, and notebooks for the whole year.",
    "Big items: TVs, appliances, and mattresses often go on sale on major holiday weekends. Electronics and appliances get cheaper when the new model comes out; last year's version is usually fine.",
    "Gifts: pick up gifts on clearance through the year and keep them in one bin with a list. It saves money and a December crash.",
    "How to find yours: sale timing varies by country, store, and year. Keep a note in your phone of what you saw cheap and when, and check it each season. Price-history sites and apps show whether a \"sale\" is real.",
    "Only buy what you'll use. A cheap coat in the wrong size still costs money. Check the return policy, since clearance is often final sale."
  ],
  shortcut: "Buy a season early or right at the end: coats in spring, fans and grills at summer's end, heaters in spring, linens in January, decorations the day after the holiday, school supplies in back-to-school sales, last year's model of electronics. Clearance is often final sale.",
  avoid: ["Don't buy clearance just because it's cheap.", "Don't guess sizes for next year on final-sale items.", "Don't skip checking the return policy.", "Don't trust \"was\" prices; check the price history."],
  sources: [WP_CLEAR, WP_WSALE],
  m: H({ head: ["fine", "bored", "anxious"], kw: ["off season", "off-season", "clearance", "end of season", "when to buy", "best time to buy", "sales", "coats", "air conditioner", "fans", "heater", "white sale", "back to school", "holiday clearance", "gifts", "save money", "budget"] })
},
{
  id: "utilcut", grp: "handy", title: "Cutting Utility Bills at Home", short: "Heating, cooling, water heater, and standby power: the changes that actually move the bill", mins: 10, e: 1,
  voice: "Heating, cooling, and hot water are most of the bill. Start there, not with the night-light.",
  callouts: ["Set the thermostat a few degrees closer to the outside temperature.", "Water heater at 120°F (49°C).", "Weatherstrip doors and seal drafts.", "Power strip to turn off devices that use power while off."],
  steps: [
    "Heating and cooling are usually the biggest part of an energy bill, then water heating. Small changes there beat a dozen tiny ones elsewhere.",
    "Thermostat: set it a few degrees cooler in winter and warmer in summer, more when you're asleep or out. A programmable or smart thermostat does it for you. Comfort and health come first. MS, heat sensitivity, and some meds make temperature a medical need, so save elsewhere if you have to.",
    "Ceiling fans cool people, not rooms. Turn them off when you leave. In summer they let you set the thermostat a bit higher and feel the same.",
    "Change or clean the furnace and AC filter on schedule (often every 1 to 3 months). A clogged filter makes the system work harder.",
    "Drafts: feel around doors and windows on a windy day. Weatherstripping, door sweeps, and caulk are cheap. Heavy curtains help: closed on hot sunny days, open on sunny winter days.",
    "Water heater: set the water heater to 120°F (49°C), which is warm enough for most homes and less likely to scald. Fix dripping hot taps, and use a low-flow showerhead. Wash clothes in cold water; most of a washer's energy goes into heating water.",
    "Standby power: TVs, game consoles, and chargers draw power while off. Plug them into a power strip or smart plug and switch the strip or plug off at night.",
    "Lights: LED bulbs use far less power and last for years. Replace the bulbs you use most first.",
    "Fridge and freezer: keep the door seals clean and tight, and don't set them colder than needed (fridge 37–40°F, or 3–4°C; freezer 0°F, or −18°C). An old second fridge in the garage can cost a lot to run.",
    "Water bill: fix running toilets (put a few drops of food coloring in the tank; if color shows in the bowl without flushing, it leaks). Run the dishwasher and washer only when full. Water the yard early or late in the day.",
    "Ask the companies: budget billing evens out seasonal spikes. Many utilities have free home energy checks, rebates, and low-income or medical programs. Some areas protect people with medical equipment from shutoffs, so ask yours. The Lower Your Bills guide in Money covers the phone calls.",
    "Help paying: LIHEAP (U.S., through 211 or your local agency), and Lifeline for phone or internet. Other countries have their own programs; your utility or a social services office knows them."
  ],
  shortcut: "Heating, cooling, and hot water are most of the bill. Shift the thermostat a few degrees (comfort and health first), seal drafts, water heater at 120°F/49°C, cold-water laundry, power strips for standby, LEDs. Ask about budget billing, rebates, and help programs.",
  avoid: ["Don't risk overheating or getting too cold to save money; with MS or heat-sensitive meds, temperature is a health need.", "Don't use an oven or grill to heat the house.", "Don't block heating or cooling vents with furniture.", "Don't skip asking about medical or low-income programs."],
  sources: [DOESAVE, WSENSE, LIHEAP2, LIFE2],
  m: H({ head: ["anxious", "fine", "bored"], kw: ["utility bill", "utilities", "electric bill", "power bill", "gas bill", "water bill", "save energy", "energy saving", "thermostat", "water heater", "drafts", "weatherstripping", "standby power", "phantom load", "led bulbs", "liheap", "budget billing", "save money"] })
},
{
  id: "lowprep", grp: "handy", title: "Meal Prep on Low Energy", short: "Sit down, prep parts not meals, and let the freezer and shortcuts carry the week", mins: 8, e: 1,
  voice: "You don't need five matching containers. You need tomorrow's dinner to be easier than today's.",
  callouts: ["Sit down to chop.", "Sheet pan in the oven: one pan, one cleanup.", "Cook the parts separately, then mix and match.", "Portions to the fridge or freezer, with a date."],
  steps: [
    "Pick your best hour of the week, not a whole afternoon. Even 30 minutes of prep saves several tired evenings.",
    "Sit down: chop at the table on a stool, with a damp towel under the cutting board so it won't slide. Bring everything to you in one trip.",
    "Buy the shortcuts if energy is your tightest budget: pre-cut vegetables, frozen vegetables and onions, rotisserie chicken, canned beans, bagged salad, and microwave rice. They cost more, but they save the most effort.",
    "Prep parts, not full meals: one protein (shredded chicken, browned ground meat, or beans), one grain (rice, pasta, or potatoes), and one or two vegetables. Mix them into bowls, wraps, tacos, soup, or eggs through the week, so you don't get bored.",
    "One-pan cooking: a sheet pan of chopped vegetables and chicken pieces with oil and seasoning, roasted at around 400°F (200°C) for 20 to 30 minutes. Line the pan with foil or parchment and there's almost nothing to wash.",
    "Let a slow cooker or electric pressure cooker do the work: dump in meat or beans, vegetables, broth, and seasoning, then walk away. It makes enough for several days.",
    "Cook once, eat twice or more: double whatever you make and freeze half in single portions. Soups, chili, stews, and casseroles freeze best.",
    "Food safety: get leftovers into the fridge within 2 hours. Eat them within 3 to 4 days, or freeze them. Reheat until steaming hot. Shallow containers cool faster.",
    "Label containers with what's inside and the date. Painter's tape and a marker work fine.",
    "Make the bad-day backup: a few no-cook meals for days with nothing left, like yogurt and granola, peanut butter on bread, cheese and crackers, or a frozen meal. Eating something easy is better than skipping meals.",
    "More: the Batch Cook and Leftovers guide in Cooking, the Freezing Food at Its Cheapest guide, and Cheap Pantry Cooking."
  ],
  shortcut: "Pick your best 30 minutes. Sit to chop. Buy shortcuts if energy is tight. Prep one protein, one grain, and one or two vegetables, and mix them all week. Use a sheet pan or slow cooker. Fridge within 2 hours, eat in 3–4 days or freeze. Keep no-cook backups.",
  avoid: ["Don't leave cooked food out more than 2 hours.", "Don't plan a full day of prep; short sessions win.", "Don't feel bad about shortcuts. They're tools.", "Don't stand the whole time if a stool will do."],
  sources: [FSISLEFT, FKEEP, MYPLATE],
  m: H({ head: ["hungry", "tired", "fine"], kw: ["meal prep", "low energy", "batch cooking", "cook ahead", "easy meals", "slow cooker", "crock pot", "sheet pan", "leftovers", "freezer meals", "tired cooking", "fatigue", "chronic illness", "spoonies", "sitting to cook"] })
},
{
  id: "interview", grp: "adult", title: "Job Interviews That Go Well", short: "Research, stories, questions to ask, accommodations, and following up", mins: 12, e: 2,
  voice: "They already liked you on paper. The interview is just checking you're a real, decent person.",
  callouts: ["Notes on the job, plus a few stories about your past work.", "Practice out loud first, even to a mirror.", "Bring your own questions. You're checking them out too.", "A short thank-you email after."],
  steps: [
    "Research for 20 minutes: read the job post, the company's website, and recent news. Write down 3 things the job needs and how you've done each one.",
    "Prepare a short answer to \"Tell me about yourself\": who you are at work, what you're good at, and why this job. Aim for about one minute. Don't recite your life story.",
    "Most questions ask for an example. Use a simple story shape: the situation, what you did, and how it turned out. Have 4 or 5 stories ready: a problem you fixed, a hard customer or coworker, a mistake you learned from, and something you're proud of.",
    "Weakness question: name a real but fixable one and what you do about it. \"I used to lose track of small tasks, so now I keep everything in one list\" works.",
    "Practice out loud, with a friend or in front of a mirror or phone camera. Saying your answers once out loud makes them far easier the second time.",
    "Write 2 or 3 questions to ask them: what a normal day looks like, what success looks like in the first few months, and what the team is like. Having none can look like low interest.",
    "Day before: plan the route or test the video call, lay out clothes a step above what the job wears day to day, and print or save a copy of your resume. Aim to arrive 10 minutes early.",
    "In the room: a greeting, eye contact as much as is comfortable, and it's fine to pause and think before answering. \"Good question. Let me think for a second\" is a strong answer, not a weak one.",
    "Disability: you usually don't have to share a disability or diagnosis in an interview. You can ask for accommodations for the interview itself, like a seated or video interview, extra time, or questions in writing. In the U.S., the ADA covers this, and JAN (in sources) has free advice. Other countries have their own laws; a local disability rights group knows them.",
    "Pay: if they ask what you want, give a range based on research for that job and area. Wait to bring up pay and benefits until they do or an offer comes, unless the post doesn't list it.",
    "After: send a short thank-you email the same day. Thank them, mention one thing you talked about, and say you're still interested.",
    "Didn't get it? Ask politely for feedback. Most job seekers hear no many times. It's a numbers game, not a verdict on you."
  ],
  shortcut: "Research the job. Prep a one-minute intro and 4–5 short stories (situation, what you did, result). Practice out loud. Bring 2–3 questions. Arrive early. Pauses are fine. Ask for interview accommodations if you need them. Thank-you email the same day.",
  avoid: ["Don't badmouth a past employer.", "Don't wing it without saying your stories out loud once.", "Don't pay for a job or share bank details before a real offer; that's a scam sign.", "Don't take a no as a verdict on you."],
  sources: [COSINT, COSQ, JAN, EEOCD, FTCJOB],
  m: J({ kw: ["interview", "job interview", "interview tips", "interview questions", "tell me about yourself", "weakness question", "thank you note", "salary", "accommodations", "ada", "disability job", "nervous interview"] })
},
{
  id: "resume", grp: "adult", title: "Writing a Good Resume", short: "One clean page, results not duties, gaps handled honestly, and matched to each job", mins: 12, e: 2,
  voice: "A resume has about ten seconds to get you a phone call. Make those seconds easy.",
  callouts: ["One clean page, simple layout.", "Results with numbers, not just a list of duties.", "Use the same key words as the job post.", "Proofread, then save as a PDF."],
  steps: [
    "Goal: get the interview, not tell your whole history. One page is best for most people; two only for long, relevant experience.",
    "Top: your name, city and state (no street address needed), phone, email, and a link to a work profile if you have one. Use a plain, grown-up email address.",
    "Optional summary: 2 or 3 lines on what you do and what you're good at, written for this job. \"Patient trainer and supervisor with 10 years in sales\" beats \"Hard worker seeking opportunity.\"",
    "Experience: newest first. Job title, employer, city, and years. Under each, 3 to 5 bullets that start with an action word (trained, ran, fixed, cut, built).",
    "Show results, not just duties. \"Answered phones\" becomes \"Handled 60 calls a day and cut hold times.\" Numbers, sizes, and money stand out, even rough ones.",
    "Skills: a short list that matches the job, like software, tools, licenses, languages, and certifications. Leave out skills everyone has.",
    "Match each job: read the post and use its words for skills you really have. Many employers screen resumes with software first, so a plain layout helps: no tables, text boxes, or graphics, and normal headings like Experience, Education, and Skills.",
    "Gaps: you don't owe a diagnosis. A short, honest line works, like \"2021–2023: Health leave, now ready for work,\" or \"Family caregiving.\" Volunteering, classes, and projects during a gap count.",
    "Little paid experience? Put skills and volunteer work first, and include school projects, caregiving, mutual aid, and side jobs. It all shows what you can do.",
    "Leave off: photos, age or birth date, marital status, salary history, and \"references available on request\" (it's assumed). Practices differ by country; some expect a photo or longer CV, so look up your country's norms.",
    "Proofread the resume out loud, then have one other person read it. Save the resume as a PDF named with your name, like Firstname-Lastname-Resume.pdf.",
    "Free help: libraries and U.S. job centers (American Job Centers, findable through CareerOneStop) review resumes for free. If you're on disability benefits, Ticket to Work (in sources) has free job help and explains how working affects benefits."
  ],
  shortcut: "One plain page. Name, city, phone, email. Short summary for this job. Newest jobs first with 3–5 action-word bullets showing results. Use the job post's words. Handle gaps with one honest line. Proofread out loud and save as a PDF.",
  avoid: ["Don't lie; it gets checked.", "Don't use fancy layouts that screening software can't read.", "Don't send the same resume to every job.", "Don't explain a medical gap in detail; one line is plenty."],
  sources: [COSRES, COSRESW, TTW, JAN],
  m: J({ kw: ["resume", "résumé", "cv", "curriculum vitae", "write a resume", "resume tips", "employment gap", "job application", "cover letter", "ats", "skills", "work history", "ticket to work"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
