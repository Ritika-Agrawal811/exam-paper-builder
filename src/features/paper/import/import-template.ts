// One example of each question type. Keep in step with docs/README.md.
const examples = [
  {
    "type": "mcq-simple",
    "question": "Which age is also called the Old Stone Age?",
    "options": ["Palaeolithic", "Mesolithic", "Neolithic", "Chalcolithic"],
    "optionsPerRow": 2
  },
  {
    "type": "mcq-sequence",
    "question": "Identify the correct option to fill the empty boxes in the sequence below.",
    "tableHeaders": ["Ecosystem", "Primary Threat", "Conservation Measure"],
    "tableRows": [
      ["Coral Reef", "?", "Marine protected areas and reducing CO2 emissions"],
      ["Mangrove Forest", "Coastal development and deforestation", "?"]
    ],
    "options": [
      "Ocean warming and acidification; Reducing global CO2 emissions and restoring coral reefs",
      "Overfishing; Banning all marine fishing permanently",
      "Desertification; Afforestation of inland forests",
      "El Niño; Constructing coastal seawalls"
    ],
    "optionsPerRow": 1
  },
  {
    "type": "mcq-statements",
    "question": "Identify the facts about the town planning of the Harappan civilization.",
    "statements": [
      "The upper town was built on a raised ground.",
      "Most of the buildings were five or six storeyed.",
      "All the buildings were built of burnt bricks.",
      "The ruling class lived at lower town."
    ],
    "options": ["P and Q", "R and S", "P and R", "Q and S"],
    "optionsPerRow": 2
  },
  {
    "type": "mcq-reasoning",
    "assertion": "The Palaeolithic Age is called the Old Stone Age.",
    "reason": "Humans used polished stone tools during this period.",
    "optionsPerRow": 1
  },
  {
    "type": "mcq-match",
    "question": "Match the following values with their meanings and choose the correct option.",
    "pairs": [
      { "a": "Palaeolithic Age", "b": "Beginning of farming" },
      { "a": "Mesolithic Age", "b": "Use of microliths" },
      { "a": "Neolithic Age", "b": "Hunter-gatherers" },
      { "a": "Homo erectus", "b": "Use of fire" }
    ],
    "options": [
      "(i)-(c), (ii)-(b), (iii)-(a), (iv)-(d)",
      "(i)-(b), (ii)-(c), (iii)-(a), (iv)-(d)",
      "(i)-(c), (ii)-(a), (iii)-(b), (iv)-(d)",
      "(i)-(a), (ii)-(b), (iii)-(c), (iv)-(d)"
    ],
    "optionsPerRow": 2
  },
  {
    "type": "mcq-correct-pair",
    "question": "Which of the following pairs is CORRECTLY matched?",
    "pairs": [
      { "a": "Phytoplankton", "b": "Large marine mammals that migrate between polar and tropical waters" },
      { "a": "Mangroves", "b": "Salt-tolerant coastal forests that protect shorelines from erosion and provide nursery habitat for fish" }
    ]
  },
  {
    "type": "mcq-image",
    "question": "Identify the image and choose the correct option.",
    "options": ["Great Bath", "Granary", "Dockyard", "Citadel"],
    "optionsPerRow": 2
  },
  { "type": "vsa", "question": "What are microliths?" },
  {
    "type": "sa",
    "question": "Describe any three features of Harappan town planning.",
    "or": "Describe any three occupations of the Harappan people."
  },
  {
    "type": "la",
    "marks": 5,
    "question": "How did farming change the lives of early humans?"
  },
  {
    "type": "case",
    "passageTitle": "The Great Bath",
    "passage": "The Great Bath is one of the best known structures of Mohenjo-daro...",
    "subQuestions": [
      { "question": "Where is the Great Bath located?", "marks": 1 },
      { "question": "What was it made of?", "marks": 1 },
      { "question": "What does it tell us about the people?", "marks": 2 }
    ]
  },
  {
    "type": "map",
    "places": ["Lothal", "Kalibangan"],
    "subQuestions": [
      { "question": "Name the river near Kalibangan.", "marks": 1 },
      { "question": "Why was Lothal important for trade?", "marks": 1 }
    ]
  }
];

/** The downloadable template: the examples go in the first section, the rest start empty. */
export function buildImportTemplate(sectionNames: string[]) {
  return {
    version: 1,
    sections: sectionNames.map((section, index) => ({
      section,
      questions: index === 0 ? examples : [],
    })),
  };
}
