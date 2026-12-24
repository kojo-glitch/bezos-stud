export type SubjectId =
  | 'mathematics'
  | 'english'
  | 'integrated-science'
  | 'social-studies';

export interface Lesson {
  id: string;
  subjectId: SubjectId;
  topic: string;
  title: string;
  readMinutes: number;
  summary: string;
  keyPoints: string[];
  example: string;
}

export interface SubjectQuestion {
  id: string;
  subjectId: SubjectId;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  tagline: string;
  accentColor: string;
  badgeBg: string;
  lessons: Lesson[];
  questions: SubjectQuestion[];
}

export const CURRICULUM: SubjectMeta[] = [
  {
    id: 'mathematics',
    name: 'Mathematics',
    shortName: 'Maths',
    tagline: 'Number sense, algebra, geometry, and everyday data reasoning.',
    accentColor: 'text-[#14B8A6]',
    badgeBg: 'bg-[#14B8A6]/15 text-[#5EEAD4] border-[#14B8A6]/30',
    lessons: [
      {
        id: 'math-number-bases',
        subjectId: 'mathematics',
        topic: 'Number & Numeration',
        title: 'Percentages, Profit & Ghanaian Cedi Calculations',
        readMinutes: 4,
        summary:
          'Percentages compare a part to 100. In daily market trade—whether pricing kenkey, textbooks, or mobile data bundles—percentage profit and discount help you check real value quickly.',
        keyPoints: [
          'Percentage change = (Change ÷ Original Value) × 100%.',
          'Profit occurs when Selling Price > Cost Price; Loss occurs when Selling Price < Cost Price.',
          'To apply a 15% discount on GH₵ 200, multiply 200 × 0.85 = GH₵ 170.',
        ],
        example:
          'A trader in Makola buys a bag of rice for GH₵ 400 and sells it for GH₵ 460. Profit = GH₵ 60. Percentage profit = (60 ÷ 400) × 100% = 15%.',
      },
      {
        id: 'math-linear-equations',
        subjectId: 'mathematics',
        topic: 'Algebra',
        title: 'Solving Linear Equations & Word Problems',
        readMinutes: 5,
        summary:
          'A linear equation keeps two expressions balanced with an equals sign. Whatever operation you perform on the left side must also be performed on the right side.',
        keyPoints: [
          'Collect like terms (variables on one side, constants on the other).',
          'Undo addition/subtraction before undoing multiplication/division.',
          'Always substitute your final answer back into the original equation to verify.',
        ],
        example:
          'Solve 3x + 7 = 22. Subtract 7 from both sides: 3x = 15. Divide both sides by 3: x = 5.',
      },
      {
        id: 'math-geometry-mensuration',
        subjectId: 'mathematics',
        topic: 'Geometry & Mensuration',
        title: 'Angles, Perimeter & Area of Plane Shapes',
        readMinutes: 4,
        summary:
          'Mensuration measures length, area, and volume of shapes. Knowing angle rules and area formulas lets you calculate land plots, compound shapes, and room flooring.',
        keyPoints: [
          'Angles on a straight line add up to 180°; angles around a point add up to 360°.',
          'The interior angles of any triangle sum to 180°.',
          'Area of a triangle = ½ × base × height; Area of a circle = πr².',
        ],
        example:
          'A rectangular school garden is 12 m long and 8 m wide. Perimeter = 2(12 + 8) = 40 m. Area = 12 × 8 = 96 m².',
      },
      {
        id: 'math-statistics-probability',
        subjectId: 'mathematics',
        topic: 'Statistics & Probability',
        title: 'Mean, Median, Mode & Simple Probability',
        readMinutes: 4,
        summary:
          'Statistics summarizes data using averages, while probability measures how likely an event is to happen on a scale from 0 (impossible) to 1 (certain).',
        keyPoints: [
          'Mean = Sum of all values ÷ Number of values.',
          'Median = Middle value after arranging numbers in ascending order.',
          'Probability of event E = (Number of favourable outcomes) ÷ (Total possible outcomes).',
        ],
        example:
          'For test scores 6, 8, 8, 10, 13: Mode is 8 (most frequent), Median is 8 (middle), Mean = 45 ÷ 5 = 9.',
      },
    ],
    questions: [
      {
        id: 'math-q1',
        subjectId: 'mathematics',
        topic: 'Number & Numeration',
        question: 'A bookshop buys a textbook for GH₵ 80 and sells it for GH₵ 100. What is the percentage profit?',
        options: ['20%', '25%', '15%', '80%'],
        correctIndex: 1,
        explanation: 'Profit = 100 − 80 = GH₵ 20. Percentage profit = (20 ÷ 80) × 100% = 25%.',
      },
      {
        id: 'math-q2',
        subjectId: 'mathematics',
        topic: 'Algebra',
        question: 'Solve for x in the equation 4x − 9 = 19.',
        options: ['5', '6', '7', '8'],
        correctIndex: 2,
        explanation: 'Add 9 to both sides to get 4x = 28, then divide by 4 to get x = 7.',
      },
      {
        id: 'math-q3',
        subjectId: 'mathematics',
        topic: 'Geometry & Mensuration',
        question: 'Two angles on a straight line are (2x + 10)° and 70°. What is the value of x?',
        options: ['40', '50', '55', '60'],
        correctIndex: 1,
        explanation: 'Angles on a straight line sum to 180°. So 2x + 10 + 70 = 180 → 2x = 100 → x = 50.',
      },
      {
        id: 'math-q4',
        subjectId: 'mathematics',
        topic: 'Statistics & Probability',
        question: 'Find the median of the numbers: 14, 7, 21, 9, 12.',
        options: ['9', '12', '14', '21'],
        correctIndex: 1,
        explanation: 'Arrange in order: 7, 9, 12, 14, 21. The middle value is 12.',
      },
      {
        id: 'math-q5',
        subjectId: 'mathematics',
        topic: 'Number & Numeration',
        question: 'If a shirt marked at GH₵ 150 is sold at a 20% discount, what is the selling price?',
        options: ['GH₵ 120', 'GH₵ 130', 'GH₵ 125', 'GH₵ 110'],
        correctIndex: 0,
        explanation: '20% of 150 is 30. Subtracting the discount gives 150 − 30 = GH₵ 120.',
      },
      {
        id: 'math-q6',
        subjectId: 'mathematics',
        topic: 'Geometry & Mensuration',
        question: 'A triangle has a base of 14 cm and a perpendicular height of 9 cm. What is its area?',
        options: ['23 cm²', '46 cm²', '63 cm²', '126 cm²'],
        correctIndex: 2,
        explanation: 'Area of a triangle = ½ × base × height = ½ × 14 × 9 = 63 cm².',
      },
      {
        id: 'math-q7',
        subjectId: 'mathematics',
        topic: 'Statistics & Probability',
        question: 'A bag contains 3 red pens, 5 blue pens, and 2 black pens. What is the probability of picking a blue pen at random?',
        options: ['1/5', '1/2', '3/10', '2/5'],
        correctIndex: 1,
        explanation: 'Total pens = 3 + 5 + 2 = 10. Probability of blue = 5/10 = 1/2.',
      },
      {
        id: 'math-q8',
        subjectId: 'mathematics',
        topic: 'Algebra',
        question: 'Simplify the expression: 5(a + 2) − 3a.',
        options: ['2a + 2', '8a + 10', '2a + 10', '2a − 10'],
        correctIndex: 2,
        explanation: 'Expand 5(a + 2) to 5a + 10. Then 5a + 10 − 3a = 2a + 10.',
      },
      {
        id: 'math-q9',
        subjectId: 'mathematics',
        topic: 'Number & Numeration',
        question: 'Share GH₵ 360 between Ama and Kojo in the ratio 4 : 5. How much does Kojo receive?',
        options: ['GH₵ 160', 'GH₵ 180', 'GH₵ 200', 'GH₵ 220'],
        correctIndex: 2,
        explanation: 'Total parts = 4 + 5 = 9. Kojo gets (5/9) × 360 = GH₵ 200.',
      },
      {
        id: 'math-q10',
        subjectId: 'mathematics',
        topic: 'Geometry & Mensuration',
        question: 'What is the perimeter of a square whose area is 64 cm²?',
        options: ['16 cm', '24 cm', '32 cm', '64 cm'],
        correctIndex: 2,
        explanation: 'Side length = √64 = 8 cm. Perimeter = 4 × 8 = 32 cm.',
      },
    ],
  },
  {
    id: 'english',
    name: 'English Language',
    shortName: 'English',
    tagline: 'Grammar accuracy, comprehension, composition, and literary devices.',
    accentColor: 'text-[#F59E0B]',
    badgeBg: 'bg-[#F59E0B]/15 text-[#FCD34D] border-[#F59E0B]/30',
    lessons: [
      {
        id: 'eng-concord-tenses',
        subjectId: 'english',
        topic: 'Grammar & Usage',
        title: 'Subject-Verb Concord & Tense Consistency',
        readMinutes: 4,
        summary:
          'Subject-verb concord means a singular subject takes a singular verb, and a plural subject takes a plural verb. Examiners frequently test tricky collective nouns and phrases.',
        keyPoints: [
          'Words like "each", "everyone", and "neither" take singular verbs (e.g., "Each student has a book").',
          'Ignore intervening phrases like "along with" or "as well as" when matching the main subject.',
          'Keep verb tenses consistent within a single sentence unless a time shift is clear.',
        ],
        example:
          'Correct: "The headteacher, together with the prefects, is inspecting the assembly hall." ("The headteacher" is singular.)',
      },
      {
        id: 'eng-comprehension',
        subjectId: 'english',
        topic: 'Comprehension',
        title: 'Finding Main Ideas & Context Clues',
        readMinutes: 4,
        summary:
          'Comprehension passages test whether you can separate stated facts from implied meanings and figure out unfamiliar vocabulary from surrounding clues.',
        keyPoints: [
          'Read the questions first so you know what details to watch for.',
          'Substitute your chosen synonym back into the sentence to test if the tone still fits.',
          'Distinguish between literal statements and figurative expressions.',
        ],
        example:
          'If a passage says "Kwame was reluctant to speak before the crowd," "reluctant" means unwilling or hesitant, shown by the context.',
      },
      {
        id: 'eng-essay-letters',
        subjectId: 'english',
        topic: 'Composition',
        title: 'Formal vs. Informal Letters & Essay Structure',
        readMinutes: 5,
        summary:
          'Strong essays and letters follow clear paragraphing: an engaging introduction, well-developed body paragraphs with topic sentences, and a concise conclusion.',
        keyPoints: [
          'Formal letters require two addresses, a formal salutation ("Dear Sir/Madam"), a heading, and "Yours faithfully" + signature.',
          'Informal letters to friends or family use one address, warm tone, and "Yours sincerely" or "Your friend".',
          'Avoid slang and contractions in formal letters and argumentative essays.',
        ],
        example:
          'When writing to a District Chief Executive about road repairs, use formal tone, clear paragraphs, and sign off with "Yours faithfully".',
      },
      {
        id: 'eng-literary-devices',
        subjectId: 'english',
        topic: 'Literature',
        title: 'Simile, Metaphor, Personification & Irony',
        readMinutes: 4,
        summary:
          'Literary devices make poetry and prose vivid. Identifying why an author uses a comparison or sound device helps you answer literature questions accurately.',
        keyPoints: [
          'Simile compares two unlike things using "like" or "as".',
          'Metaphor states one thing IS another without using "like" or "as".',
          'Personification gives human qualities to non-human objects or ideas.',
        ],
        example:
          '"The harmattan wind whispered through the dry neem leaves" uses personification because wind cannot literally whisper.',
      },
    ],
    questions: [
      {
        id: 'eng-q1',
        subjectId: 'english',
        topic: 'Grammar & Usage',
        question: 'Choose the correct verb to complete the sentence: "Neither Abena nor her brothers ____ arrived yet."',
        options: ['has', 'have', 'is', 'was'],
        correctIndex: 1,
        explanation: 'With "neither...nor", the verb agrees with the nearer subject ("brothers", which is plural), so "have" is correct.',
      },
      {
        id: 'eng-q2',
        subjectId: 'english',
        topic: 'Grammar & Usage',
        question: 'Select the sentence that is punctuated correctly.',
        options: [
          'Every student must bring pens, pencils and rulers.',
          'Every student must bring: pens, pencils, and, rulers.',
          'Every student, must bring pens pencils and rulers.',
          'Every student must bring pens; pencils and rulers.',
        ],
        correctIndex: 0,
        explanation: 'A simple list of items separates items with commas without placing a colon directly after a verb.',
      },
      {
        id: 'eng-q3',
        subjectId: 'english',
        topic: 'Literature',
        question: 'Identify the figure of speech in: "The classroom was a beehive of activity before the exam."',
        options: ['Simile', 'Metaphor', 'Oxymoron', 'Hyperbole'],
        correctIndex: 1,
        explanation: 'Saying the classroom "was a beehive" directly equates two different things without "like" or "as", making it a metaphor.',
      },
      {
        id: 'eng-q4',
        subjectId: 'english',
        topic: 'Comprehension',
        question: 'Choose the word closest in meaning to "diligent" in: "Her diligent preparation earned her top marks."',
        options: ['Careless', 'Hardworking', 'Reluctant', 'Brief'],
        correctIndex: 1,
        explanation: '"Diligent" describes steady, careful, and hardworking effort.',
      },
      {
        id: 'eng-q5',
        subjectId: 'english',
        topic: 'Composition',
        question: 'Which subscription is most appropriate at the end of a formal letter addressed to "Dear Madam"?',
        options: ['Yours affectionately,', 'Lots of love,', 'Yours faithfully,', 'See you soon,'],
        correctIndex: 2,
        explanation: 'When a formal letter begins with "Dear Sir" or "Dear Madam" (without a surname), it closes with "Yours faithfully,". ',
      },
      {
        id: 'eng-q6',
        subjectId: 'english',
        topic: 'Grammar & Usage',
        question: 'Complete the sentence: "Each of the athletes ____ given a bottle of water."',
        options: ['were', 'are', 'was', 'have'],
        correctIndex: 2,
        explanation: 'The pronoun "Each" is singular and takes the singular verb "was".',
      },
      {
        id: 'eng-q7',
        subjectId: 'english',
        topic: 'Comprehension',
        question: 'What is the opposite in meaning (antonym) of "scarce" in: "Clean water became scarce during the dry season"?',
        options: ['Limited', 'Abundant', 'Expensive', 'Murky'],
        correctIndex: 1,
        explanation: '"Scarce" means in short supply; its opposite is "abundant" (plentiful).',
      },
      {
        id: 'eng-q8',
        subjectId: 'english',
        topic: 'Literature',
        question: '"The old lorry coughed and refused to climb the hill." Which device is used here?',
        options: ['Personification', 'Alliteration', 'Simile', 'Euphemism'],
        correctIndex: 0,
        explanation: 'Human actions ("coughed" and "refused") are given to a non-human lorry, which is personification.',
      },
      {
        id: 'eng-q9',
        subjectId: 'english',
        topic: 'Grammar & Usage',
        question: 'Choose the correct question tag: "You finished the assignment yesterday, ____?"',
        options: ["didn't you", "did you", "haven't you", "aren't you"],
        correctIndex: 0,
        explanation: 'A positive statement in the simple past ("finished") takes a negative simple-past tag ("didn\'t you").',
      },
      {
        id: 'eng-q10',
        subjectId: 'english',
        topic: 'Composition',
        question: 'What is the main purpose of a topic sentence in a body paragraph?',
        options: [
          'To list the writer\'s address',
          'To introduce the central idea of that paragraph',
          'To replace the conclusion',
          'To add unrelated jokes',
        ],
        correctIndex: 1,
        explanation: 'A topic sentence states the main idea of the paragraph so supporting details stay focused.',
      },
    ],
  },
  {
    id: 'integrated-science',
    name: 'Integrated Science',
    shortName: 'Science',
    tagline: 'Matter, living cells, energy & circuits, and ecosystems.',
    accentColor: 'text-sky-400',
    badgeBg: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    lessons: [
      {
        id: 'sci-matter-mixtures',
        subjectId: 'integrated-science',
        topic: 'Matter & Chemistry',
        title: 'Elements, Compounds & Separation of Mixtures',
        readMinutes: 4,
        summary:
          'Everything around us is matter. Unlike compounds—which are chemically bonded—mixtures keep their individual properties and can be separated using physical methods.',
        keyPoints: [
          'Filtration separates an insoluble solid (like sand) from a liquid (like water).',
          'Evaporation recovers a dissolved solid (like salt from sea water).',
          'Simple distillation separates a liquid from a solution while collecting the pure liquid.',
        ],
        example:
          'In coastal Ghana, salt pans use solar evaporation: sunlight evaporates water, leaving behind solid sodium chloride crystals.',
      },
      {
        id: 'sci-cells-respiration',
        subjectId: 'integrated-science',
        topic: 'Life Processes',
        title: 'Plant & Animal Cells and Photosynthesis',
        readMinutes: 5,
        summary:
          'Cells are the building blocks of life. Plant and animal cells share a nucleus, cytoplasm, and cell membrane, while plant cells also have a cell wall and chloroplasts.',
        keyPoints: [
          'Chloroplasts contain chlorophyll, which traps sunlight for photosynthesis.',
          'Photosynthesis converts carbon dioxide + water into glucose + oxygen.',
          'Mitochondria release usable energy (ATP) from food during cellular respiration.',
        ],
        example:
          'During bright daylight, cocoa leaves absorb carbon dioxide through stomata and release oxygen as a by-product of photosynthesis.',
      },
      {
        id: 'sci-energy-electricity',
        subjectId: 'integrated-science',
        topic: 'Energy & Physics',
        title: 'Energy Transformations & Basic Electric Circuits',
        readMinutes: 4,
        summary:
          'Energy cannot be created or destroyed; it only changes form. Electric circuits transfer electrical energy into light, heat, or motion when a closed loop is formed.',
        keyPoints: [
          'Hydroelectric dams like Akosombo convert gravitational potential energy of water into kinetic energy, then electrical energy.',
          'Electric current is measured in amperes (A) using an ammeter connected in series.',
          'Potential difference (voltage) is measured in volts (V) using a voltmeter connected in parallel.',
        ],
        example:
          'In a torchlight, chemical energy in the dry cell changes into electrical energy, which the LED converts into light and a small amount of heat.',
      },
      {
        id: 'sci-soil-ecology',
        subjectId: 'integrated-science',
        topic: 'Ecology & Agriculture',
        title: 'Soil Conservation, Crop Rotation & Food Chains',
        readMinutes: 4,
        summary:
          'Healthy soil supports Ghana\'s agriculture. Food chains show how energy flows from producers (green plants) through consumers and decomposers.',
        keyPoints: [
          'Crop rotation alternates legumes (like cowpea or groundnut) with cereals (like maize) to restore soil nitrogen.',
          'Mulching reduces water evaporation and protects topsoil from heavy rain erosion.',
          'Decomposers such as fungi and bacteria recycle nutrients from dead organisms back into the soil.',
        ],
        example:
          'A simple savanna food chain: Grass (producer) → Grasshopper (primary consumer) → Lizard (secondary consumer) → Hawk (tertiary consumer).',
      },
    ],
    questions: [
      {
        id: 'sci-q1',
        subjectId: 'integrated-science',
        topic: 'Matter & Chemistry',
        question: 'Which separation technique is best for obtaining pure water from salty water?',
        options: ['Filtration', 'Decantation', 'Simple distillation', 'Sieving'],
        correctIndex: 2,
        explanation: 'Simple distillation boils the water into vapour and condenses it into pure liquid water, leaving the salt behind.',
      },
      {
        id: 'sci-q2',
        subjectId: 'integrated-science',
        topic: 'Life Processes',
        question: 'Which organelle is present in a plant leaf cell but absent in a human cheek cell?',
        options: ['Nucleus', 'Chloroplast', 'Cell membrane', 'Cytoplasm'],
        correctIndex: 1,
        explanation: 'Plant cells contain chloroplasts for photosynthesis, whereas animal cells do not.',
      },
      {
        id: 'sci-q3',
        subjectId: 'integrated-science',
        topic: 'Energy & Physics',
        question: 'What is the SI unit of electric current?',
        options: ['Volt', 'Ohm', 'Watt', 'Ampere'],
        correctIndex: 3,
        explanation: 'Electric current is measured in amperes (A); voltage is in volts, resistance in ohms, and power in watts.',
      },
      {
        id: 'sci-q4',
        subjectId: 'integrated-science',
        topic: 'Ecology & Agriculture',
        question: 'Why do farmers include legumes such as groundnuts in crop rotation?',
        options: [
          'They remove all water from the soil',
          'Root-nodule bacteria fix nitrogen into the soil',
          'They attract weeds to cover the farm',
          'They turn clay soil into sand',
        ],
        correctIndex: 1,
        explanation: 'Legumes host Rhizobium bacteria in root nodules that convert atmospheric nitrogen into nitrates useful to plants.',
      },
      {
        id: 'sci-q5',
        subjectId: 'integrated-science',
        topic: 'Life Processes',
        question: 'Which gas is released by green plants during photosynthesis?',
        options: ['Nitrogen', 'Carbon monoxide', 'Oxygen', 'Methane'],
        correctIndex: 2,
        explanation: 'Photosynthesis uses carbon dioxide and water to produce glucose and oxygen gas.',
      },
      {
        id: 'sci-q6',
        subjectId: 'integrated-science',
        topic: 'Matter & Chemistry',
        question: 'On the pH scale, a solution with a pH of 3 is classified as:',
        options: ['Strongly alkaline', 'Neutral', 'Acidic', 'Saturated'],
        correctIndex: 2,
        explanation: 'Values below 7 are acidic, 7 is neutral, and values above 7 are alkaline.',
      },
      {
        id: 'sci-q7',
        subjectId: 'integrated-science',
        topic: 'Energy & Physics',
        question: 'At a hydroelectric power station, what energy transformation drives the turbines?',
        options: [
          'Nuclear energy to light energy',
          'Kinetic energy of falling water to electrical energy',
          'Sound energy to chemical energy',
          'Thermal energy to magnetic mass',
        ],
        correctIndex: 1,
        explanation: 'Stored water has gravitational potential energy that becomes kinetic energy as it falls, spinning turbines and generators to produce electricity.',
      },
      {
        id: 'sci-q8',
        subjectId: 'integrated-science',
        topic: 'Life Processes',
        question: 'Which component of blood is primarily responsible for transporting oxygen around the body?',
        options: ['Platelets', 'Red blood cells', 'White blood cells', 'Plasma hormones'],
        correctIndex: 1,
        explanation: 'Red blood cells contain haemoglobin, which binds and carries oxygen from the lungs to tissues.',
      },
      {
        id: 'sci-q9',
        subjectId: 'integrated-science',
        topic: 'Energy & Physics',
        question: 'Which instrument is used to measure potential difference across a resistor?',
        options: ['Ammeter', 'Voltmeter', 'Barometer', 'Thermometer'],
        correctIndex: 1,
        explanation: 'A voltmeter measures potential difference (voltage) and is connected in parallel across a component.',
      },
      {
        id: 'sci-q10',
        subjectId: 'integrated-science',
        topic: 'Ecology & Agriculture',
        question: 'In an ecosystem, fungi and bacteria that break down dead plant and animal matter are called:',
        options: ['Producers', 'Herbivores', 'Decomposers', 'Carnivores'],
        correctIndex: 2,
        explanation: 'Decomposers break down dead organic matter and return mineral nutrients to the soil.',
      },
    ],
  },
  {
    id: 'social-studies',
    name: 'Social Studies',
    shortName: 'Social',
    tagline: 'Ghanaian governance, citizenship, environment, and economic growth.',
    accentColor: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    lessons: [
      {
        id: 'soc-constitution-governance',
        subjectId: 'social-studies',
        topic: 'Governance & Democracy',
        title: 'The 1992 Constitution & Arms of Government in Ghana',
        readMinutes: 4,
        summary:
          'Ghana\'s Fourth Republic is guided by the 1992 Constitution, which divides power among three arms of government so no single branch holds absolute control.',
        keyPoints: [
          'The Legislature (Parliament) makes laws and approves national budgets.',
          'The Executive (President and Cabinet) implements laws and runs public administration.',
          'The Judiciary (Courts led by the Supreme Court) interprets laws and settles disputes.',
        ],
        example:
          'Separation of powers ensures that if a law conflicts with the Constitution, the Supreme Court can review it independently.',
      },
      {
        id: 'soc-citizenship-rights',
        subjectId: 'social-studies',
        topic: 'Citizenship',
        title: 'Rights, Responsibilities & National Symbols',
        readMinutes: 4,
        summary:
          'Good citizenship balances enjoying constitutional rights with fulfilling civic duties that keep communities peaceful and thriving.',
        keyPoints: [
          'Fundamental rights include freedom of speech, right to education, and right to life.',
          'Civic duties include paying taxes, obeying laws, protecting public property, and voting in elections.',
          'Ghana\'s flag colours: Red (blood of forebears), Gold (mineral wealth), Green (forests & agriculture), Black Star (African emancipation).',
        ],
        example:
          'Keeping community gutters clean and reporting illegal dumping are practical civic responsibilities that prevent flooding.',
      },
      {
        id: 'soc-environment-resources',
        subjectId: 'social-studies',
        topic: 'Environment',
        title: 'Protecting Ghana\'s Forests, Water Bodies & Climate',
        readMinutes: 4,
        summary:
          'Sustainable development meets today\'s needs without destroying resources for future generations. Protecting rivers like the Pra, Ankobra, and Volta is vital for health and farming.',
        keyPoints: [
          'Illegal mining (galamsey) and indiscriminate logging pollute rivers and cause soil erosion.',
          'Afforestation (planting trees) restores degraded land and absorbs carbon dioxide.',
          'Proper waste sorting and recycling reduce plastic blockage in urban drains.',
        ],
        example:
          'Community tree-planting drives along riverbanks help stabilize soil and keep drinking water sources clean.',
      },
      {
        id: 'soc-economy-trade',
        subjectId: 'social-studies',
        topic: 'Economic Development',
        title: 'Primary, Secondary & Tertiary Sectors in Ghana',
        readMinutes: 4,
        summary:
          'Adding value to raw materials creates more jobs and higher national income than exporting unprocessed commodities alone.',
        keyPoints: [
          'Primary sector: farming, fishing, forestry, and mining (e.g., cocoa beans, gold).',
          'Secondary sector: manufacturing and processing (e.g., turning cocoa into chocolate or textiles).',
          'Tertiary sector: services such as banking, teaching, healthcare, transport, and tourism.',
        ],
        example:
          'Processing raw cocoa beans locally into cocoa butter and chocolate bars increases export earnings and creates factory jobs.',
      },
    ],
    questions: [
      {
        id: 'soc-q1',
        subjectId: 'social-studies',
        topic: 'Governance & Democracy',
        question: 'Which arm of government in Ghana is primarily responsible for making and amending national laws?',
        options: ['The Judiciary', 'The Legislature', 'The Police Service', 'The Electoral Commission'],
        correctIndex: 1,
        explanation: 'The Legislature (Parliament of Ghana) debates, passes, and amends laws.',
      },
      {
        id: 'soc-q2',
        subjectId: 'social-studies',
        topic: 'Citizenship',
        question: 'What does the green stripe on the national flag of Ghana represent?',
        options: [
          'Mineral wealth of the country',
          'Rich forests and agricultural vegetation',
          'The Atlantic Ocean coastline',
          'Struggles for independence',
        ],
        correctIndex: 1,
        explanation: 'Green symbolizes Ghana\'s rich forests, farms, and natural vegetation.',
      },
      {
        id: 'soc-q3',
        subjectId: 'social-studies',
        topic: 'Environment',
        question: 'Which human activity is a major cause of water pollution in rivers such as the Pra and Ankobra?',
        options: [
          'Crop rotation',
          'Illegal alluvial mining in riverbeds',
          'Solar electricity generation',
          'Planting shade trees',
        ],
        correctIndex: 1,
        explanation: 'Unregulated alluvial mining disturbs riverbeds and introduces silt and toxic chemicals into water bodies.',
      },
      {
        id: 'soc-q4',
        subjectId: 'social-studies',
        topic: 'Economic Development',
        question: 'Turning raw cocoa beans into chocolate bars belongs to which sector of the economy?',
        options: ['Primary sector', 'Secondary sector', 'Tertiary sector', 'Informal barter'],
        correctIndex: 1,
        explanation: 'Manufacturing and processing raw materials into finished goods is part of the secondary sector.',
      },
      {
        id: 'soc-q5',
        subjectId: 'social-studies',
        topic: 'Governance & Democracy',
        question: 'Why does Ghana\'s 1992 Constitution separate powers among the Executive, Legislature, and Judiciary?',
        options: [
          'To stop citizens from voting',
          'To provide checks and balances and prevent abuse of power',
          'To abolish local district assemblies',
          'To make court cases take longer',
        ],
        correctIndex: 1,
        explanation: 'Separation of powers ensures each branch checks the others, protecting democracy and the rule of law.',
      },
      {
        id: 'soc-q6',
        subjectId: 'social-studies',
        topic: 'Citizenship',
        question: 'Which of the following is a civic responsibility of a Ghanaian citizen rather than a right?',
        options: [
          'Freedom of expression',
          'Right to personal liberty',
          'Paying taxes honestly to support public services',
          'Freedom of religion',
        ],
        correctIndex: 2,
        explanation: 'Paying taxes is a duty/responsibility that funds roads, schools, and hospitals; the others are constitutional rights.',
      },
      {
        id: 'soc-q7',
        subjectId: 'social-studies',
        topic: 'Environment',
        question: 'What is the main benefit of afforestation on bare hillsides?',
        options: [
          'It increases soil erosion',
          'Tree roots hold soil together and reduce erosion',
          'It dries up underground water',
          'It blocks sunlight from reaching rivers',
        ],
        correctIndex: 1,
        explanation: 'Planting trees anchors topsoil with roots, slows rainwater runoff, and helps prevent erosion.',
      },
      {
        id: 'soc-q8',
        subjectId: 'social-studies',
        topic: 'Economic Development',
        question: 'Which of these jobs falls under the tertiary (service) sector?',
        options: [
          'Deep-sea fishing',
          'Bauxite mining',
          'Nursing and healthcare delivery',
          'Cassava cultivation',
        ],
        correctIndex: 2,
        explanation: 'Healthcare, banking, education, and transport provide services and belong to the tertiary sector.',
      },
      {
        id: 'soc-q9',
        subjectId: 'social-studies',
        topic: 'Governance & Democracy',
        question: 'At the local level in Ghana, which body coordinates community development in districts and municipalities?',
        options: [
          'Metropolitan, Municipal, and District Assemblies (MMDAs)',
          'The Supreme Court',
          'The Bank of Ghana',
          'The National Sports Authority',
        ],
        correctIndex: 0,
        explanation: 'MMDAs lead decentralized local governance and community development across Ghana.',
      },
      {
        id: 'soc-q10',
        subjectId: 'social-studies',
        topic: 'Citizenship',
        question: 'At what minimum age can a Ghanaian citizen register and vote in national elections?',
        options: ['16 years', '18 years', '21 years', '25 years'],
        correctIndex: 1,
        explanation: 'Under the 1992 Constitution, every Ghanaian citizen of 18 years and above is entitled to vote.',
      },
    ],
  },
];

export function getSubjectById(subjectId: string | undefined): SubjectMeta | undefined {
  return CURRICULUM.find((s) => s.id === subjectId);
}

export function getLessonById(
  subjectId: string | undefined,
  lessonId: string | undefined,
): { subject: SubjectMeta; lesson: Lesson } | undefined {
  const subject = getSubjectById(subjectId);
  if (!subject) return undefined;
  const lesson = subject.lessons.find((l) => l.id === lessonId);
  if (!lesson) return undefined;
  return { subject, lesson };
}

export function getAllLessons(): Lesson[] {
  return CURRICULUM.flatMap((s) => s.lessons);
}
