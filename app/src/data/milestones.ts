// Developmental milestones from birth to 5 years, paraphrased from the CDC
// "Learn the Signs. Act Early." 2022 revised checklists.

export type MilestoneDomain = 'social' | 'language' | 'cognitive' | 'movement';

export const DOMAIN_LABELS: Record<MilestoneDomain, { label: string; emoji: string }> = {
  social: { label: 'Social & emotional', emoji: '🤗' },
  language: { label: 'Language & communication', emoji: '🗣️' },
  cognitive: { label: 'Thinking & problem-solving', emoji: '🧠' },
  movement: { label: 'Movement & physical', emoji: '🤸' },
};

export interface Milestone {
  key: string;
  domain: MilestoneDomain;
  text: string;
}

export interface MilestoneStage {
  key: string;
  label: string;
  months: number;
  milestones: Milestone[];
  tips: string[];
  actEarly: string[];
}

type Raw = [MilestoneDomain, string];

function build(stageKey: string, items: Raw[]): Milestone[] {
  const counters: Record<MilestoneDomain, number> = { social: 0, language: 0, cognitive: 0, movement: 0 };
  return items.map(([domain, text]) => {
    counters[domain] += 1;
    return { key: `${stageKey}-${domain}-${counters[domain]}`, domain, text };
  });
}

export const MILESTONE_STAGES: MilestoneStage[] = [
  {
    key: 'm2',
    label: '2 months',
    months: 2,
    milestones: build('m2', [
      ['social', "Calms down when spoken to or picked up"],
      ['social', "Looks at your face"],
      ['social', "Seems happy to see you when you come close"],
      ['social', "Smiles when you talk to or smile at them"],
      ['language', "Makes sounds other than crying"],
      ['language', "Reacts to loud sounds"],
      ['cognitive', "Watches you as you move around"],
      ['cognitive', "Looks at a toy for several seconds"],
      ['movement', "Holds head up when on tummy"],
      ['movement', "Moves both arms and both legs"],
      ['movement', "Opens hands briefly"],
    ]),
    tips: [
      "Respond warmly to cries – you cannot spoil a young baby with comfort.",
      "Talk, sing and make eye contact during feeds, changes and cuddles.",
      "Do short, supervised tummy time several times a day while baby is awake.",
      "Copy baby's coos and smiles back to start little 'conversations'.",
    ],
    actEarly: [
      "Doesn't react to loud sounds",
      "Doesn't watch things as they move or look at faces",
      "Doesn't smile at people by around 2 months",
      "Can't lift head at all during tummy time",
    ],
  },
  {
    key: 'm4',
    label: '4 months',
    months: 4,
    milestones: build('m4', [
      ['social', "Smiles on their own to get your attention"],
      ['social', "Chuckles (not yet a full laugh) when you play"],
      ['social', "Looks at you, moves or makes sounds to get or keep your attention"],
      ['language', "Makes cooing sounds like \"oooo\" and \"aahh\""],
      ['language', "Makes sounds back when you talk to them"],
      ['language', "Turns head towards the sound of your voice"],
      ['cognitive', "Opens mouth when hungry and sees breast or bottle"],
      ['cognitive', "Looks at their own hands with interest"],
      ['movement', "Holds head steady without support when held"],
      ['movement', "Holds a toy when you put it in their hand"],
      ['movement', "Swings an arm at toys"],
      ['movement', "Brings hands to mouth"],
      ['movement', "Pushes up onto elbows or forearms on tummy"],
    ]),
    tips: [
      "Chat back when baby coos – take turns like a real conversation.",
      "Hold a bright toy just within reach to encourage swiping and grasping.",
      "Read picture books together and name what you see.",
      "Keep up daily tummy time on a safe floor surface.",
    ],
    actEarly: [
      "Doesn't hold head steady when held upright",
      "Doesn't coo, make sounds or smile at people",
      "Doesn't bring things to mouth or follow moving objects with eyes",
      "Loses skills they once had",
    ],
  },
  {
    key: 'm6',
    label: '6 months',
    months: 6,
    milestones: build('m6', [
      ['social', "Knows familiar people"],
      ['social', "Likes to look at themselves in a mirror"],
      ['social', "Laughs"],
      ['language', "Takes turns making sounds with you"],
      ['language', "Blows \"raspberries\" (sticks tongue out and blows)"],
      ['language', "Makes squealing noises"],
      ['cognitive', "Puts things in mouth to explore them"],
      ['cognitive', "Reaches to grab a toy they want"],
      ['cognitive', "Closes lips to show they don't want more food"],
      ['movement', "Rolls from tummy to back"],
      ['movement', "Pushes up with straight arms when on tummy"],
      ['movement', "Leans on hands to support themselves when sitting"],
    ]),
    tips: [
      "Play on the floor every day so baby can practise rolling and reaching.",
      "Play simple back-and-forth sound games and laugh together.",
      "Point to and name people, toys and body parts.",
      "Offer safe toys of different shapes and textures to explore.",
    ],
    actEarly: [
      "Doesn't try to get things that are in reach",
      "Shows no affection for caregivers or doesn't laugh or squeal",
      "Seems very stiff or very floppy",
      "Loses skills they once had",
    ],
  },
  {
    key: 'm9',
    label: '9 months',
    months: 9,
    milestones: build('m9', [
      ['social', "Is shy, clingy or fearful around strangers"],
      ['social', "Shows several facial expressions, like happy, sad, angry and surprised"],
      ['social', "Looks when you call their name"],
      ['social', "Reacts when you leave (looks, reaches or cries)"],
      ['social', "Smiles or laughs when you play peek-a-boo"],
      ['language', "Makes lots of different sounds like \"mamamama\" and \"bababababa\""],
      ['language', "Lifts arms up to be picked up"],
      ['cognitive', "Looks for things when they drop out of sight"],
      ['cognitive', "Bangs two things together"],
      ['movement', "Gets into a sitting position by themselves"],
      ['movement', "Moves things from one hand to the other"],
      ['movement', "Uses fingers to \"rake\" food towards themselves"],
      ['movement', "Sits without support"],
    ]),
    tips: [
      "Play peek-a-boo and hide-and-find games with toys.",
      "Say goodbye before leaving and keep goodbyes short and cheerful.",
      "Describe what baby is doing and feeling in simple words.",
      "Give safe space to sit, crawl and explore with you nearby.",
    ],
    actEarly: [
      "Doesn't respond to their own name",
      "Doesn't babble (\"mama\", \"baba\") or play back-and-forth games",
      "Doesn't sit with help or bear weight on legs with support",
      "Loses skills they once had",
    ],
  },
  {
    key: 'm12',
    label: '12 months',
    months: 12,
    milestones: build('m12', [
      ['social', "Plays games with you, like pat-a-cake"],
      ['language', "Waves \"bye-bye\""],
      ['language', "Calls a parent \"mama\", \"dada\" or another special name"],
      ['language', "Understands \"no\" (pauses briefly or stops)"],
      ['cognitive', "Puts something into a container, like a block in a cup"],
      ['cognitive', "Looks for things they see you hide"],
      ['movement', "Pulls up to stand"],
      ['movement', "Walks holding on to furniture"],
      ['movement', "Drinks from an open cup that you hold"],
      ['movement', "Picks things up between thumb and pointer finger"],
    ]),
    tips: [
      "Name everyday objects and actions as you go about your day.",
      "Teach simple gestures like waving, pointing and shaking the head.",
      "Read together daily and let your child turn the chunky pages.",
      "Offer finger foods so they can practise feeding themselves.",
    ],
    actEarly: [
      "Doesn't crawl or pull to stand",
      "Doesn't point, wave or use any gestures",
      "Doesn't say single words like \"mama\" or \"dada\"",
      "Loses skills they once had",
    ],
  },
  {
    key: 'm15',
    label: '15 months',
    months: 15,
    milestones: build('m15', [
      ['social', "Copies other children while playing"],
      ['social', "Shows you a toy or object they like"],
      ['social', "Claps when excited"],
      ['social', "Hugs a stuffed toy or doll"],
      ['social', "Shows you affection with hugs, cuddles or kisses"],
      ['language', "Tries to say one or two words besides \"mama\" or \"dada\""],
      ['language', "Looks at a familiar object when you name it"],
      ['language', "Follows directions given with a gesture and words"],
      ['language', "Points to ask for something or to get help"],
      ['cognitive', "Tries to use things the right way, like a phone, cup or book"],
      ['cognitive', "Stacks at least two small objects, like blocks"],
      ['movement', "Takes a few steps on their own"],
      ['movement', "Uses fingers to feed themselves some food"],
    ]),
    tips: [
      "Give simple directions with a gesture, like \"give me the ball\" while pointing.",
      "Expand on their words: if they say \"ball\", say \"Yes, a red ball!\"",
      "Offer stacking cups, blocks and push toys.",
      "Praise effort and new skills with clapping and smiles.",
    ],
    actEarly: [
      "Doesn't point to show you things",
      "Doesn't try to say any words",
      "Doesn't take any steps or stand with support",
      "Loses skills they once had",
    ],
  },
  {
    key: 'm18',
    label: '18 months',
    months: 18,
    milestones: build('m18', [
      ['social', "Moves away from you but looks back to check you're close"],
      ['social', "Points to show you something interesting"],
      ['social', "Puts hands out for you to wash them"],
      ['social', "Looks at a few pages in a book with you"],
      ['social', "Helps you dress by pushing an arm through a sleeve"],
      ['language', "Tries to say three or more words besides \"mama\" or \"dada\""],
      ['language', "Follows one-step directions without gestures, like \"give it to me\""],
      ['cognitive', "Copies you doing chores, like sweeping"],
      ['cognitive', "Plays with toys simply, like pushing a toy car"],
      ['movement', "Walks without holding on"],
      ['movement', "Scribbles"],
      ['movement', "Drinks from an open cup, maybe with some spills"],
      ['movement', "Tries to use a spoon"],
      ['movement', "Climbs on and off a sofa or chair without help"],
    ]),
    tips: [
      "Let them help with simple tasks like putting toys in a box.",
      "Offer crayons and big paper for scribbling.",
      "Use simple, clear words and short sentences.",
      "Keep routines predictable – it helps toddlers feel safe.",
    ],
    actEarly: [
      "Doesn't point to show things or know what familiar things are for",
      "Doesn't copy others or gain new words",
      "Doesn't walk",
      "Loses skills they once had",
    ],
  },
  {
    key: 'm24',
    label: '2 years',
    months: 24,
    milestones: build('m24', [
      ['social', "Notices when others are hurt or upset"],
      ['social', "Looks at your face to see how to react in a new situation"],
      ['language', "Points to things in a book when you ask"],
      ['language', "Says at least two words together, like \"more milk\""],
      ['language', "Points to at least two body parts when asked"],
      ['language', "Uses gestures beyond waving and pointing, like blowing a kiss or nodding"],
      ['cognitive', "Holds something in one hand while using the other"],
      ['cognitive', "Tries using switches, knobs or buttons on a toy"],
      ['cognitive', "Plays with more than one toy at the same time"],
      ['movement', "Kicks a ball"],
      ['movement', "Runs"],
      ['movement', "Walks (not climbs) up a few stairs, with or without help"],
      ['movement', "Eats with a spoon"],
    ]),
    tips: [
      "Name feelings: \"You're sad because the tower fell.\"",
      "Ask simple questions while reading: \"Where's the dog?\"",
      "Play outside daily – running, kicking and climbing build strength.",
      "Offer simple choices: \"Red cup or blue cup?\"",
    ],
    actEarly: [
      "Doesn't use two-word phrases like \"drink milk\"",
      "Doesn't follow simple instructions",
      "Doesn't walk steadily",
      "Loses skills they once had",
    ],
  },
  {
    key: 'm30',
    label: '2½ years',
    months: 30,
    milestones: build('m30', [
      ['social', "Plays next to other children and sometimes with them"],
      ['social', "Shows you what they can do, saying \"Look at me!\""],
      ['social', "Follows simple routines, like helping tidy up at clean-up time"],
      ['language', "Says about 50 words"],
      ['language', "Says two or more words together with an action word, like \"doggie run\""],
      ['language', "Names things in a book when you point and ask"],
      ['language', "Uses words like \"I\", \"me\" or \"we\""],
      ['cognitive', "Uses things to pretend, like feeding a doll a block as food"],
      ['cognitive', "Solves simple problems, like standing on a stool to reach"],
      ['cognitive', "Follows two-step instructions, like \"Put the toy down and close the door\""],
      ['cognitive', "Shows they know at least one colour"],
      ['movement', "Twists things like doorknobs or jar lids"],
      ['movement', "Takes some clothes off by themselves"],
      ['movement', "Jumps off the ground with both feet"],
      ['movement', "Turns book pages one at a time"],
    ]),
    tips: [
      "Encourage pretend play with dolls, toy kitchens and dress-up.",
      "Give two-step instructions and celebrate success.",
      "Let them help dress and undress themselves.",
      "Arrange short playdates so they can practise playing alongside others.",
    ],
    actEarly: [
      "Says fewer than about 50 words or doesn't put words together",
      "Doesn't play pretend or show interest in other children",
      "Falls a lot or has trouble with stairs",
      "Loses skills they once had",
    ],
  },
  {
    key: 'y3',
    label: '3 years',
    months: 36,
    milestones: build('y3', [
      ['social', "Calms down within about 10 minutes after you leave, like at childcare drop-off"],
      ['social', "Notices other children and joins them to play"],
      ['language', "Has a conversation with at least two back-and-forth exchanges"],
      ['language', "Asks \"who\", \"what\", \"where\" or \"why\" questions"],
      ['language', "Says what is happening in a picture or book when asked"],
      ['language', "Says their first name when asked"],
      ['language', "Talks well enough for others to understand most of the time"],
      ['cognitive', "Draws a circle when you show them how"],
      ['cognitive', "Avoids touching hot things when you warn them"],
      ['movement', "Strings items together, like large beads or pasta"],
      ['movement', "Puts on some clothes by themselves"],
      ['movement', "Uses a fork"],
    ]),
    tips: [
      "Answer \"why\" questions patiently and ask some of your own.",
      "Do simple crafts – drawing, play dough, threading pasta.",
      "Give small jobs like setting out spoons or feeding a pet.",
      "Practise taking turns in simple games.",
    ],
    actEarly: [
      "Can't be understood by familiar adults most of the time",
      "Doesn't speak in short sentences or ask questions",
      "Doesn't play pretend or with other children",
      "Loses skills they once had",
    ],
  },
  {
    key: 'y4',
    label: '4 years',
    months: 48,
    milestones: build('y4', [
      ['social', "Pretends to be something else during play, like a teacher or superhero"],
      ['social', "Asks to play with other children if none are around"],
      ['social', "Comforts others who are hurt or sad"],
      ['social', "Avoids danger, like not jumping from tall heights"],
      ['social', "Likes to be a \"helper\""],
      ['social', "Changes behaviour depending on the place (library vs playground)"],
      ['language', "Says sentences with four or more words"],
      ['language', "Says some words from a song, story or nursery rhyme"],
      ['language', "Talks about at least one thing that happened during the day"],
      ['language', "Answers simple questions like \"What is a coat for?\""],
      ['cognitive', "Names a few colours"],
      ['cognitive', "Tells what comes next in a well-known story"],
      ['cognitive', "Draws a person with three or more body parts"],
      ['movement', "Catches a large ball most of the time"],
      ['movement', "Serves food or pours water, with an adult watching"],
      ['movement', "Unbuttons some buttons"],
      ['movement', "Holds a crayon or pencil between fingers and thumb (not a fist)"],
    ]),
    tips: [
      "Ask about their day: \"What was the best part?\"",
      "Play ball games, hopping and balancing outdoors.",
      "Let them help in the kitchen with safe tasks like pouring and stirring.",
      "Read stories and pause to ask what will happen next.",
    ],
    actEarly: [
      "Doesn't use sentences of three or more words or tell simple stories",
      "Doesn't play pretend or show interest in other children",
      "Can't scribble or catch a ball at all",
      "Loses skills they once had",
    ],
  },
  {
    key: 'y5',
    label: '5 years',
    months: 60,
    milestones: build('y5', [
      ['social', "Follows rules or takes turns when playing games"],
      ['social', "Sings, dances or acts for you"],
      ['social', "Does simple chores, like matching socks or clearing the table"],
      ['language', "Tells a story they heard or made up with at least two events"],
      ['language', "Answers simple questions about a book after you read it"],
      ['language', "Keeps a conversation going with more than three back-and-forth exchanges"],
      ['language', "Uses or recognises simple rhymes (bat–cat, ball–tall)"],
      ['cognitive', "Counts to 10"],
      ['cognitive', "Names some numbers between 1 and 5 when you point"],
      ['cognitive', "Uses time words like \"yesterday\", \"tomorrow\", \"morning\" or \"night\""],
      ['cognitive', "Pays attention for 5 to 10 minutes during activities (not screens)"],
      ['cognitive', "Writes some letters in their name"],
      ['cognitive', "Names some letters when you point to them"],
      ['movement', "Buttons some buttons"],
      ['movement', "Hops on one foot"],
    ]),
    tips: [
      "Play board games and practise winning and losing kindly.",
      "Spot letters and numbers on signs, labels and books.",
      "Make up rhymes and silly songs together.",
      "Encourage independence with dressing, tidying and simple chores.",
    ],
    actEarly: [
      "Doesn't follow rules or take turns in simple games",
      "Has trouble telling a simple story or being understood",
      "Can't focus on an activity for even a few minutes",
      "Loses skills they once had",
    ],
  },
];

export const MILESTONE_SOURCE =
  'CDC – Learn the Signs. Act Early. (2022 checklists, which list what ~75% of children do by each age)';
