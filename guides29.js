/* Spare Brain field guides, part 29 (v321): Plan a Trip ("trip").
   For anyone: near or far, alone or in a group, disabled or not. No personal examples.
   One guide, six short steps. Each step has optional detail ("more") with plain checklists.
   Nothing here is stored or ticked off: unknown or skipped never means done.
   Not medical, legal, or travel advice. Sources checked Dec 17, 2026. */
(() => {
const YB = ["CDC Yellow Book (health information for international travel)", "https://www.cdc.gov/yellow-book/"];
const YB_CHRONIC = ["CDC Yellow Book: Travelers with chronic illnesses", "https://www.cdc.gov/yellow-book/hcp/travelers-with-additional-considerations/travelers-with-chronic-illnesses.html"];
const YB_IMMUNE = ["CDC Yellow Book: Immunocompromised travelers", "https://www.cdc.gov/yellow-book/hcp/travelers-with-additional-considerations/immunocompromised-travelers.html"];
const CDC_DEST = ["CDC Travelers' Health: Advice by destination", "https://wwwnc.cdc.gov/travel/destinations/list"];
const STATE = ["U.S. State Department: Travel.State.Gov (advisories, entry rules)", "https://travel.state.gov/"];
const PASS = ["U.S. State Department: Passports", "https://travel.state.gov/content/travel/en/passports.html"];
const STATE_HEALTH = ["U.S. State Department: Medicine and health abroad", "https://travel.state.gov/content/travel/en/international-travel/before-you-go/your-health-abroad.html"];
const FTC = ["FTC: Avoid scams when you travel", "https://consumer.ftc.gov/articles/avoid-scams-when-you-travel"];
const TSA_BRING = ["TSA: What can I bring?", "https://www.tsa.gov/travel/security-screening/whatcanibring/all"];
const TSA_ID = ["TSA: Accepted ID at the checkpoint", "https://www.tsa.gov/travel/security-screening/identification"];
const TSA_CARES = ["TSA Cares: Help at screening for disabilities and medical conditions", "https://www.tsa.gov/travel/passenger-support"];
const DOT_ACAA = ["U.S. Department of Transportation: Air travel rights for passengers with disabilities", "https://www.transportation.gov/airconsumer/passengers-disabilities"];

window.GUIDES.push({
  id: "trip", grp: "adult", title: "Plan a Trip", short: "Money, booking, health, getting around, packing, and home, one piece at a time", mins: 30, e: 2,
  voice: "Start with where, roughly when, who's going, and what you can spend. Work out the rest a piece at a time.",
  callouts: ["Where, when, who, and what you can spend.", "Who looks after home, pets, and keys.", "Medicines and essentials in your carry-on.", "A slow day to recover when you get back."],
  steps: [
    "Trip and money. Write down where, roughly when, who's going, and what you can spend. Then list every cost, and mark each one estimated, paid, or still due. Skip any piece that doesn't fit your trip.",
    "Book safely. Check that the business and the address are real, using a source you found yourself. Know the full price and the last day to cancel before you pay. A credit card gives you the most ways to dispute a charge.",
    "Health and documents. Do this before you pay for anything you can't get back. Check ID, passport, visa, and entry rules on official sites. If you have a long-term health condition or a weak immune system, talk to a clinician about the trip, ideally 4 to 6 weeks ahead.",
    "Getting there and around. Plan how you get from the station or airport to where you're staying, plus a backup. Ask exact questions about access, like steps, bathroom, and distances. Leave room for rest and easy ways out.",
    "Pack for this trip. Start with the core list, then add only what this trip needs. Medicines, chargers, and anything you can't do without go in your carry-on.",
    "Home, pets, and coming back. Pick who looks after home and pets, and what happens if something goes wrong. Plan the trip home and a slow day after it. Know what you'll do if you get sick, lose medicine, or a booking falls through.",
    "Not medical, legal, or travel advice. Rules change, so check the official links in this guide before you book."
  ],
  more: [
    { h: "Trip and money", p: [
        "Pick a budget you're comfortable with. This guide can't tell you whether you can afford a trip. Money can help you see what you'll have left.",
        "Mark each cost estimated, paid, or still due. If you don't know a cost yet, leave it as unknown. Don't count it as zero.",
        "If some costs are missing, call your total a partial total, like \"$600 so far, 2 costs not known yet.\"",
        "Prices often leave out taxes, resort or cleaning fees, baggage, seat fees, parking, and tips. Add them in.",
        "To save: compare the full price, not the first price shown. Moving the dates a few days can change the cost. A place with a kitchen or laundry can save on meals and packing. Easy cancellation can be worth paying a little more for.",
        "The cheapest option isn't always the right one. A cheap room up three flights of stairs, or a 5 a.m. flight, can cost you more in energy than it saves.",
        "In Money: a savings goal holds the money you're putting aside. A one-time bill holds a payment with a due date, like the rest of a deposit. Use one or the other for each cost. Putting the same cost in both counts it twice. Nothing goes into Money until you type it in and tap Save."
      ], ck: ["Getting there and back", "Where you'll stay", "Meals and snacks", "Local transport, parking, and fuel", "Activities and tickets", "Travel insurance", "Access needs (equipment rental, accessible taxis, help)", "Documents (passport, visa, photos)", "Pet care or house-sitting", "Extra for surprises and delays"] },
    { h: "Book safely", p: [
        "Look up the business, the property address, and a phone number yourself, from a source you trust. Don't rely on the listing or the message alone.",
        "Before you pay, find the total price with taxes and fees, the refund rules, and the last date you can cancel. Write the cancel date down.",
        "A credit card usually gives you the strongest way to dispute a charge. It doesn't stop theft, so still watch your statements.",
        "Walk away from pressure, like \"only 1 room left\" or \"pay in the next hour.\" Never pay with gift cards, a wire transfer, or crypto. A real business won't ask for only those.",
        "If you get an unexpected message asking for a payment or ID, don't use its link or phone number. Contact the company or agency using a number or website you already know.",
        "For passports and visas, use official government websites. Lookalike sites charge extra fees.",
        "Booking and paying happen outside Spare Brain. Don't put card numbers or passport scans in Spare Brain. It isn't built to keep those safe."
      ], ck: ["Business, address, and phone checked on my own", "Total price with taxes and fees", "Refund rules read", "Last day to cancel written down", "Paid with a card I can dispute"] },
    { h: "Health and documents", p: [
        "Do this step before you book anything you can't get your money back for.",
        "Traveling to another country: check passports, visas, rules for any country you change planes in, entry rules, travel advisories, and recommended vaccines. Some countries need months of passport validity left. Check the official rules for your trip instead of guessing.",
        "Traveling in your own country: check what ID your airline, train, or bus accepts.",
        "If you have a long-term health condition, take medicine that weakens your immune system, or are pregnant, talk to a clinician about the trip. Ideally do this 4 to 6 weeks ahead, or earlier if a treatment or vaccine needs planning around. If you're leaving soon, ask anyway. Last-minute advice still helps.",
        "Some treatments, like drugs that lower B cells, can make vaccines work less well. Live vaccines may not be safe with some medicines. If a place needs yellow fever vaccine, you may need a different plan. Your clinician decides this with you. Spare Brain doesn't clear you to travel, set vaccine schedules, or change treatment.",
        "Medicines: keep them in your carry-on, in their original containers, with enough extra for delays. Bring a list of your medicines, and a letter from your clinician if you need one. Check that each medicine is legal where you're going, and how to keep it at the right temperature. If you cross time zones, ask your clinician or pharmacist how to time doses. Check that your equipment works with the local power.",
        "Ask about precautions for where you're going: infections, food and water, insects, and coughs and colds. Vaccines help but don't give complete protection.",
        "Know where you'd get care if you get sick, and what you'd do. Check your health coverage away from home: does it cover care there, is any existing condition left out, and does it pay to bring you home? Cancellation cover alone isn't enough.",
        "Keep copies of your documents somewhere safe that works offline, like a printed copy in a separate bag. Don't keep them in Spare Brain."
      ], ck: ["ID, passport, or visa rules checked on the official site", "Clinician talked to, if it applies", "Enough medicine, plus extra for delays", "Medicine list (and letter, if needed)", "Medicine is legal and can be stored right where I'm going", "Health coverage away from home checked", "Where to get care there", "Document copies stored safely offline"] },
    { h: "Getting there and around", p: [
        "Plan how you get from the airport or station to where you're staying, and a backup if that falls through.",
        "Plan how you'll get around once you're there, and what you'll do if a ride doesn't show up.",
        "\"Accessible\" alone doesn't tell you enough. Ask exact questions: How many steps to the door? Is there a step-free shower, and where are the grab bars? How high is the bed? How far is the walk from parking or the stop? Is there cooling? Is it quiet? Will your mobility equipment fit?",
        "If you need help on a plane, train, or bus, ask the carrier ahead of time, and again at check-in.",
        "Keep activities flexible. Have a low-effort option for each day, know how you'd leave early, and leave recovery time between big things. There's no right number of activities.",
        "Traveling with others? Share phone numbers, pick a place to meet if you get split up, and agree who books what. Agree ahead that anyone can split off and rest."
      ], ck: ["From the airport or station to where I'm staying", "Backup ride", "Getting around there", "Access questions answered in writing", "Carrier help requested, if needed", "A low-effort option each day", "Group contacts and meeting place, if traveling with others"] },
    { h: "Pack for this trip", p: [
        "Start with the core list. Then add only the parts that fit this trip. Change the amounts to suit you.",
        "Weather apps and maps help, but they can't tell you a place is safe. Check local conditions for where you'll be.",
        "Check current carrier and security rules for medicines, liquids, batteries, and medical equipment before you pack. TSA Cares can help with screening in the U.S."
      ], ck: ["Core: ID and documents, medicines, phone and charger, wallet, clothes for the days you'll be there, toiletries, glasses or contacts", "Carry-on: medicines, chargers, a change of clothes, anything you can't do without", "Power: chargers, plug adapters, a battery pack", "Backup for key equipment (spare parts, a repair kit, a charger)", "Longer trip: laundry plan or more clothes", "Weather: layers, rain gear, sun protection, or warm things", "Ground: shoes for walking, cane tips or wheels for rough ground", "Activities: anything special they need", "Medical: supplies, cooler bag, sharps container, if it applies", "Sensory: earplugs, headphones, sunglasses, something for your hands", "Children or people you care for: their medicines, comfort items, and supplies"] },
    { h: "Home, pets, and coming back", p: [
        "Pick someone to look after home or pets, and a backup if they can't.",
        "Write down feeding, medicine, and walk times for pets, plus the vet's phone number. Agree what they should do in an emergency, and how much they can spend.",
        "Sort out keys, mail, and deliveries. Check the home before you go: windows, stove, taps, and anything plugged in that shouldn't be.",
        "Plan the trip home and how you'll get from the station or airport. Have basics waiting, like food that's easy to make and your regular medicines. Leave a slow day after you get back if you can.",
        "Have a plan for when things go wrong: you get sick, you lose medicine, a booking is canceled, or a place turns out not to be accessible. Know who you'd call, where you'd go, and roughly what it would cost."
      ], ck: ["Home and pet carer, plus a backup", "Pet feeding, medicine, and vet number written down", "Emergency plan agreed with the carer", "Keys, mail, and deliveries", "Home checked before leaving", "Ride home booked or planned", "Easy food and medicines ready for coming back", "Plan for illness, lost medicine, cancellation, or failed access"] }
  ],
  shortcut: "Start with where, when, who, and what you can spend. Check health and document rules before you pay for anything you can't get back. Book with a card you can dispute, and never pay with gift cards, wires, or crypto. Pack medicines in your carry-on, plus extra. Plan the trip home and a slow day after.",
  avoid: ["Don't count an unknown cost as zero. Call it unknown.", "Don't pay with gift cards, wire transfers, or crypto.", "Don't use a link or number from an unexpected message. Contact the company a way you already know.", "Don't put card numbers or passport scans in Spare Brain.", "Don't trust the word \"accessible\" alone. Ask exact questions."],
  bud: ["Set up a trip savings goal", "trip"],
  sources: [YB, YB_CHRONIC, YB_IMMUNE, CDC_DEST, STATE, PASS, STATE_HEALTH, FTC, TSA_BRING, TSA_ID, TSA_CARES, DOT_ACAA],
  checked: "Dec 17, 2026",
  m: { head: ["overwhelmed"], loc: ["home"], who: ["alone", "family"], kw: ["trip", "travel", "traveling", "vacation", "holiday trip", "road trip", "flight", "flying", "plane", "hotel", "passport", "visa", "packing", "pack for a trip", "booking", "travel insurance", "travel budget", "travel vaccines"] }
});
})();
