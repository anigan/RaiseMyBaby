// Bundled parenting guide articles (birth to 5 years). General information only,
// paraphrased from mainstream sources (AAP, CDC, NHS, WHO, Red Nose / Safe to Sleep).

export type GuideCategory = 'feeding' | 'sleep' | 'care' | 'health' | 'development' | 'safety' | 'parents';

export const GUIDE_CATEGORIES: { id: GuideCategory; label: string; emoji: string }[] = [
  { id: 'feeding', label: 'Feeding', emoji: '🍼' },
  { id: 'sleep', label: 'Sleep', emoji: '😴' },
  { id: 'care', label: 'Everyday care', emoji: '🛁' },
  { id: 'health', label: 'Health', emoji: '🩺' },
  { id: 'development', label: 'Growing & learning', emoji: '🧸' },
  { id: 'safety', label: 'Safety', emoji: '🛡️' },
  { id: 'parents', label: 'For parents', emoji: '💛' },
];

export interface GuideSection {
  heading?: string;
  text?: string;
  bullets?: string[];
}

export interface GuideArticle {
  id: string;
  emoji: string;
  title: string;
  category: GuideCategory;
  summary: string;
  ageFromMonths?: number;
  ageToMonths?: number;
  keywords?: string[];
  sections: GuideSection[];
  seeDoctor?: string[];
  sources: string[];
}

const AAP = 'AAP – HealthyChildren.org';
const CDC = 'CDC';
const NHS = 'NHS';
const WHO = 'WHO';
const SAFE_SLEEP = 'Safe to Sleep (NIH) / Red Nose';

export const GUIDE_ARTICLES: GuideArticle[] = [
  // ───────────────────────────── FEEDING ─────────────────────────────
  {
    id: 'starting-solids',
    emoji: '🥕',
    title: 'Starting solid foods',
    category: 'feeding',
    summary: "When and how to start solids, first foods, allergens and staying safe from choking.",
    ageFromMonths: 4,
    ageToMonths: 12,
    keywords: ['weaning', 'complementary feeding', 'purée', 'puree', 'baby-led weaning', 'BLW', 'first foods', 'allergen', 'peanut', 'egg', 'gagging', 'honey'],
    sections: [
      {
        heading: 'When to start',
        text: "Most babies are ready for solids at around 6 months. Never start before 4 months (17 weeks) – a young baby's gut and swallowing aren't ready yet.",
        bullets: [
          "Breast milk or formula is still the main food and drink until the first birthday.",
          "If your baby was born early, ask your doctor when to start.",
        ],
      },
      {
        heading: 'Signs your baby is ready',
        bullets: [
          "Sits up with support and holds their head steady.",
          "Brings toys and hands to their mouth.",
          "Watches you eat and leans in or opens their mouth for food.",
          "No longer pushes food straight back out with their tongue (tongue-thrust reflex has faded).",
          "Note: waking more at night or chewing fists are not signs of readiness on their own.",
        ],
      },
      {
        heading: 'First foods and textures',
        bullets: [
          "Offer iron-rich foods early: meat, fish, lentils, beans, eggs, tofu and iron-fortified cereal.",
          "Add soft vegetables and fruit – try bitter veg like broccoli often, not just sweet ones.",
          "Move from smooth purées to mashed, lumpy, then soft finger foods within a few months.",
          "Puréed spoon-feeding and baby-led weaning (soft finger foods) are both fine – many families mix them.",
          "Offer water in an open or free-flow cup with meals from about 6 months.",
          "Expect tiny amounts at first – it's about learning and tasting.",
        ],
      },
      {
        heading: 'Allergens: introduce early',
        bullets: [
          "Introduce common allergens like peanut (smooth butter thinned, never whole nuts), egg and dairy from around 6 months, one at a time.",
          "Once tolerated, keep offering them regularly as part of the diet.",
          "If your baby has severe eczema or a known food allergy, talk to your doctor first – they may advise testing or earlier, planned introduction.",
        ],
      },
      {
        heading: 'Foods to avoid',
        bullets: [
          "No honey before 12 months – risk of infant botulism.",
          "No cow's milk as a main drink before 12 months (small amounts in cooking are fine).",
          "No added salt or sugar, and no juice or sugary drinks.",
          "Avoid raw or runny eggs unless they are marked safe for babies in your country, and avoid unpasteurised cheese.",
        ],
      },
      {
        heading: 'Choking safety and gagging',
        bullets: [
          "Always sit baby upright in a high chair and stay with them while they eat.",
          "Cut grapes, cherry tomatoes and blueberries into quarters lengthways.",
          "No whole nuts, popcorn or hard sweets for under-5s.",
          "Cook hard veg like carrot until soft, or grate raw carrot and apple.",
          "Cut sausages lengthways into thin strips; avoid globs of nut butter.",
          "Gagging is normal and noisy – baby coughs, splutters and turns red. Let them work it out.",
          "Choking is often silent: baby can't cry, cough or breathe. Act fast (see Choking first aid).",
        ],
      },
    ],
    seeDoctor: [
      "Call emergency services for swelling of the face, lips or tongue, wheezing, trouble breathing or floppiness after eating – possible severe allergic reaction.",
      "Hives, vomiting or a new rash after a new food: stop that food and speak to your doctor.",
      "Your baby refuses all solids by around 9 months or struggles to move to lumpier textures.",
    ],
    sources: [AAP, NHS, WHO, 'NIAID peanut allergy prevention guidelines (2017)'],
  },
  {
    id: 'burping',
    emoji: '🫧',
    title: 'Burping your baby',
    category: 'feeding',
    summary: "Why babies need burping, when to do it, and three easy positions that work.",
    ageFromMonths: 0,
    ageToMonths: 9,
    keywords: ['wind', 'gas', 'winding', 'burp', 'trapped wind', 'spit up'],
    sections: [
      {
        heading: 'Why and when',
        text: "Babies swallow air while feeding, which can make them uncomfortable, fussy or full too soon. A burp lets that air out.",
        bullets: [
          "Breastfed babies: burp when switching sides and at the end of the feed.",
          "Bottle-fed babies: try a burp every 60–90 ml (2–3 oz), and at the end.",
          "Burp more often if your baby is gassy, fussy or spits up a lot.",
          "If no burp comes after a few minutes, it's fine to carry on – not every feed brings one.",
        ],
      },
      {
        heading: 'Three burping positions',
        bullets: [
          "Over the shoulder: hold baby upright with their chin on your shoulder and gently pat or rub their back.",
          "Sitting on your lap: sit baby up, lean them slightly forward, support chest and chin with one hand (not the throat), and pat with the other.",
          "Face-down across your lap: lay baby tummy-down across your knees, head a little higher than chest, and rub or pat their back.",
        ],
      },
      {
        heading: 'Helpful tips',
        bullets: [
          "Put a cloth on your shoulder or lap – a little milk often comes up too.",
          "Gentle, steady patting or circular rubs work better than firm thumps.",
          "Keep baby upright for 10–15 minutes after feeds if they spit up a lot.",
          "Spit-up is very common and usually harmless if baby is gaining weight and content.",
        ],
      },
    ],
    seeDoctor: [
      "Forceful (projectile) vomiting, especially after every feed.",
      "Green or yellow (bile-coloured) vomit, or blood in vomit – get urgent help.",
      "Poor weight gain, fewer wet nappies, or refusing feeds.",
      "Seems in pain, arches back and screams with most feeds.",
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'breastfeeding-holds',
    emoji: '🤱',
    title: 'Breastfeeding holds and a good latch',
    category: 'feeding',
    summary: "Five comfy breastfeeding positions and how to tell your baby is latched on well.",
    ageFromMonths: 0,
    ageToMonths: 24,
    keywords: ['nursing', 'latch', 'cross-cradle', 'football hold', 'rugby hold', 'side-lying', 'laid-back', 'biological nurturing', 'chestfeeding'],
    sections: [
      {
        heading: 'Popular holds',
        bullets: [
          "Cradle: baby lies across your lap, head in the crook of your arm on the feeding side.",
          "Cross-cradle: like cradle, but your opposite hand supports baby's neck – great control for newborns.",
          "Football (rugby) hold: baby tucked under your arm along your side – handy after a caesarean or for twins.",
          "Side-lying: you and baby lie on your sides facing each other – restful for night feeds. Move baby to their own safe sleep space after.",
          "Laid-back (biological nurturing): you recline, baby lies tummy-to-tummy on you and finds the breast with your help.",
        ],
      },
      {
        heading: 'Getting a good latch',
        bullets: [
          "Hold baby close, 'tummy to mummy', with nose opposite the nipple.",
          "Wait for a wide-open mouth, then bring baby to the breast (not breast to baby).",
          "Chin touches the breast first; lips curl outwards.",
          "More of the darker areola shows above the top lip than below.",
          "Cheeks look round and full, and you hear or see swallowing.",
          "It may tug, but shouldn't hurt after the first few seconds.",
        ],
      },
      {
        heading: 'Is baby getting enough?',
        bullets: [
          "Newborns usually feed 8–12 times in 24 hours.",
          "By day 5, expect about 6 or more wet nappies a day and yellow poos.",
          "Baby seems content after most feeds and is back to birth weight by about 2 weeks.",
        ],
      },
    ],
    seeDoctor: [
      "Nipple pain that doesn't ease, cracks or bleeding – ask a midwife, health visitor or lactation consultant.",
      "A hot, red, painful area on the breast with fever or flu-like feelings (possible mastitis).",
      "Fewer wet nappies, dark urine, very sleepy baby or still losing weight after day 5.",
    ],
    sources: [NHS, AAP, WHO],
  },
  {
    id: 'hunger-and-fullness-cues',
    emoji: '👄',
    title: 'Hunger and fullness cues',
    category: 'feeding',
    summary: "Read your baby's signals so you can feed before tears and stop when they're full.",
    ageFromMonths: 0,
    ageToMonths: 24,
    keywords: ['responsive feeding', 'on demand', 'rooting', 'cues', 'how much milk'],
    sections: [
      {
        heading: 'Early hunger signs',
        bullets: [
          "Stirring, opening mouth, turning head and 'rooting' for the breast.",
          "Sucking on hands, lips or fingers; smacking lips.",
          "Stretching and wriggling more.",
          "Crying is a late sign – try to feed before it gets there, then calm baby first if needed.",
        ],
      },
      {
        heading: "Signs they're full",
        bullets: [
          "Slowing down, closing lips or turning away.",
          "Relaxed, open hands and a floppy, content body.",
          "Falling asleep or losing interest.",
          "In older babies: pushing food away, shaking head, playing with food.",
        ],
      },
      {
        heading: 'Why it matters',
        text: "Responding to cues (responsive feeding) helps babies learn to listen to their own hunger and fullness, which supports healthy growth. Never force a baby to finish a bottle or plate.",
      },
    ],
    sources: [AAP, NHS, WHO],
  },
  {
    id: 'paced-bottle-feeding',
    emoji: '🍼',
    title: 'Paced bottle feeding',
    category: 'feeding',
    summary: "A gentle, baby-led way to bottle feed that helps avoid overfeeding and wind.",
    ageFromMonths: 0,
    ageToMonths: 12,
    keywords: ['bottle', 'responsive bottle feeding', 'overfeeding', 'teat', 'nipple flow'],
    sections: [
      {
        heading: 'How to do it',
        bullets: [
          "Hold baby fairly upright, close to you, supporting their head.",
          "Gently stroke the teat on baby's lips and let them draw it in.",
          "Keep the bottle more horizontal so milk just fills the teat – baby has to suck to get it.",
          "Every so often, tip the bottle down to give a short pause; let baby restart when ready.",
          "Switch the side you hold baby on halfway, like breastfeeding.",
          "A feed often takes about 10–20 minutes.",
        ],
      },
      {
        heading: 'Good habits',
        bullets: [
          "Never prop a bottle or leave baby alone with one – risk of choking and ear infections.",
          "Use the slowest teat that works well for your baby.",
          "Stop when baby shows fullness cues, even if milk is left.",
          "Keep feeds close and calm – limit who feeds a young baby so they feel secure.",
        ],
      },
    ],
    sources: [NHS, 'UNICEF UK Baby Friendly Initiative'],
  },
  {
    id: 'formula-prep-safety',
    emoji: '🧴',
    title: 'Making up formula safely',
    category: 'feeding',
    summary: "Clean, measure and mix formula the safe way, and know what to throw away.",
    ageFromMonths: 0,
    ageToMonths: 12,
    keywords: ['formula', 'sterilise', 'sterilize', 'bottle prep', 'powdered milk', 'infant formula'],
    sections: [
      {
        heading: 'Clean and sterilise',
        bullets: [
          "Wash hands and clean the work surface first.",
          "Wash bottles, teats and lids in hot soapy water, then sterilise (boiling, steam or cold-water method).",
          "Keep sterilising equipment for at least the first 12 months (NHS advice).",
        ],
      },
      {
        heading: 'Mixing powder formula',
        bullets: [
          "Follow the instructions on the tin exactly – use the scoop that comes with it, levelled off.",
          "Never add extra powder or extra water. Too strong or too weak can make baby ill.",
          "Use freshly boiled water cooled under 30 minutes, still at least 70 °C (158 °F), to kill germs in the powder.",
          "Add water first, then powder; shake well.",
          "Cool quickly under a cold tap and test on your inner wrist – it should feel warm, not hot.",
          "Never warm bottles in a microwave – it creates hot spots.",
        ],
      },
      {
        heading: 'Storing and leftovers',
        bullets: [
          "Ideally make each feed fresh.",
          "Throw away any formula left after a feed, and anything not finished within 1 hour of starting.",
          "Ready-to-feed liquid formula doesn't need mixing – follow storage advice on the pack once opened.",
          "Don't use homemade formulas, plant milks or cow's milk as a replacement for infant formula.",
        ],
      },
    ],
    seeDoctor: [
      "Vomiting, diarrhoea, fever or a very unsettled baby after feeds.",
      "You're struggling to afford or find formula – talk to your doctor or health visitor before diluting or switching.",
    ],
    sources: [NHS, WHO, CDC],
  },
  {
    id: 'water-and-drinks',
    emoji: '🥤',
    title: 'Water and drinks by age',
    category: 'feeding',
    summary: "What your baby or toddler should (and shouldn't) drink at each age.",
    ageFromMonths: 0,
    ageToMonths: 60,
    keywords: ['water', 'juice', 'cow milk', 'plant milk', 'cup', 'sippy cup', 'drinks', 'dehydration'],
    sections: [
      {
        heading: 'Under 6 months',
        bullets: [
          "Only breast milk or infant formula – no water, juice or teas.",
          "In hot weather, offer more milk feeds instead of water.",
          "Water for making formula must be boiled first (see formula safety).",
        ],
      },
      {
        heading: '6–12 months',
        bullets: [
          "Breast milk or formula remains the main drink.",
          "Offer small sips of water in an open or free-flow cup with meals.",
          "No juice, squash, fizzy drinks, tea or coffee.",
        ],
      },
      {
        heading: '1–5 years',
        bullets: [
          "Best drinks are water and plain milk.",
          "Whole (full-fat) cow's milk or unsweetened, calcium-fortified alternatives as advised by your doctor.",
          "If you give juice, keep it to a small glass (about 120 ml / 4 oz) a day at mealtimes, or skip it.",
          "Rice drinks aren't suitable as a milk replacement for under-5s (NHS).",
          "Aim to move from bottles to cups by around 12–18 months to protect teeth.",
        ],
      },
    ],
    seeDoctor: [
      "Signs of dehydration: very few wet nappies, dark urine, dry mouth, no tears, sunken soft spot or unusual sleepiness.",
    ],
    sources: [AAP, NHS, WHO],
  },
  {
    id: 'vitamin-d',
    emoji: '☀️',
    title: 'Vitamin D for babies and children',
    category: 'feeding',
    summary: "Why most breastfed babies need a daily vitamin D supplement, and how much.",
    ageFromMonths: 0,
    ageToMonths: 60,
    keywords: ['supplement', 'drops', 'vitamins', 'rickets', 'bones'],
    sections: [
      {
        heading: 'Why it matters',
        text: "Vitamin D helps build strong bones and teeth. Breast milk is wonderful but naturally low in vitamin D, and babies should be kept out of direct sun.",
      },
      {
        heading: 'How much?',
        bullets: [
          "AAP: breastfed and partly breastfed babies need 400 IU of vitamin D drops daily, starting soon after birth.",
          "AAP: formula-fed babies drinking less than about 1 litre (32 oz) of formula a day also need 400 IU daily.",
          "NHS: breastfed babies need 8.5–10 micrograms (µg) daily from birth; babies having more than 500 ml (about 17 oz) of formula a day don't need extra.",
          "NHS: children aged 1–4 years should have 10 µg (400 IU) daily.",
          "Follow your own doctor's or local health advice – it varies slightly by country.",
        ],
      },
      {
        heading: 'Tips',
        bullets: [
          "Give drops at the same time each day, e.g. at a morning feed.",
          "Use a product made for babies and only the dose on the label.",
          "Don't double up on several vitamin products without checking.",
        ],
      },
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'hiccups-spit-up',
    emoji: '😮',
    title: 'Hiccups and spit-up',
    category: 'feeding',
    summary: "Why hiccups and small spit-ups are so common, and when reflux needs a check.",
    ageFromMonths: 0,
    ageToMonths: 12,
    keywords: ['reflux', 'posset', 'vomit', 'GERD', 'GORD', 'hiccup', 'sick'],
    sections: [
      {
        heading: 'Hiccups',
        bullets: [
          "Very common in newborns and usually don't bother them.",
          "Often happen after feeds as the tummy fills.",
          "Try a pause and a burp, or offer a short suck – or simply wait; they pass on their own.",
          "No need for old remedies like startling baby or giving water.",
        ],
      },
      {
        heading: 'Spit-up (reflux)',
        bullets: [
          "Bringing up small amounts of milk is normal – the valve at the top of the tummy is still maturing.",
          "It usually peaks around 4 months and improves by 12 months.",
          "Smaller, more frequent feeds and holding baby upright after feeds can help.",
          "Always lay baby on their back to sleep, even with reflux.",
          "A 'happy spitter' who is growing well doesn't need treatment.",
        ],
      },
    ],
    seeDoctor: [
      "Projectile vomiting, green or yellow vomit, or blood in vomit or poo – seek urgent help.",
      "Poor weight gain, refusing feeds, or signs of dehydration.",
      "Spit-up that starts after 6 months, or crying, arching and pain with feeds.",
      "Breathing problems, coughing or choking with feeds.",
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'toddler-nutrition',
    emoji: '🥦',
    title: 'Toddler and preschool nutrition',
    category: 'feeding',
    summary: "What a balanced day of food and milk looks like for children aged 1 to 5.",
    ageFromMonths: 12,
    ageToMonths: 60,
    keywords: ['cow milk', 'whole milk', 'portion', 'snacks', 'iron', 'healthy eating', 'juice'],
    sections: [
      {
        heading: 'The basics',
        bullets: [
          "Aim for 3 meals and 2–3 small, healthy snacks a day.",
          "Include fruit and veg, starchy foods, protein (meat, fish, eggs, beans) and dairy each day.",
          "Toddler portions are small – about a quarter to half an adult portion.",
          "Keep offering iron-rich foods; too much milk can crowd them out.",
        ],
      },
      {
        heading: 'Milk',
        bullets: [
          "From 12 months, whole (full-fat) cow's milk can be the main milk drink.",
          "About 350–500 ml (12–16 oz) a day is plenty; more than about 700 ml (24 oz) may reduce appetite for iron-rich food.",
          "Serve milk in a cup rather than a bottle.",
          "Lower-fat milks can usually be introduced from age 2 if your child eats well.",
        ],
      },
      {
        heading: 'Limit',
        bullets: [
          "Juice: none is needed; if given, no more than about 120 ml (4 oz) a day for 1–3 year olds.",
          "Sugary drinks, sweets, salty snacks and processed meats.",
          "Whole nuts and other choking hazards until age 5.",
        ],
      },
    ],
    seeDoctor: [
      "Your child is losing weight, very pale and tired, or eats a very narrow range of foods.",
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'picky-eating-toddlers',
    emoji: '🍽️',
    title: 'Picky eating in toddlers',
    category: 'feeding',
    summary: "Fussy eating is a normal phase – calm, low-pressure meals help most.",
    ageFromMonths: 12,
    ageToMonths: 60,
    keywords: ['fussy eater', 'food refusal', 'neophobia', 'won\u2019t eat', 'mealtimes'],
    sections: [
      {
        heading: "Why it happens",
        text: "Growth slows after the first year, so appetite drops. Toddlers also become wary of new foods – it's a normal stage that usually eases with time.",
      },
      {
        heading: 'What helps',
        bullets: [
          "You decide what, when and where food is served; your child decides whether and how much to eat.",
          "Offer one 'safe' food they usually like with each meal.",
          "Keep offering new foods – it can take 10–15 tries before a child accepts one.",
          "Eat together and enjoy the same foods yourself.",
          "Avoid bribes, pressure or rewarding with sweets.",
          "Keep meals to about 20–30 minutes, screens off.",
          "Limit milk and snacks between meals so they come hungry.",
        ],
      },
    ],
    seeDoctor: [
      "Weight loss or falling off their growth curve.",
      "Gagging, choking or vomiting with many foods, or eating fewer than about 20 foods.",
      "Mealtimes cause extreme distress for your child.",
    ],
    sources: [AAP, NHS],
  },

  // ───────────────────────────── SLEEP ─────────────────────────────
  {
    id: 'safe-sleep',
    emoji: '🛏️',
    title: 'Safe sleep',
    category: 'sleep',
    summary: "Simple steps that lower the risk of sudden infant death (SIDS) and sleep accidents.",
    ageFromMonths: 0,
    ageToMonths: 12,
    keywords: ['SIDS', 'SUDI', 'cot death', 'crib', 'bassinet', 'co-sleeping', 'bed sharing', 'ABC'],
    sections: [
      {
        heading: 'Remember the ABCs',
        bullets: [
          "Alone: baby sleeps in their own space – no pillows, toys, bumpers or other people.",
          "Back: always put baby on their back for every sleep, naps included.",
          "Crib: use a cot, crib or bassinet with a firm, flat mattress and a fitted sheet.",
        ],
      },
      {
        heading: 'More safe sleep tips',
        bullets: [
          "Share your room (not your bed) – ideally for at least the first 6 months.",
          "No bumpers, pillows, duvets, loose blankets or soft toys in the cot.",
          "Don't use inclined sleepers, rockers or car seats for routine sleep – move baby to a flat surface.",
          "Never sleep with baby on a sofa or armchair – this is especially dangerous.",
          "Keep baby smoke-free before and after birth.",
          "Avoid overheating: no hats indoors, light layers, room around 16–20 °C (61–68 °F).",
          "Offering a dummy (pacifier) at sleep times may lower risk – once breastfeeding is going well.",
          "Place baby with feet at the foot of the cot ('feet to foot') if using a blanket, tucked no higher than the shoulders.",
          "Once baby rolls both ways on their own, you can let them stay in the position they choose.",
        ],
      },
      {
        heading: 'Higher-risk situations',
        text: "Bed-sharing is much riskier if a parent smokes, has drunk alcohol, taken drugs or sedating medicines, is very tired, or the baby was premature or low birth weight.",
      },
    ],
    seeDoctor: [
      "Call emergency services if your baby stops breathing, turns blue or grey, or is floppy and unresponsive – start CPR if trained.",
    ],
    sources: [AAP, SAFE_SLEEP, NHS, 'The Lullaby Trust'],
  },
  {
    id: 'swaddling',
    emoji: '🌯',
    title: 'Swaddling safely',
    category: 'sleep',
    summary: "How to swaddle snugly but safely, and when it's time to stop.",
    ageFromMonths: 0,
    ageToMonths: 4,
    keywords: ['wrap', 'swaddle', 'sleep sack', 'hip dysplasia', 'startle'],
    sections: [
      {
        heading: 'Why swaddle?',
        text: "A snug wrap can calm newborns and stop the startle reflex from waking them. It's optional – many babies sleep fine without.",
      },
      {
        heading: 'How to swaddle',
        bullets: [
          "Use a thin, breathable cotton or muslin wrap.",
          "Lay it as a diamond, fold the top corner down and place baby's shoulders at the fold.",
          "Wrap one arm and tuck, bring up the bottom, then wrap the other side.",
          "Snug around the chest – you should fit two or three fingers between wrap and chest.",
          "Keep hips loose so legs can bend up and out like a frog – tight legs raise the risk of hip dysplasia.",
          "Always place a swaddled baby on their back, and don't let them get too hot.",
        ],
      },
      {
        heading: 'When to stop',
        bullets: [
          "Stop as soon as baby shows signs of trying to roll – this can be as early as 8 weeks and is usually by 3–4 months.",
          "Switch to a wearable blanket or sleep bag with arms free.",
          "Never use weighted swaddles, weighted sleep sacks or weighted blankets.",
        ],
      },
    ],
    sources: [AAP, SAFE_SLEEP, 'International Hip Dysplasia Institute'],
  },
  {
    id: 'wake-windows-and-sleep',
    emoji: '🌙',
    title: 'How much sleep? (birth to 5 years)',
    category: 'sleep',
    summary: "Typical sleep needs, naps and awake times by age – every child is a little different.",
    ageFromMonths: 0,
    ageToMonths: 60,
    keywords: ['naps', 'wake window', 'bedtime', 'routine', 'sleep schedule', 'night waking'],
    sections: [
      {
        heading: 'Total sleep in 24 hours (approximate)',
        bullets: [
          "0–3 months: about 14–17 hours, in short stretches day and night.",
          "4–12 months: about 12–16 hours, including naps.",
          "1–2 years: about 11–14 hours, including naps.",
          "3–5 years: about 10–13 hours, including any nap.",
        ],
      },
      {
        heading: 'Rough awake times between sleeps',
        text: "These are loose guides, not rules – follow your baby's sleepy cues.",
        bullets: [
          "Newborn to 3 months: about 45–90 minutes.",
          "3–6 months: about 1½–2½ hours (3–4 naps).",
          "6–9 months: about 2–3 hours (2–3 naps).",
          "9–12 months: about 2½–4 hours (2 naps).",
          "12–18 months: about 3–5 hours (moving from 2 naps to 1).",
          "18 months–3 years: about 5–6 hours (1 nap); many drop naps between 3 and 5 years.",
        ],
      },
      {
        heading: 'Sleepy cues and good habits',
        bullets: [
          "Watch for yawning, rubbing eyes, staring, fussing or turning away.",
          "A calm, short bedtime routine – bath, book, song, bed – helps from a few months.",
          "Put baby down drowsy but awake sometimes so they learn to settle.",
          "Keep night feeds dim and quiet; daytime bright and chatty.",
          "Night waking is normal in babies; most aren't 'sleeping through' for months.",
        ],
      },
    ],
    seeDoctor: [
      "Loud snoring most nights, pauses in breathing, or gasping during sleep.",
      "Extreme sleepiness, hard to wake, or not waking for feeds as a newborn.",
    ],
    sources: [AAP, 'American Academy of Sleep Medicine', NHS],
  },
  {
    id: 'sleep-regressions',
    emoji: '🔄',
    title: 'Sleep regressions',
    category: 'sleep',
    summary: "Why sleep can suddenly get worse for a while, and how to ride it out.",
    ageFromMonths: 3,
    ageToMonths: 36,
    keywords: ['4 month regression', '8 month regression', '18 month', 'night waking', 'sleep setback'],
    sections: [
      {
        heading: 'What are they?',
        text: "'Sleep regression' is a popular term (not a medical diagnosis) for a few weeks of worse sleep, often around big developmental leaps. They are normal and pass.",
        bullets: [
          "Around 4 months: sleep cycles mature, so babies wake more between cycles.",
          "Around 8–10 months: crawling, standing and separation anxiety.",
          "Around 12 months: walking and nap changes.",
          "Around 18 months–2 years: independence, teething, big feelings and dropping naps.",
        ],
      },
      {
        heading: 'Getting through it',
        bullets: [
          "Keep your usual bedtime routine and safe sleep habits.",
          "Offer extra daytime practice of new skills, like rolling or standing.",
          "Comfort calmly; try not to start habits you don't want long term.",
          "Make sure naps and bedtime aren't too late – overtired babies wake more.",
          "Share night duties and rest when you can.",
        ],
      },
    ],
    seeDoctor: [
      "Poor sleep with fever, ear pulling, breathing problems, or poor feeding.",
      "Sleep problems lasting more than a few weeks and affecting your child's daytime mood.",
    ],
    sources: [AAP, NHS],
  },

  // ───────────────────────────── CARE ─────────────────────────────
  {
    id: 'holding-baby',
    emoji: '👐',
    title: 'Holding your baby',
    category: 'care',
    summary: "Safe, cosy ways to hold your baby – from tiny newborn to curious toddler.",
    ageFromMonths: 0,
    ageToMonths: 18,
    keywords: ['carry', 'hold', 'cradle', 'colic hold', 'tiger in the tree', 'football hold', 'hip hold', 'head support'],
    sections: [
      {
        heading: 'First rule: support the head',
        text: "Newborns can't control their heads yet. Always support the head and neck until baby holds their head steady (usually around 3–4 months).",
        bullets: [
          "To pick up: slide one hand under the head and neck, the other under the bottom, then lift.",
          "Never shake a baby – in play or in frustration.",
        ],
      },
      {
        heading: 'Holds to try',
        bullets: [
          "Cradle hold: baby's head in the crook of your elbow, your forearm along their back, other hand under the bottom.",
          "Shoulder hold: baby upright against your chest, head on your shoulder, one hand under the bottom and one behind the head.",
          "Belly (colic) hold – 'tiger in the tree': baby tummy-down along your forearm, head near your elbow. Gentle pressure can ease wind.",
          "Face-to-face hold: baby's head in your hands, bottom resting on your forearms against your tummy – lovely for chatting and eye contact.",
          "Football hold: baby along your forearm at your side, head in your palm – useful for feeding or hair washing.",
          "Hip hold (once baby has good head and trunk control, around 4–6 months+): baby sits on your hip facing sideways, your arm around their waist.",
        ],
      },
      {
        heading: 'Carriers and slings',
        bullets: [
          "Follow TICKS: Tight, In view at all times, Close enough to kiss, Keep chin off the chest, Supported back.",
          "Choose carriers that hold legs in a wide 'M' position for healthy hips.",
        ],
      },
    ],
    sources: [AAP, NHS, 'UK Sling Consortium (TICKS)'],
  },
  {
    id: 'crying-and-colic',
    emoji: '😭',
    title: 'Crying, colic and soothing',
    category: 'care',
    summary: "Why babies cry, the PURPLE crying period, and soothing ideas that really help.",
    ageFromMonths: 0,
    ageToMonths: 6,
    keywords: ['colic', 'PURPLE crying', 'fussy', 'inconsolable', 'soothing', '5 S', 'shushing', 'white noise', 'evening crying'],
    sections: [
      {
        heading: 'Why babies cry',
        text: "Crying is how babies talk. They may be hungry, tired, wet, too hot or cold, windy, bored, overstimulated – or just need you close.",
      },
      {
        heading: 'The PURPLE crying period',
        text: "Many healthy babies go through a stage of more crying that starts around 2 weeks, peaks around 6–8 weeks and eases by 3–5 months.",
        bullets: [
          "Peak of crying – it gets more before it gets less.",
          "Unexpected – comes and goes for no clear reason.",
          "Resists soothing – nothing may work every time.",
          "Pain-like face – even when not in pain.",
          "Long-lasting – can be hours a day.",
          "Evening – often worse late afternoon and evening.",
          "Colic often means crying more than 3 hours a day, 3+ days a week, in an otherwise healthy, well-fed baby.",
        ],
      },
      {
        heading: 'Soothing ideas (the 5 S\u2019s and more)',
        bullets: [
          "Swaddle snugly with hips loose (newborns only, until rolling signs).",
          "Side or stomach hold in your arms – but always back to sleep.",
          "Shush – loud, steady 'shhh' or white noise.",
          "Swing – gentle, small rocking or swaying (never shaking).",
          "Suck – breast, dummy (pacifier) or a clean finger.",
          "Also try skin-to-skin, a warm bath, a pram walk, a quiet dim room or some fresh air outside.",
        ],
      },
      {
        heading: "It's OK to take a break",
        bullets: [
          "If you feel angry or overwhelmed, put baby safely on their back in the cot and walk away for a few minutes.",
          "Breathe, have a drink of water, call a friend – then go back when you're calmer.",
          "Never, ever shake a baby (see Preventing shaken baby injury).",
        ],
      },
    ],
    seeDoctor: [
      "Crying with fever (38 °C / 100.4 °F or more under 3 months), vomiting, poor feeding or a rash.",
      "A weak, high-pitched or unusual cry, or baby is floppy or very drowsy – seek urgent help.",
      "Crying that sounds like pain, or you're worried something is wrong – trust your instincts.",
      "You feel you might harm your baby – put baby down safely and call for help now.",
    ],
    sources: [AAP, NHS, 'National Center on Shaken Baby Syndrome (Period of PURPLE Crying)', 'Dr Harvey Karp – the 5 S\u2019s'],
  },
  {
    id: 'umbilical-cord-care',
    emoji: '🎀',
    title: 'Umbilical cord care',
    category: 'care',
    summary: "Keep the cord stump clean and dry until it falls off on its own.",
    ageFromMonths: 0,
    ageToMonths: 1,
    keywords: ['belly button', 'navel', 'cord stump', 'umbilical granuloma'],
    sections: [
      {
        heading: 'Day-to-day care',
        bullets: [
          "The stump usually dries, darkens and falls off within 1–3 weeks.",
          "Keep it clean and dry – let it air when you can.",
          "Fold the nappy down below the stump.",
          "If it gets dirty, clean gently with plain water and pat dry.",
          "No need for alcohol or creams unless your doctor advises.",
          "Many doctors suggest sponge baths until it falls off.",
          "Don't pull it off, even if it's hanging by a thread.",
        ],
      },
      {
        heading: "What's normal",
        bullets: [
          "A few drops of blood or a little sticky ooze as it separates.",
          "A small, moist pink bump can remain afterwards – mention it at your next check.",
        ],
      },
    ],
    seeDoctor: [
      "Redness or swelling spreading onto the tummy skin around the stump.",
      "Pus, a bad smell, or bleeding that doesn't stop with gentle pressure.",
      "Fever – in babies under 3 months, 38 °C (100.4 °F) or more needs urgent advice.",
      "The stump hasn't come off by about 3 weeks.",
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'bathing',
    emoji: '🛁',
    title: 'Bathing your baby',
    category: 'care',
    summary: "How often to bath, the right water temperature and keeping bath time safe.",
    ageFromMonths: 0,
    ageToMonths: 36,
    keywords: ['bath', 'top and tail', 'sponge bath', 'washing', 'bath temperature'],
    sections: [
      {
        heading: 'How often',
        bullets: [
          "Babies don't need a daily bath – 2 or 3 times a week is plenty in the early months.",
          "In between, 'top and tail': wipe face, neck, hands and bottom with warm water and cotton wool.",
          "Use plain water for newborns; add a mild, unperfumed baby wash later if needed.",
        ],
      },
      {
        heading: 'Getting ready',
        bullets: [
          "Have everything within reach before you start: towel, clean nappy, clothes.",
          "Warm room, bath water about 37–38 °C (around 99–100 °F) – warm, not hot.",
          "Put cold water in first, then hot, and mix well; check with your elbow or a bath thermometer.",
          "Only 5–10 cm (2–4 inches) of water for young babies.",
          "Set your water heater to around 49–50 °C (120 °F) or lower to prevent scalds where possible.",
        ],
      },
      {
        heading: 'Stay safe',
        bullets: [
          "Never leave a baby or young child alone in the bath, even for a second – drowning is fast and silent.",
          "Don't leave an older sibling in charge.",
          "Bath seats are not safety devices – keep a hand on baby.",
          "Support head and shoulders with one arm; wash with the other.",
          "Pat dry, paying attention to skin folds.",
        ],
      },
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'nail-trimming',
    emoji: '✂️',
    title: 'Trimming baby nails',
    category: 'care',
    summary: "Tiny nails grow fast – here's how to keep them short without nicks.",
    ageFromMonths: 0,
    ageToMonths: 24,
    keywords: ['nails', 'clippers', 'scratching', 'mittens', 'file'],
    sections: [
      {
        heading: 'Tips',
        bullets: [
          "In the first weeks, a soft emery board or nail file is often easiest.",
          "Later use baby nail clippers or round-ended baby scissors.",
          "Try when baby is asleep, drowsy or calm after a feed or bath.",
          "Press the fingertip pad away from the nail, then trim following the curve.",
          "Cut toenails straight across.",
          "Don't bite nails off – it can cause infection.",
          "Scratch mitts can help if baby scratches their face.",
        ],
      },
      {
        heading: 'Little nick?',
        text: "It happens to everyone. Press gently with clean gauze until it stops; no plaster needed on tiny fingers (choking risk).",
      },
    ],
    seeDoctor: [
      "Redness, swelling or pus around a nail (possible infection).",
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'diaper-rash',
    emoji: '🧷',
    title: 'Nappy (diaper) rash',
    category: 'care',
    summary: "Prevent and soothe sore, red bottoms with simple nappy-care habits.",
    ageFromMonths: 0,
    ageToMonths: 36,
    keywords: ['nappy rash', 'diaper rash', 'barrier cream', 'zinc', 'thrush', 'yeast', 'sore bottom'],
    sections: [
      {
        heading: 'Prevent and treat',
        bullets: [
          "Change wet or dirty nappies promptly.",
          "Clean gently with water or fragrance-free, alcohol-free wipes; pat dry.",
          "Give some nappy-free time each day to let skin breathe.",
          "Apply a thin barrier cream (zinc oxide or petroleum jelly) at each change.",
          "Avoid talc and tight nappies.",
          "Most mild rashes improve in 2–3 days.",
        ],
      },
      {
        heading: 'Yeast (thrush) rash',
        text: "A bright red rash in skin folds with small red spots around the edges may be thrush. It often needs an antifungal cream – ask your doctor or pharmacist.",
      },
    ],
    seeDoctor: [
      "Blisters, pus-filled spots, open sores or bleeding.",
      "Rash with fever, or baby seems unwell.",
      "Rash not improving after 2–3 days of care, or spreading beyond the nappy area.",
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'cradle-cap',
    emoji: '👶',
    title: 'Cradle cap',
    category: 'care',
    summary: "Those yellowish, greasy scales on baby's scalp are common and harmless.",
    ageFromMonths: 0,
    ageToMonths: 12,
    keywords: ['seborrhoeic dermatitis', 'seborrheic dermatitis', 'scalp', 'flaky scalp', 'crusts'],
    sections: [
      {
        heading: 'What it is',
        text: "Cradle cap is a common, harmless build-up of greasy, yellow or brown scales, usually in the first few months. It isn't caused by poor hygiene and isn't contagious. It usually clears on its own within weeks to months.",
      },
      {
        heading: 'Gentle care',
        bullets: [
          "Wash hair regularly with a mild baby shampoo.",
          "Soften scales with a little baby oil or plain emollient, then wash off.",
          "Gently loosen flakes with a soft baby brush.",
          "Don't pick or scratch – it can cause infection.",
          "Avoid peanut-based or olive oils and adult dandruff shampoos unless advised.",
        ],
      },
    ],
    seeDoctor: [
      "The skin becomes red, swollen, itchy, bleeds or weeps.",
      "It spreads to the face or body, or doesn't improve with gentle care.",
    ],
    sources: [NHS, AAP],
  },
  {
    id: 'teeth-and-dental-care',
    emoji: '🦷',
    title: 'Teeth and dental care',
    category: 'care',
    summary: "Brush from the first tooth and see a dentist by your child's first birthday.",
    ageFromMonths: 0,
    ageToMonths: 60,
    keywords: ['toothbrush', 'fluoride', 'toothpaste', 'dentist', 'cavities', 'tooth decay'],
    sections: [
      {
        heading: 'Before and after teeth arrive',
        bullets: [
          "Wipe gums with a clean, damp cloth after feeds.",
          "Start brushing twice a day as soon as the first tooth appears.",
          "Use a soft, small baby toothbrush.",
          "Book the first dentist visit by the first birthday (or when the first tooth comes).",
        ],
      },
      {
        heading: 'How much fluoride toothpaste?',
        bullets: [
          "Under 3 years: a tiny smear, about the size of a grain of rice.",
          "3–6 years: a pea-sized amount.",
          "Teach your child to spit, not rinse, so fluoride keeps working.",
          "Help with brushing until about age 7 – brush last thing at night and one other time.",
        ],
      },
      {
        heading: 'Protect against decay',
        bullets: [
          "Don't put baby to bed with a bottle of milk or juice.",
          "Move from bottle to cup around 12–18 months.",
          "Keep sweet foods and drinks to mealtimes; water and milk are best between meals.",
          "Don't dip dummies in sugar or honey.",
        ],
      },
    ],
    seeDoctor: [
      "White, brown or black spots on teeth, swelling of the gums or face, or tooth pain.",
    ],
    sources: [AAP, NHS, 'American Academy of Pediatric Dentistry'],
  },

  // ───────────────────────────── HEALTH ─────────────────────────────
  {
    id: 'fever',
    emoji: '🌡️',
    title: 'Fever in babies and children',
    category: 'health',
    summary: "How to check a temperature and when a fever needs a doctor – fast.",
    ageFromMonths: 0,
    ageToMonths: 60,
    keywords: ['temperature', 'high temperature', 'thermometer', 'paracetamol', 'acetaminophen', 'ibuprofen', 'febrile seizure', 'sick'],
    sections: [
      {
        heading: 'What counts as a fever',
        bullets: [
          "A temperature of 38 °C (100.4 °F) or higher is a fever.",
          "Under 3 months: any fever of 38 °C (100.4 °F) or more – call your doctor urgently, even if baby seems well.",
          "3–6 months: 39 °C (102.2 °F) or higher needs a call to your doctor the same day.",
          "Fever itself is the body fighting infection – how your child looks and acts matters most.",
        ],
      },
      {
        heading: 'Taking a temperature',
        bullets: [
          "Use a digital thermometer – not glass mercury ones.",
          "Under 5 years, an underarm (armpit) reading with a digital thermometer is common (NHS); a rectal reading is most accurate for babies (AAP).",
          "Ear thermometers are fine from about 6 months; forehead (temporal) ones are handy for screening.",
          "Feeling the forehead isn't reliable enough on its own.",
        ],
      },
      {
        heading: 'Caring for a feverish child',
        bullets: [
          "Offer plenty of breast milk, formula or fluids.",
          "Dress in light clothes; don't bundle up or use cold baths.",
          "Medicine is for comfort, not to hit a number. Only give paracetamol (acetaminophen) or ibuprofen as your doctor or the label advises, dosed by weight.",
          "Ibuprofen isn't usually given to babies under 3 months (some guidance says under 6 months) – check first.",
          "Never give aspirin to children – it's linked to Reye's syndrome.",
          "Don't give both medicines together unless a doctor tells you to.",
        ],
      },
    ],
    seeDoctor: [
      "Call emergency services if your child has a seizure (fit), is hard to wake, floppy, or has blue or grey lips.",
      "Call emergency services for struggling to breathe, grunting, or ribs sucking in.",
      "A rash that doesn't fade when you press a glass on it – seek emergency help.",
      "Any fever in a baby under 3 months, or 39 °C (102.2 °F) or more at 3–6 months.",
      "Signs of dehydration, a stiff neck, bulging soft spot, or a fever lasting more than 2–3 days.",
      "Your child seems very unwell or you're worried – trust your gut.",
    ],
    sources: [AAP, NHS, 'NICE – fever in under 5s'],
  },
  {
    id: 'jaundice',
    emoji: '💛',
    title: 'Newborn jaundice',
    category: 'health',
    summary: "Yellow skin and eyes are common in the first week – know when to get it checked.",
    ageFromMonths: 0,
    ageToMonths: 1,
    keywords: ['yellow skin', 'bilirubin', 'phototherapy', 'yellow eyes'],
    sections: [
      {
        heading: 'What it is',
        text: "Many newborns turn a bit yellow, usually starting 2–4 days after birth. It's caused by bilirubin, which a new liver takes time to clear. It usually fades within about 2 weeks.",
      },
      {
        heading: 'How to check',
        bullets: [
          "Look in natural daylight at the whites of the eyes, gums and palms or soles.",
          "Gently press the skin on the nose or chest – yellow shows as the pressure lifts.",
          "Jaundice spreads from the face downwards; yellow on the tummy or legs is more significant.",
          "Frequent feeds help baby pass bilirubin in their poo.",
        ],
      },
    ],
    seeDoctor: [
      "Yellowing within the first 24 hours of life – seek help urgently.",
      "Very yellow skin, or yellow spreading to the tummy, arms or legs.",
      "Very sleepy, hard to wake, feeding poorly, or a high-pitched cry – urgent.",
      "Pale, chalky poo or dark yellow urine.",
      "Jaundice lasting beyond 2 weeks (3 weeks if born early).",
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'constipation',
    emoji: '💩',
    title: 'Poo and constipation',
    category: 'health',
    summary: "What normal baby poo looks like, and gentle ways to help with constipation.",
    ageFromMonths: 0,
    ageToMonths: 60,
    keywords: ['poop', 'stool', 'bowel movement', 'hard poo', 'straining', 'diarrhoea', 'diarrhea'],
    sections: [
      {
        heading: "What's normal",
        bullets: [
          "Breastfed babies' poo is often mustard-yellow and seedy; formula poo is firmer and tan.",
          "Some breastfed babies poo after every feed; others go several days – fine if it's soft.",
          "Grunting, going red and straining is common and not constipation if the poo is soft.",
          "Constipation means hard, dry, pebble-like poo that is difficult or painful to pass.",
        ],
      },
      {
        heading: 'What may help',
        bullets: [
          "Gentle tummy massage in clockwise circles and 'bicycle legs'.",
          "A warm bath to relax.",
          "Formula-fed: check formula is made up exactly as the tin says; ask before giving water to under-6-month-olds.",
          "On solids: offer water with meals and fibre such as pears, prunes, plums, peas and wholegrains.",
          "Toddlers: plenty of fluids, fruit and veg, active play and relaxed potty time.",
          "Don't use laxatives, suppositories or home remedies unless your doctor advises.",
        ],
      },
    ],
    seeDoctor: [
      "A newborn who hasn't passed their first poo (meconium) within 48 hours.",
      "Constipation with a swollen tummy, vomiting (especially green), or baby seems unwell – urgent.",
      "Blood in poo, or white/pale grey poo.",
      "Constipation lasting more than a week or keeps coming back.",
      "Diarrhoea with signs of dehydration.",
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'teething',
    emoji: '🦷',
    title: 'Teething',
    category: 'health',
    summary: "When teeth usually appear, what's normal, and safe ways to ease sore gums.",
    ageFromMonths: 3,
    ageToMonths: 36,
    keywords: ['teeth', 'gums', 'drooling', 'teething ring', 'amber necklace', 'benzocaine', 'molars'],
    sections: [
      {
        heading: 'When and what',
        bullets: [
          "First teeth often arrive around 6 months, but anywhere from about 4 to 15 months is normal.",
          "Usually bottom front teeth first; all 20 baby teeth by about 2½–3 years.",
          "Common signs: drooling, chewing, red cheeks, sore gums and some fussiness.",
          "Teething doesn't cause high fever or diarrhoea – look for another cause.",
        ],
      },
      {
        heading: 'Safe soothing',
        bullets: [
          "Rub gums gently with a clean finger.",
          "Offer a firm rubber teething ring, chilled in the fridge (not frozen).",
          "For babies on solids, cool soft foods may help – always supervised.",
          "Wipe drool often to prevent rash.",
          "Pain relief only if your doctor or pharmacist advises.",
        ],
      },
      {
        heading: 'Avoid',
        bullets: [
          "Amber or teething necklaces and bracelets – choking and strangulation risk.",
          "Numbing gels with benzocaine or lidocaine – not safe for young children.",
          "Homeopathic teething tablets.",
          "Frozen or hard teethers that can hurt gums or break.",
        ],
      },
    ],
    seeDoctor: [
      "Fever of 38 °C (100.4 °F) or more in a young baby, or your baby seems unwell – don't blame teething.",
      "No teeth by around 18 months.",
    ],
    sources: [AAP, NHS, 'US FDA'],
  },

  // ───────────────────────────── DEVELOPMENT ─────────────────────────────
  {
    id: 'startle-reflex',
    emoji: '🙌',
    title: 'The startle (Moro) reflex',
    category: 'development',
    summary: "That sudden arm-flinging jump is a normal newborn reflex that fades by about 6 months.",
    ageFromMonths: 0,
    ageToMonths: 6,
    keywords: ['moro', 'jumpy', 'startle', 'flinch', 'jerky', 'falling feeling', 'reflex'],
    sections: [
      {
        heading: 'What it looks like',
        bullets: [
          "Baby suddenly throws arms and legs out, spreads fingers, then brings arms back in.",
          "Often followed by a cry or a surprised look.",
          "Triggered by a loud noise, bright light, or a feeling of falling – like being laid down.",
          "It can happen during sleep and wake baby up.",
        ],
      },
      {
        heading: "Why it happens and when it fades",
        text: "It's an automatic, protective reflex and a sign of a healthy nervous system. It's strongest in the first couple of months, starts fading around 3–4 months and is usually gone by about 6 months.",
      },
      {
        heading: 'Helping a jumpy baby',
        bullets: [
          "Swaddle young babies (hips loose) – stop once there are signs of rolling.",
          "Lay baby down slowly, keeping them close to your body until their back touches the mattress.",
          "Keep a hand gently on baby's tummy for a moment after laying them down.",
          "Soft white noise can soften sudden sounds.",
        ],
      },
    ],
    seeDoctor: [
      "The reflex seems absent in a newborn.",
      "It only happens on one side (could point to a nerve injury or broken collarbone).",
      "It is still strong after about 6 months.",
      "Unusual stiffness, floppiness or jerky repeated movements – could be seizures; seek urgent help.",
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'newborn-reflexes',
    emoji: '✋',
    title: 'Newborn reflexes',
    category: 'development',
    summary: "Your baby's built-in automatic movements, and when each one usually fades.",
    ageFromMonths: 0,
    ageToMonths: 12,
    keywords: ['rooting', 'sucking', 'grasp', 'palmar', 'plantar', 'stepping', 'tonic neck', 'fencing', 'babinski', 'reflexes'],
    sections: [
      {
        heading: 'Reflexes you may notice',
        bullets: [
          "Rooting: stroke a cheek and baby turns, mouth open, to feed. Fades around 4 months.",
          "Sucking: touch the roof of the mouth and baby sucks. Becomes voluntary by about 2–4 months.",
          "Palmar grasp: baby grips your finger tightly. Fades around 5–6 months.",
          "Plantar grasp: toes curl when the sole is pressed. Fades around 9–12 months.",
          "Stepping: held upright with feet on a surface, baby 'walks'. Fades around 2 months.",
          "Tonic neck ('fencing'): head turned one way, that arm straightens and the other bends. Fades around 5–7 months.",
          "Startle (Moro): sudden arm flinging. Fades by about 6 months.",
          "Babinski: stroke the sole and toes fan out. Fades around 12–24 months.",
        ],
      },
      {
        heading: 'Why they matter',
        text: "Reflexes show the nervous system is working. As your baby's brain matures, they're replaced by deliberate movements. Your doctor checks them at early visits.",
      },
    ],
    seeDoctor: [
      "A reflex seems missing, much weaker on one side, or persists long after the usual age.",
      "Your baby seems unusually stiff or floppy.",
    ],
    sources: [AAP, 'Stanford Medicine Children\u2019s Health', NHS],
  },
  {
    id: 'tummy-time',
    emoji: '🐢',
    title: 'Tummy time',
    category: 'development',
    summary: "Supervised play on the tummy builds strong neck, shoulder and core muscles.",
    ageFromMonths: 0,
    ageToMonths: 7,
    keywords: ['prone', 'flat head', 'plagiocephaly', 'neck strength', 'floor play'],
    sections: [
      {
        heading: 'Why it matters',
        bullets: [
          "Builds strength for rolling, sitting and crawling.",
          "Helps prevent flat spots on the back of the head.",
          "Only while baby is awake and someone is watching – sleep is always on the back.",
        ],
      },
      {
        heading: 'How much',
        bullets: [
          "Start in the first days home: a few minutes, 2–3 times a day.",
          "Build up to about 15–30 minutes total a day by around 7 weeks (AAP).",
          "WHO suggests at least 30 minutes spread through the day for babies not yet crawling.",
          "Little and often is better than long sessions.",
        ],
      },
      {
        heading: 'Making it fun',
        bullets: [
          "Lay baby on your chest while you recline – it counts!",
          "Get down at eye level: sing, make faces, chat.",
          "Use a rolled towel under the chest for a little lift.",
          "Try a mirror or high-contrast toys in front of them.",
          "Pick a time when baby isn't too full or too tired.",
        ],
      },
    ],
    seeDoctor: [
      "Baby always turns their head one way or a flat spot is forming.",
      "Can't lift their head at all by around 3 months.",
    ],
    sources: [AAP, WHO, NHS],
  },
  {
    id: 'talking-and-reading',
    emoji: '📚',
    title: 'Talking, singing and reading',
    category: 'development',
    summary: "Everyday chatter and books are the best ways to grow language skills.",
    ageFromMonths: 0,
    ageToMonths: 60,
    keywords: ['language', 'speech', 'books', 'reading', 'words', 'bilingual', 'serve and return'],
    sections: [
      {
        heading: 'Babies (0–12 months)',
        bullets: [
          "Talk through your day: \"Now we're putting on your socks!\"",
          "Copy baby's coos and babble and wait for a reply – 'serve and return'.",
          "Sing songs and nursery rhymes, with actions.",
          "Share sturdy board books with big, bright pictures every day.",
        ],
      },
      {
        heading: 'Toddlers (1–3 years)',
        bullets: [
          "Name things and add a word: \"Dog\" → \"Big dog!\"",
          "Ask simple questions and give time to answer.",
          "Let them choose books, even the same one again and again.",
          "Turn off background TV – it reduces talking time.",
        ],
      },
      {
        heading: 'Preschoolers (3–5 years)',
        bullets: [
          "Ask open questions: \"What do you think happens next?\"",
          "Play rhyming and 'I spy' games.",
          "Point out letters in names, signs and books.",
          "Speaking more than one language at home is a great gift and doesn't cause delay.",
        ],
      },
    ],
    seeDoctor: [
      "No babbling by 9 months, no words by 15 months, or no two-word phrases by 2 years.",
      "Loss of words or skills at any age.",
      "Concerns about hearing – a hearing test can be done at any age.",
    ],
    sources: [AAP, 'CDC – Learn the Signs. Act Early. (2022)', NHS],
  },
  {
    id: 'play-by-age',
    emoji: '🧩',
    title: 'Play ideas by age',
    category: 'development',
    summary: "Simple, low-cost play that supports learning from birth to 5 years.",
    ageFromMonths: 0,
    ageToMonths: 60,
    keywords: ['toys', 'activities', 'games', 'learning', 'sensory play', 'outdoor play'],
    sections: [
      {
        heading: '0–6 months',
        bullets: [
          "Faces are the best toy – smile, talk, make funny faces.",
          "High-contrast pictures, rattles and soft toys to grasp.",
          "Tummy time and floor play with you close by.",
        ],
      },
      {
        heading: '6–12 months',
        bullets: [
          "Peek-a-boo, hiding toys under a cloth, stacking cups.",
          "Banging pots and wooden spoons, safe household objects.",
          "Space to roll, sit, crawl and pull up.",
        ],
      },
      {
        heading: '1–3 years',
        bullets: [
          "Push and pull toys, balls, blocks and shape sorters.",
          "Crayons, play dough, water and sand play (always supervised).",
          "Pretend play: toy phones, dolls, kitchen sets.",
          "Daily outdoor play – running, climbing, exploring.",
        ],
      },
      {
        heading: '3–5 years',
        bullets: [
          "Dress-up, puppets and make-believe stories.",
          "Simple puzzles, board games and turn-taking.",
          "Drawing, cutting with child scissors, crafts.",
          "Riding a trike or balance bike (with a helmet), ball games, dancing.",
          "WHO suggests at least 3 hours of active play spread through the day for 1–4 year olds.",
        ],
      },
    ],
    sources: [AAP, WHO, 'CDC – Learn the Signs. Act Early. (2022)'],
  },
  {
    id: 'separation-anxiety',
    emoji: '🫂',
    title: 'Separation anxiety',
    category: 'development',
    summary: "Clinginess when you leave is a healthy sign of attachment – and it passes.",
    ageFromMonths: 6,
    ageToMonths: 48,
    keywords: ['clingy', 'stranger anxiety', 'childcare', 'nursery', 'drop-off', 'goodbye'],
    sections: [
      {
        heading: "What's going on",
        text: "Around 8–10 months babies realise you still exist when out of sight – and want you back! It often peaks between 10 and 18 months and usually eases by about 3 years.",
      },
      {
        heading: 'Making goodbyes easier',
        bullets: [
          "Practise short separations with familiar people first.",
          "Create a quick, loving goodbye ritual – a hug, a wave, \"See you after nap!\"",
          "Always say goodbye; sneaking out can increase worry.",
          "Stay calm and confident; little ones pick up on your feelings.",
          "Leave a comfort object, like a favourite cuddly toy.",
          "Keep drop-offs short and return when you promised.",
        ],
      },
    ],
    seeDoctor: [
      "Intense distress that lasts beyond preschool age or stops your child from joining in daily life.",
      "Sudden new fears along with sleep problems, tummy aches or loss of skills.",
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'tantrums',
    emoji: '🌋',
    title: 'Tantrums',
    category: 'development',
    summary: "Big feelings in a little body – how to stay calm and help your toddler through.",
    ageFromMonths: 12,
    ageToMonths: 60,
    keywords: ['meltdown', 'behaviour', 'behavior', 'discipline', 'terrible twos', 'time out', 'hitting', 'biting'],
    sections: [
      {
        heading: 'Why they happen',
        text: "Tantrums are very common between about 18 months and 4 years. Toddlers have big feelings but not yet the words or self-control to manage them. Hunger and tiredness make them more likely.",
      },
      {
        heading: 'During a tantrum',
        bullets: [
          "Stay calm and close; keep your child safe.",
          "Name the feeling: \"You're really cross that we have to leave.\"",
          "Don't give in to the demand that started it.",
          "Ignore safe outbursts like shouting; step in for hitting or throwing.",
          "Once calm, hug and move on – no long lectures.",
        ],
      },
      {
        heading: 'Preventing meltdowns',
        bullets: [
          "Keep routines for meals, naps and bedtime.",
          "Give warnings before changes: \"Two more slides, then home.\"",
          "Offer small choices to give a sense of control.",
          "Praise good behaviour specifically: \"Great sharing!\"",
          "Never hit or shake a child – it harms and doesn't teach.",
        ],
      },
    ],
    seeDoctor: [
      "Tantrums that are very frequent, very long, or get worse after age 4.",
      "Your child hurts themselves or others often, or holds their breath until they faint.",
      "You're struggling to cope – support is available.",
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'potty-training',
    emoji: '🚽',
    title: 'Potty training',
    category: 'development',
    summary: "Spot the readiness signs and keep potty learning positive and pressure-free.",
    ageFromMonths: 18,
    ageToMonths: 48,
    keywords: ['toilet training', 'potty', 'toilet learning', 'accidents', 'pull-ups', 'bedwetting'],
    sections: [
      {
        heading: 'When to start',
        text: "Most children are ready somewhere between 18 months and 3 years. Readiness matters more than age.",
        bullets: [
          "Stays dry for 1–2 hours or wakes dry from naps.",
          "Knows when they're weeing or pooing and may tell you.",
          "Can walk to the potty, sit, and pull pants up and down with help.",
          "Shows interest, copies you, or dislikes a dirty nappy.",
          "Can follow simple instructions.",
        ],
      },
      {
        heading: 'Tips for success',
        bullets: [
          "Choose a calm time – not during a move, new sibling or illness.",
          "Let them sit on the potty at routine times, like after meals and waking.",
          "Use easy-off clothes and praise every try.",
          "Accidents are normal – clean up calmly, no punishment.",
          "Teach wiping front to back and handwashing.",
          "Night dryness often comes much later – bedwetting is common up to age 5 and beyond.",
        ],
      },
    ],
    seeDoctor: [
      "Pain when weeing, blood in urine or poo, or constipation making potty time hard.",
      "A child previously dry who starts having lots of accidents.",
      "Not showing any readiness signs by about 3½–4 years.",
    ],
    sources: [AAP, NHS],
  },
  {
    id: 'screen-time',
    emoji: '📱',
    title: 'Screen time',
    category: 'development',
    summary: "How much screen time is OK at each age, and how to make it count.",
    ageFromMonths: 0,
    ageToMonths: 60,
    keywords: ['TV', 'tablet', 'phone', 'iPad', 'media', 'video chat', 'YouTube', 'digital'],
    sections: [
      {
        heading: 'Guidance by age',
        bullets: [
          "Under 18–24 months: avoid screens, except video chatting with family.",
          "WHO: no screen time for under-1s, and none recommended for 1-year-olds.",
          "18–24 months: if you introduce media, choose high-quality shows and watch together.",
          "2–5 years: no more than 1 hour a day of high-quality programmes – less is better.",
        ],
      },
      {
        heading: 'Healthy habits',
        bullets: [
          "Watch together and talk about what you see.",
          "Keep meals, bedrooms and the hour before bed screen-free.",
          "Turn off background TV during play.",
          "Avoid using screens as the only way to calm your child.",
          "Model good habits by putting your own phone away.",
        ],
      },
    ],
    sources: [AAP, WHO],
  },

  // ───────────────────────────── SAFETY ─────────────────────────────
  {
    id: 'car-seat-safety',
    emoji: '🚗',
    title: 'Car seat safety',
    category: 'safety',
    summary: "Keep your child rear-facing as long as possible and buckled correctly every trip.",
    ageFromMonths: 0,
    ageToMonths: 60,
    keywords: ['car seat', 'rear facing', 'forward facing', 'booster', 'isofix', 'LATCH', 'travel'],
    sections: [
      {
        heading: 'Rear-facing first',
        bullets: [
          "Keep your child rear-facing as long as possible – until they reach the seat's top height or weight limit.",
          "Rear-facing protects the head, neck and spine best in a crash.",
          "Never put a rear-facing seat in front of an active airbag.",
          "Then use a forward-facing harness seat, and later a booster, as per your local laws and the seat's limits.",
        ],
      },
      {
        heading: 'Buckling up right',
        bullets: [
          "Harness straps snug – you shouldn't be able to pinch any slack at the shoulder.",
          "Chest clip (if your seat has one) at armpit level.",
          "Take off puffy coats and snowsuits; put a blanket over the straps instead.",
          "Install the seat tightly – it shouldn't move more than 2.5 cm (1 inch) side to side.",
          "Have your installation checked by a trained car-seat technician if you can.",
        ],
      },
      {
        heading: 'Other tips',
        bullets: [
          "Never leave a child alone in a car, even for a minute – cars heat up fast.",
          "Avoid second-hand seats with an unknown history, or that have been in a crash.",
          "Car seats are for travel – move a sleeping baby to a flat, safe sleep space when you arrive.",
        ],
      },
    ],
    sources: [AAP, NHS, 'NHTSA'],
  },
  {
    id: 'babyproofing',
    emoji: '🏠',
    title: 'Babyproofing your home',
    category: 'safety',
    summary: "A room-by-room checklist to prevent the most common home accidents.",
    ageFromMonths: 4,
    ageToMonths: 60,
    keywords: ['childproofing', 'stair gate', 'button battery', 'magnets', 'poison', 'furniture tip-over', 'blind cords', 'drowning', 'burns'],
    sections: [
      {
        heading: 'Before baby moves',
        text: "Babyproof before your baby starts rolling and crawling – they'll be faster than you expect! Get down to their eye level to spot hazards.",
      },
      {
        heading: 'Falls and tip-overs',
        bullets: [
          "Fit safety gates at the top and bottom of stairs.",
          "Anchor bookcases, drawers and TVs to the wall.",
          "Never leave baby alone on a bed, sofa or changing table.",
          "Fit window locks or guards; keep furniture away from windows.",
        ],
      },
      {
        heading: 'Swallowing and poisoning',
        bullets: [
          "Button batteries and magnets are extremely dangerous if swallowed – keep them locked away; check toys and remotes have secure covers.",
          "Lock away medicines, vitamins, cleaning products and laundry pods, up high.",
          "Keep small objects, coins and balloons out of reach (if it fits through a toilet-roll tube, it's a choking risk).",
          "Save your local poison control number in your phone.",
        ],
      },
      {
        heading: 'Water, burns and cords',
        bullets: [
          "Never leave a child alone in or near water – babies can drown in a few centimetres in seconds.",
          "Empty buckets and paddling pools; fence pools on all sides.",
          "Keep hot drinks out of reach and never hold one while holding baby.",
          "Use the back hobs and turn pan handles inwards.",
          "Tie up or remove looped blind and curtain cords.",
          "Cover sockets where recommended and keep cables tidy.",
        ],
      },
    ],
    seeDoctor: [
      "Call emergency services immediately if you think your child swallowed a button battery or magnet, even with no symptoms.",
      "Suspected poisoning: call your poison control centre or emergency services; don't make your child vomit.",
      "Any fall with loss of consciousness, vomiting, unusual sleepiness or a fall from a height.",
    ],
    sources: [AAP, NHS, 'Child Accident Prevention Trust', 'Royal Society for the Prevention of Accidents (RoSPA)'],
  },
  {
    id: 'choking-first-aid',
    emoji: '🆘',
    title: 'Choking first aid',
    category: 'safety',
    summary: "Know the signs of choking and what to do – then take a baby first-aid class.",
    ageFromMonths: 0,
    ageToMonths: 60,
    keywords: ['choking', 'back blows', 'chest thrusts', 'CPR', 'first aid', 'heimlich', 'airway'],
    sections: [
      {
        heading: 'Is it gagging or choking?',
        bullets: [
          "Gagging: noisy coughing, spluttering, red face – baby is clearing it. Stay close and let them.",
          "Choking: can't cry, cough or breathe; silent, may look panicked or turn blue. Act immediately.",
        ],
      },
      {
        heading: 'Baby under 1 year who is choking',
        text: "This is a brief reminder, not a substitute for training. Shout for help and get someone to call emergency services.",
        bullets: [
          "Back blows: lay baby face-down along your forearm or thigh, head low, jaw supported. Give up to 5 firm blows between the shoulder blades.",
          "Check the mouth; remove anything you can clearly see. Don't do blind finger sweeps.",
          "Chest thrusts: turn baby face-up, head low. With two fingers on the middle of the breastbone, just below the nipple line, give up to 5 sharp pushes.",
          "Repeat back blows and chest thrusts until the object comes out or help arrives.",
          "If baby becomes unresponsive, call emergency services (if not done) and start infant CPR.",
          "Never use abdominal thrusts on a baby under 1.",
        ],
      },
      {
        heading: 'Children over 1',
        text: "Encourage coughing. If they can't cough, give back blows, then abdominal thrusts (as taught in first-aid courses), and call emergency services.",
      },
      {
        heading: 'Be prepared',
        bullets: [
          "Take an infant and child CPR / first-aid course – many are free or low cost.",
          "Keep your emergency number and address handy for carers.",
          "Even if the object comes out, get your child checked by a doctor.",
        ],
      },
    ],
    seeDoctor: [
      "Call emergency services for any choking where your child can't breathe, cough or cry, or turns blue.",
      "After any serious choking episode, see a doctor even if your child seems fine.",
      "Ongoing cough, wheeze or noisy breathing after a choking episode.",
    ],
    sources: ['British Red Cross / St John Ambulance', AAP, NHS],
  },
  {
    id: 'shaken-baby-prevention',
    emoji: '🤍',
    title: 'Preventing shaken baby injury',
    category: 'safety',
    summary: "Shaking can cause lifelong brain injury – here's how to cope when crying gets too much.",
    ageFromMonths: 0,
    ageToMonths: 12,
    keywords: ['shaken baby syndrome', 'abusive head trauma', 'AHT', 'never shake', 'coping with crying', 'frustration'],
    sections: [
      {
        heading: 'Why it matters',
        text: "A baby's neck is weak and their brain is fragile. Shaking – even for a few seconds – can cause bleeding in the brain, blindness, disability or death. Crying is the most common trigger.",
      },
      {
        heading: 'If you feel overwhelmed',
        bullets: [
          "It's normal to feel frustrated – it doesn't make you a bad parent.",
          "Put baby down safely on their back in the cot and walk away.",
          "Close the door, take deep breaths, and check on baby every 5–10 minutes.",
          "Call a partner, friend, family member or helpline to talk.",
          "Come back only when you feel calm.",
        ],
      },
      {
        heading: 'Share the message',
        bullets: [
          "Tell everyone who cares for your baby – partners, grandparents, babysitters – never to shake a baby.",
          "Make sure carers know it's OK to put a crying baby down and walk away.",
          "Never throw a baby in the air or jog them roughly in play.",
        ],
      },
    ],
    seeDoctor: [
      "If a baby has been shaken, call emergency services immediately – even if they seem OK.",
      "Signs include vomiting, extreme sleepiness, floppiness, breathing problems, seizures or not responding.",
    ],
    sources: [AAP, NHS, 'National Center on Shaken Baby Syndrome', 'ICON – Babies cry, you can cope'],
  },

  // ───────────────────────────── PARENTS ─────────────────────────────
  {
    id: 'parent-wellbeing',
    emoji: '💛',
    title: 'Looking after yourself',
    category: 'parents',
    summary: "Baby blues, postnatal depression and practical ways to protect your own wellbeing.",
    keywords: ['postnatal depression', 'postpartum depression', 'PND', 'PPD', 'baby blues', 'anxiety', 'mental health', 'self care', 'dads', 'partners', 'exhaustion'],
    sections: [
      {
        heading: 'Baby blues',
        text: "Up to 8 in 10 new mothers feel weepy, irritable or anxious in the first days after birth. The 'baby blues' usually pass within about 2 weeks.",
      },
      {
        heading: 'Postnatal (postpartum) depression and anxiety',
        bullets: [
          "Feelings that last more than 2 weeks, or start later in the first year, may be postnatal depression – it's common and treatable.",
          "Signs: persistent low mood, losing interest, feeling hopeless or guilty, constant worry, trouble bonding, not sleeping even when baby sleeps.",
          "Partners and dads can get postnatal depression too.",
          "Asking for help is a sign of strength – talk to your doctor, midwife or health visitor.",
        ],
      },
      {
        heading: 'Small things that help',
        bullets: [
          "Take sleep in shifts with a partner so each gets a longer stretch.",
          "Accept offers of help with meals, laundry or holding the baby.",
          "Eat regularly, drink water, and get outside for a short walk daily.",
          "Lower your expectations – a fed baby and a rested you matter most.",
          "Connect with other parents in groups or online communities.",
        ],
      },
    ],
    seeDoctor: [
      "Thoughts of harming yourself or your baby – call emergency services or your local crisis line now.",
      "Confusion, seeing or hearing things, or very unusual beliefs soon after birth (possible postpartum psychosis) – an emergency.",
      "Low mood or anxiety lasting more than 2 weeks – contact your doctor or a local helpline.",
    ],
    sources: [NHS, AAP, 'Postpartum Support International', WHO],
  },
];

export const GUIDE_DISCLAIMER =
  'This guide offers general information only and is not medical advice. Always follow your own doctor or health visitor, and call emergency services straight away in an emergency.';
