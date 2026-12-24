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
    name: 'Calculus (Level 100)',
    shortName: 'Calculus',
    tagline: 'Limits, continuity, derivatives, optimization, and integration.',
    accentColor: 'text-[#14B8A6]',
    badgeBg: 'bg-[#14B8A6]/15 text-[#5EEAD4] border-[#14B8A6]/30',
    lessons: [
      {
        id: 'math-number-bases',
        subjectId: 'mathematics',
        topic: 'Limits & Continuity',
        title: 'Evaluating Limits, Indeterminate Forms & Continuity',
        readMinutes: 5,
        summary:
          'A limit describes the value a function approaches as its input approaches a point. Continuity at x = c requires f(c) to exist, the limit to exist, and both values to be equal.',
        keyPoints: [
          'If direct substitution gives 0/0, factor, rationalize, or simplify before taking the limit.',
          'A two-sided limit exists if and only if the left-hand limit equals the right-hand limit.',
          'Important standard limit: lim(x→0) (sin x)/x = 1 (with x in radians).',
        ],
        example:
          'Find lim(x→3) (x² − 9)/(x − 3). Factor the numerator as (x − 3)(x + 3), cancel (x − 3) for x ≠ 3, and substitute x = 3 to get 6.',
      },
      {
        id: 'math-linear-equations',
        subjectId: 'mathematics',
        topic: 'Differentiation',
        title: 'Power, Product, Quotient & Chain Rules',
        readMinutes: 5,
        summary:
          'The derivative f′(x) gives the instantaneous rate of change of f(x) and the slope of the tangent line at x. Combining basic rules lets you differentiate composite and rational functions.',
        keyPoints: [
          'Power rule: d/dx [xⁿ] = n·xⁿ⁻¹.',
          'Product rule: (fg)′ = f′g + fg′; Quotient rule: (f/g)′ = (f′g − fg′)/g².',
          'Chain rule: d/dx [f(g(x))] = f′(g(x)) · g′(x).',
        ],
        example:
          'Differentiate y = (3x² + 1)⁴ using the chain rule: dy/dx = 4(3x² + 1)³ · (6x) = 24x(3x² + 1)³.',
      },
      {
        id: 'math-geometry-mensuration',
        subjectId: 'mathematics',
        topic: 'Applications of Derivatives',
        title: 'Critical Points, Concavity & Optimization',
        readMinutes: 5,
        summary:
          'First and second derivatives reveal where a function increases, decreases, bends, and attains local or absolute extrema—essential for engineering and economics optimization.',
        keyPoints: [
          'Critical points occur where f′(x) = 0 or f′(x) is undefined.',
          'Second Derivative Test: at a critical point c, f″(c) > 0 indicates a local minimum; f″(c) < 0 indicates a local maximum.',
          'Inflection points occur where concavity changes sign (f″ changes sign).',
        ],
        example:
          'For f(x) = x³ − 3x, f′(x) = 3x² − 3 = 0 gives x = ±1. Since f″(x) = 6x, f″(1) = 6 > 0 (local min) and f″(−1) = −6 < 0 (local max).',
      },
      {
        id: 'math-statistics-probability',
        subjectId: 'mathematics',
        topic: 'Integration',
        title: 'Antiderivatives, u-Substitution & Fundamental Theorem',
        readMinutes: 5,
        summary:
          'Integration reverses differentiation and computes net signed area under a curve. The Fundamental Theorem of Calculus links definite integrals directly to antiderivatives.',
        keyPoints: [
          'Power rule for integrals (n ≠ −1): ∫ xⁿ dx = xⁿ⁺¹/(n + 1) + C.',
          '∫ (1/x) dx = ln|x| + C and ∫ eˣ dx = eˣ + C.',
          'Fundamental Theorem: ∫ₐᵇ f(x) dx = F(b) − F(a), where F′(x) = f(x).',
        ],
        example:
          'Evaluate ∫₀² 3x² dx. An antiderivative is x³. Evaluating from 0 to 2 gives 2³ − 0³ = 8.',
      },
    ],
    questions: [
      {
        id: 'math-q1',
        subjectId: 'mathematics',
        topic: 'Limits & Continuity',
        question: 'Evaluate lim(x→2) (x² − 4) / (x − 2).',
        options: ['0', '2', '4', 'Does not exist'],
        correctIndex: 2,
        explanation: 'Factor x² − 4 = (x − 2)(x + 2). Cancel (x − 2) for x ≠ 2, then substitute x = 2 to get 2 + 2 = 4.',
      },
      {
        id: 'math-q2',
        subjectId: 'mathematics',
        topic: 'Differentiation',
        question: 'Find dy/dx if y = 5x³ − 4x + 7.',
        options: ['15x² − 4', '15x² − 4x', '5x² − 4', '15x³ − 4'],
        correctIndex: 0,
        explanation: 'Applying the power rule term by term: d/dx(5x³) = 15x², d/dx(−4x) = −4, and d/dx(7) = 0.',
      },
      {
        id: 'math-q3',
        subjectId: 'mathematics',
        topic: 'Differentiation',
        question: 'Using the chain rule, what is the derivative of f(x) = (2x + 5)³?',
        options: ['3(2x + 5)²', '6(2x + 5)²', '2(2x + 5)²', '6(2x + 5)³'],
        correctIndex: 1,
        explanation: 'Outer derivative is 3(2x + 5)² and inner derivative d/dx(2x + 5) = 2. Multiplying gives 6(2x + 5)².',
      },
      {
        id: 'math-q4',
        subjectId: 'mathematics',
        topic: 'Differentiation',
        question: 'What is d/dx [x · eˣ]?',
        options: ['eˣ', 'x·eˣ', '(x + 1)eˣ', '(x − 1)eˣ'],
        correctIndex: 2,
        explanation: 'By the product rule: (1)·eˣ + x·eˣ = (x + 1)eˣ.',
      },
      {
        id: 'math-q5',
        subjectId: 'mathematics',
        topic: 'Limits & Continuity',
        question: 'What is lim(x→0) (sin 3x) / x?',
        options: ['0', '1', '3', '1/3'],
        correctIndex: 2,
        explanation: 'Rewrite as 3 · (sin 3x)/(3x). Since lim(u→0) (sin u)/u = 1, the limit is 3 · 1 = 3.',
      },
      {
        id: 'math-q6',
        subjectId: 'mathematics',
        topic: 'Applications of Derivatives',
        question: 'For f(x) = x² − 6x + 10, at which x-value does the function have a local minimum?',
        options: ['x = −3', 'x = 3', 'x = 6', 'x = 10'],
        correctIndex: 1,
        explanation: 'f′(x) = 2x − 6 = 0 gives x = 3. Since f″(x) = 2 > 0, x = 3 is a local minimum.',
      },
      {
        id: 'math-q7',
        subjectId: 'mathematics',
        topic: 'Integration',
        question: 'Evaluate the indefinite integral ∫ (4x³ + 2) dx.',
        options: ['12x² + C', 'x⁴ + 2x + C', '4x⁴ + 2x + C', 'x⁴ + C'],
        correctIndex: 1,
        explanation: '∫ 4x³ dx = 4(x⁴/4) = x⁴ and ∫ 2 dx = 2x, plus the constant of integration C.',
      },
      {
        id: 'math-q8',
        subjectId: 'mathematics',
        topic: 'Integration',
        question: 'Evaluate the definite integral ∫₁³ 2x dx.',
        options: ['4', '6', '8', '10'],
        correctIndex: 2,
        explanation: 'An antiderivative of 2x is x². Evaluating from 1 to 3 gives 3² − 1² = 9 − 1 = 8.',
      },
      {
        id: 'math-q9',
        subjectId: 'mathematics',
        topic: 'Differentiation',
        question: 'Find the derivative of y = ln(x² + 1).',
        options: ['1 / (x² + 1)', '2x / (x² + 1)', '2x·ln(x² + 1)', '(x² + 1) / 2x'],
        correctIndex: 1,
        explanation: 'Using the chain rule for ln(u): u′/u = 2x / (x² + 1).',
      },
      {
        id: 'math-q10',
        subjectId: 'mathematics',
        topic: 'Applications of Derivatives',
        question: 'A curve has equation y = x³ − 3x + 2. What is the slope of the tangent line at x = 2?',
        options: ['4', '6', '9', '12'],
        correctIndex: 2,
        explanation: 'dy/dx = 3x² − 3. At x = 2, the slope is 3(2)² − 3 = 12 − 3 = 9.',
      },
    ],
  },
  {
    id: 'english',
    name: 'Academic Writing (Level 100)',
    shortName: 'Acad. Writing',
    tagline: 'University-level rhetoric, argumentation, citation, and syntax.',
    accentColor: 'text-[#F59E0B]',
    badgeBg: 'bg-[#F59E0B]/15 text-[#FCD34D] border-[#F59E0B]/30',
    lessons: [
      {
        id: 'eng-concord-tenses',
        subjectId: 'english',
        topic: 'Academic Syntax',
        title: 'Complex Concord, Modifiers & Parallelism',
        readMinutes: 5,
        summary:
          'Level 100 academic writing demands grammatical precision across long, multi-clause sentences—eliminating dangling modifiers, faulty parallelism, and agreement errors.',
        keyPoints: [
          'Dangling modifier: an introductory participial phrase must logically modify the subject immediately following the comma.',
          'Parallel structure: items in a series or comparison must share the same grammatical form.',
          'Compound subjects joined by "neither...nor" agree with the noun closer to the verb.',
        ],
        example:
          'Faulty: "Walking into the lecture hall, the projector was broken." Corrected: "Walking into the lecture hall, the students noticed the projector was broken."',
      },
      {
        id: 'eng-comprehension',
        subjectId: 'english',
        topic: 'Critical Reading',
        title: 'Thesis Claims, Evidence & Logical Fallacies',
        readMinutes: 5,
        summary:
          'University essays evaluate claims based on verifiable evidence and sound reasoning rather than emotional appeals or flawed logic.',
        keyPoints: [
          'Ad hominem attacks the speaker rather than addressing the argument.',
          'Straw man misrepresents an opponent\'s position to make it easier to attack.',
          'Post hoc ergo propter hoc assumes that because B followed A, A caused B.',
        ],
        example:
          'Claiming "The new library opened in October and exam scores rose in November, so the building caused higher grades" commits the post hoc fallacy.',
      },
      {
        id: 'eng-essay-letters',
        subjectId: 'english',
        topic: 'Research & Citation',
        title: 'Paraphrasing, Synthesis & Avoiding Plagiarism',
        readMinutes: 5,
        summary:
          'Academic integrity requires crediting every borrowed idea, statistic, or phrasing using a consistent citation style such as APA or MLA.',
        keyPoints: [
          'Patchwriting (changing only a few words of a source) still counts as plagiarism.',
          'Effective paraphrasing restates the source\'s idea in fresh sentence structure and cites the author and year.',
          'Synthesis combines insights from multiple sources to support your own thesis.',
        ],
        example:
          'In APA style, an in-text paraphrase includes the author\'s surname and publication year, e.g., (Mensah, 2024).',
      },
      {
        id: 'eng-literary-devices',
        subjectId: 'english',
        topic: 'Rhetorical Analysis',
        title: 'Ethos, Pathos, Logos & Academic Register',
        readMinutes: 4,
        summary:
          'Rhetorical analysis examines how writers persuade audiences through credibility (ethos), emotion (pathos), and logical reasoning (logos) within an objective register.',
        keyPoints: [
          'Academic register avoids colloquialisms, unsupported generalizations, and conversational fillers.',
          'Hedging language ("suggests", "indicates") shows scholarly caution when interpreting data.',
          'Transitions ("conversely", "consequently") clarify logical relationships between paragraphs.',
        ],
        example:
          'Instead of "This proves everyone hates online quizzes," write "These findings suggest that many first-year students prefer hybrid assessments."',
      },
    ],
    questions: [
      {
        id: 'eng-q1',
        subjectId: 'english',
        topic: 'Academic Syntax',
        question: 'Which sentence avoids a dangling modifier?',
        options: [
          'Having finished the lab report, the computer was shut down.',
          'Having finished the lab report, Kwabena shut down the computer.',
          'Running across campus, the rain soaked my backpack.',
          'To improve her GPA, the library became her second home.',
        ],
        correctIndex: 1,
        explanation: 'Only option B places the person who finished the report ("Kwabena") as the subject immediately after the introductory phrase.',
      },
      {
        id: 'eng-q2',
        subjectId: 'english',
        topic: 'Academic Syntax',
        question: 'Choose the sentence that demonstrates correct parallel structure.',
        options: [
          'The course requires reading journals, writing essays, and to present research.',
          'The course requires reading journals, writing essays, and presenting research.',
          'The course requires that you read journals, writing essays, and research presentations.',
          'The course requires to read journals, writing essays, and presenting research.',
        ],
        correctIndex: 1,
        explanation: 'All three items use the gerund form ("reading", "writing", "presenting"), maintaining strict parallelism.',
      },
      {
        id: 'eng-q3',
        subjectId: 'english',
        topic: 'Critical Reading',
        question: 'Attacking a researcher\'s personal background instead of evaluating their data is an example of:',
        options: ['Appeal to authority', 'Ad hominem fallacy', 'Circular reasoning', 'False dilemma'],
        correctIndex: 1,
        explanation: 'An ad hominem fallacy targets the person making the argument rather than the argument itself.',
      },
      {
        id: 'eng-q4',
        subjectId: 'english',
        topic: 'Research & Citation',
        question: 'Which practice is considered plagiarism even if a citation is included?',
        options: [
          'Quoting a sentence verbatim inside quotation marks with a page number',
          'Summarizing a chapter\'s main argument in your own words with an in-text citation',
          'Copying a paragraph while swapping a few synonyms without quotation marks',
          'Listing all cited sources in a References section',
        ],
        correctIndex: 2,
        explanation: 'Swapping a few words while keeping the original sentence structure ("patchwriting") without quotation marks is plagiarism.',
      },
      {
        id: 'eng-q5',
        subjectId: 'english',
        topic: 'Rhetorical Analysis',
        question: 'In Aristotelian rhetoric, appealing to an audience through statistical evidence and structured reasoning is called:',
        options: ['Ethos', 'Pathos', 'Logos', 'Kairos'],
        correctIndex: 2,
        explanation: 'Logos is the appeal to logic, data, and reasoned evidence; ethos is credibility and pathos is emotion.',
      },
      {
        id: 'eng-q6',
        subjectId: 'english',
        topic: 'Academic Syntax',
        question: 'Select the grammatically correct sentence.',
        options: [
          'The collection of peer-reviewed articles are available online.',
          'The collection of peer-reviewed articles is available online.',
          'Neither the lecturer nor the teaching assistants was notified.',
          'A number of students has submitted their proposals.',
        ],
        correctIndex: 1,
        explanation: 'The head noun of the subject is singular ("collection"), so the singular verb "is" is required.',
      },
      {
        id: 'eng-q7',
        subjectId: 'english',
        topic: 'Rhetorical Analysis',
        question: 'Which transition word best signals a contrast between two scholarly viewpoints?',
        options: ['Furthermore', 'Consequently', 'Conversely', 'Similarly'],
        correctIndex: 2,
        explanation: '"Conversely" introduces an opposing or contrasting idea, whereas the others add, show cause, or compare.',
      },
      {
        id: 'eng-q8',
        subjectId: 'english',
        topic: 'Critical Reading',
        question: 'A strong university thesis statement should be:',
        options: [
          'A broad, indisputable fact',
          'A specific, arguable claim supported by evidence',
          'A personal diary reflection without sources',
          'A question left unanswered',
        ],
        correctIndex: 1,
        explanation: 'An academic thesis makes a focused, debatable claim that the essay defends with analysis and evidence.',
      },
      {
        id: 'eng-q9',
        subjectId: 'english',
        topic: 'Research & Citation',
        question: 'What is the primary purpose of hedging ("The data suggest..." instead of "This proves...") in academic writing?',
        options: [
          'To increase word count unnecessarily',
          'To express appropriate scholarly caution and precision',
          'To hide a lack of references',
          'To make the tone more conversational',
        ],
        correctIndex: 1,
        explanation: 'Hedging accurately reflects the strength of empirical evidence without overstating conclusions.',
      },
      {
        id: 'eng-q10',
        subjectId: 'english',
        topic: 'Critical Reading',
        question: 'Distorting an opponent\'s argument into an extreme version so it is easier to refute is called a:',
        options: ['Straw man fallacy', 'Slippery slope', 'Red herring', 'Hasty generalization'],
        correctIndex: 0,
        explanation: 'The straw man fallacy replaces a real argument with a weaker, distorted caricature before attacking it.',
      },
    ],
  },
  {
    id: 'integrated-science',
    name: 'General Science (Level 100)',
    shortName: 'Gen. Science',
    tagline: 'University 100 physics, chemistry, cellular biology, and thermodynamics.',
    accentColor: 'text-sky-400',
    badgeBg: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    lessons: [
      {
        id: 'sci-matter-mixtures',
        subjectId: 'integrated-science',
        topic: 'General Chemistry',
        title: 'Moles, Stoichiometry & Ideal Gas Law',
        readMinutes: 5,
        summary:
          'Level 100 chemistry quantifies reactions using the mole (6.022 × 10²³ particles) and relates gas pressure, volume, moles, and temperature via PV = nRT.',
        keyPoints: [
          'Moles n = mass (g) ÷ molar mass (g/mol).',
          'The limiting reactant is consumed first and determines the maximum theoretical yield.',
          'Ideal Gas Law: PV = nRT (temperature T must be in Kelvin: K = °C + 273.15).',
        ],
        example:
          'Molar mass of H₂O is 2(1) + 16 = 18 g/mol. Therefore, 36 g of water equals 36 ÷ 18 = 2.0 moles.',
      },
      {
        id: 'sci-cells-respiration',
        subjectId: 'integrated-science',
        topic: 'Cell & Molecular Biology',
        title: 'Enzyme Kinetics, Membranes & ATP Synthesis',
        readMinutes: 5,
        summary:
          'Biological membranes are selectively permeable phospholipid bilayers. Enzymes lower activation energy without shifting the overall free-energy change of a reaction.',
        keyPoints: [
          'Competitive inhibitors bind the active site and can be overcome by increasing substrate concentration.',
          'Active transport moves solutes against their concentration gradient using ATP.',
          'Oxidative phosphorylation in the inner mitochondrial membrane generates most cellular ATP.',
        ],
        example:
          'At extreme pH or high temperature, hydrogen bonds break and an enzyme denatures, losing its three-dimensional active site.',
      },
      {
        id: 'sci-energy-electricity',
        subjectId: 'integrated-science',
        topic: 'Classical Mechanics & Circuits',
        title: 'Newton\'s Laws, Work-Energy & Ohm\'s Law',
        readMinutes: 5,
        summary:
          'Mechanics connects force, mass, and acceleration (F = ma) with energy conservation, while DC circuit analysis applies Ohm\'s Law (V = IR) and power (P = IV).',
        keyPoints: [
          'Kinetic energy KE = ½mv²; gravitational potential energy PE = mgh.',
          'In series circuits, total resistance R_eq = R₁ + R₂; in parallel, 1/R_eq = 1/R₁ + 1/R₂.',
          'Electrical power P = IV = I²R = V²/R (measured in watts).',
        ],
        example:
          'A 12 V battery connected across a 4 Ω resistor drives a current I = 12/4 = 3 A and dissipates P = 12 × 3 = 36 W.',
      },
      {
        id: 'sci-soil-ecology',
        subjectId: 'integrated-science',
        topic: 'Thermodynamics & Equilibrium',
        title: 'First & Second Laws and Le Chatelier\'s Principle',
        readMinutes: 4,
        summary:
          'Thermodynamics governs energy conservation and entropy, while chemical equilibrium responds predictably to shifts in concentration, pressure, or temperature.',
        keyPoints: [
          'First Law: ΔU = Q − W (energy is conserved).',
          'Second Law: total entropy of an isolated system never decreases for spontaneous processes.',
          'Le Chatelier\'s Principle: a system at equilibrium shifts to oppose an applied stress.',
        ],
        example:
          'In an exothermic equilibrium reaction, raising the temperature shifts equilibrium toward the reactants.',
      },
    ],
    questions: [
      {
        id: 'sci-q1',
        subjectId: 'integrated-science',
        topic: 'General Chemistry',
        question: 'How many moles are in 88 g of carbon dioxide (CO₂, molar mass = 44 g/mol)?',
        options: ['0.5 mol', '1.0 mol', '2.0 mol', '4.0 mol'],
        correctIndex: 2,
        explanation: 'n = mass / molar mass = 88 g / 44 g/mol = 2.0 mol.',
      },
      {
        id: 'sci-q2',
        subjectId: 'integrated-science',
        topic: 'Cell & Molecular Biology',
        question: 'How does an enzyme accelerate a biochemical reaction?',
        options: [
          'By increasing the temperature of the cell',
          'By lowering the activation energy barrier',
          'By changing the equilibrium constant K_eq',
          'By being permanently consumed in the reaction',
        ],
        correctIndex: 1,
        explanation: 'Enzymes stabilize the transition state and lower activation energy without altering ΔG or equilibrium.',
      },
      {
        id: 'sci-q3',
        subjectId: 'integrated-science',
        topic: 'Classical Mechanics & Circuits',
        question: 'Two 6 Ω resistors are connected in parallel across a 12 V source. What is the equivalent resistance?',
        options: ['12 Ω', '6 Ω', '3 Ω', '1.5 Ω'],
        correctIndex: 2,
        explanation: '1/R_eq = 1/6 + 1/6 = 2/6 = 1/3, so R_eq = 3 Ω.',
      },
      {
        id: 'sci-q4',
        subjectId: 'integrated-science',
        topic: 'General Chemistry',
        question: 'In the Ideal Gas Law (PV = nRT), if temperature is doubled in Kelvin at constant volume and moles, what happens to pressure?',
        options: ['It halves', 'It stays constant', 'It doubles', 'It quadruples'],
        correctIndex: 2,
        explanation: 'Pressure is directly proportional to absolute temperature (T in Kelvin) when V and n are constant.',
      },
      {
        id: 'sci-q5',
        subjectId: 'integrated-science',
        topic: 'Cell & Molecular Biology',
        question: 'Which process moves ions across a plasma membrane from low concentration to high concentration?',
        options: ['Simple diffusion', 'Osmosis', 'Facilitated diffusion', 'Active transport'],
        correctIndex: 3,
        explanation: 'Moving solutes against their concentration gradient requires energy (ATP) via active transport.',
      },
      {
        id: 'sci-q6',
        subjectId: 'integrated-science',
        topic: 'Classical Mechanics & Circuits',
        question: 'A 2 kg object accelerates from rest to 6 m/s. What is its final kinetic energy?',
        options: ['6 J', '12 J', '36 J', '72 J'],
        correctIndex: 2,
        explanation: 'KE = ½mv² = ½(2)(6²) = 36 J.',
      },
      {
        id: 'sci-q7',
        subjectId: 'integrated-science',
        topic: 'Thermodynamics & Equilibrium',
        question: 'For an endothermic reaction (ΔH > 0) at equilibrium, increasing the temperature will:',
        options: [
          'Shift equilibrium toward the products',
          'Shift equilibrium toward the reactants',
          'Have no effect on equilibrium',
          'Reduce the rate constant k to zero',
        ],
        correctIndex: 0,
        explanation: 'Heat acts like a reactant in an endothermic process; adding heat shifts equilibrium forward toward products.',
      },
      {
        id: 'sci-q8',
        subjectId: 'integrated-science',
        topic: 'General Chemistry',
        question: 'What is the pH of a 0.001 M (10⁻³ M) aqueous solution of HCl, a strong monoprotic acid?',
        options: ['1', '3', '7', '11'],
        correctIndex: 1,
        explanation: 'pH = −log₁₀[H⁺] = −log₁₀(10⁻³) = 3.',
      },
      {
        id: 'sci-q9',
        subjectId: 'integrated-science',
        topic: 'Cell & Molecular Biology',
        question: 'What happens to a competitive inhibitor\'s effect when substrate concentration is made very high?',
        options: [
          'Inhibition becomes permanent',
          'Substrate outcompetes the inhibitor, restoring V_max',
          'The enzyme denatures immediately',
          'Km decreases to zero',
        ],
        correctIndex: 1,
        explanation: 'Competitive inhibitors bind the active site reversibly, so high substrate concentration can outcompete them.',
      },
      {
        id: 'sci-q10',
        subjectId: 'integrated-science',
        topic: 'Thermodynamics & Equilibrium',
        question: 'Which thermodynamic quantity measures the dispersal of energy (disorder) in a system?',
        options: ['Enthalpy (H)', 'Entropy (S)', 'Voltage (V)', 'Momentum (p)'],
        correctIndex: 1,
        explanation: 'Entropy (S) quantifies energy dispersal/microstates; spontaneous isolated processes increase total entropy.',
      },
    ],
  },
  {
    id: 'social-studies',
    name: 'African & Dev. Studies (Level 100)',
    shortName: 'Dev. Studies',
    tagline: 'University 100 governance, macroeconomics, African history, and policy.',
    accentColor: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    lessons: [
      {
        id: 'soc-constitution-governance',
        subjectId: 'social-studies',
        topic: 'Constitutional Governance',
        title: 'Constitutionalism, Judicial Review & Decentralization',
        readMinutes: 5,
        summary:
          'Constitutionalism limits state power through entrenched rights, independent courts, and decentralized local governance under Ghana\'s 1992 Constitution.',
        keyPoints: [
          'Rule of law means both citizens and state officials are subject to the same publicly known laws.',
          'Judicial review empowers the Supreme Court to strike down legislation that violates the Constitution.',
          'Fiscal decentralization transfers resources to MMDAs to improve local service delivery.',
        ],
        example:
          'When Parliament passes a bill, it requires presidential assent, and citizens may challenge its constitutionality before the Supreme Court.',
      },
      {
        id: 'soc-citizenship-rights',
        subjectId: 'social-studies',
        topic: 'Political Economy',
        title: 'Gross Domestic Product, Inflation & Monetary Policy',
        readMinutes: 5,
        summary:
          'Macroeconomics evaluates national output (GDP), price stability, and employment. Central banks manage inflation primarily through policy interest rates.',
        keyPoints: [
          'Real GDP adjusts nominal GDP for inflation to measure true changes in output.',
          'Demand-pull inflation occurs when aggregate demand outpaces productive capacity.',
          'The Bank of Ghana uses the Monetary Policy Rate to anchor inflation expectations.',
        ],
        example:
          'If nominal GDP grows by 8% while inflation is 5%, real GDP growth is approximately 3%.',
      },
      {
        id: 'soc-environment-resources',
        subjectId: 'social-studies',
        topic: 'Sustainable Development',
        title: 'Natural Resource Governance & Climate Policy',
        readMinutes: 4,
        summary:
          'Resource-rich economies face the "resource curse" unless revenues from gold, cocoa, and oil are transparently invested in human capital and environmental protection.',
        keyPoints: [
          'Externalities occur when economic activities impose unpriced costs (like river pollution) on third parties.',
          'Sovereign wealth funds help stabilize budgets against commodity price volatility.',
          'Environmental Impact Assessments (EIAs) evaluate ecological risks before major projects begin.',
        ],
        example:
          'Polluting a shared river imposes a negative externality on downstream farming communities and municipal water utilities.',
      },
      {
        id: 'soc-economy-trade',
        subjectId: 'social-studies',
        topic: 'Regional Integration',
        title: 'ECOWAS, AfCFTA & Structural Transformation',
        readMinutes: 5,
        summary:
          'Regional trade agreements like the African Continental Free Trade Area (AfCFTA) aim to expand intra-African trade, reduce tariffs, and build industrial value chains.',
        keyPoints: [
          'Comparative advantage explains why specialization and trade can raise total output.',
          'Value addition shifts exports from raw commodities toward processed goods.',
          'The AfCFTA Secretariat is hosted in Accra, Ghana.',
        ],
        example:
          'Removing non-tariff barriers at West African borders reduces transport delays and lowers food prices across regional markets.',
      },
    ],
    questions: [
      {
        id: 'soc-q1',
        subjectId: 'social-studies',
        topic: 'Constitutional Governance',
        question: 'Which legal principle holds that the Supreme Court can invalidate laws that conflict with the Constitution?',
        options: ['Parliamentary supremacy', 'Judicial review', 'Executive privilege', 'Sovereign immunity'],
        correctIndex: 1,
        explanation: 'Judicial review allows the judiciary to examine legislative and executive actions for constitutionality.',
      },
      {
        id: 'soc-q2',
        subjectId: 'social-studies',
        topic: 'Political Economy',
        question: 'Why do economists prefer Real GDP over Nominal GDP when comparing output across different years?',
        options: [
          'Real GDP excludes all service-sector output',
          'Real GDP removes the distorting effect of price inflation',
          'Real GDP only counts government spending',
          'Nominal GDP is always smaller than Real GDP',
        ],
        correctIndex: 1,
        explanation: 'Real GDP uses constant base-year prices so changes reflect actual volume of goods and services rather than inflation.',
      },
      {
        id: 'soc-q3',
        subjectId: 'social-studies',
        topic: 'Sustainable Development',
        question: 'In economics, water pollution caused by an upstream factory that harms downstream fishers is an example of a:',
        options: ['Public good', 'Negative externality', 'Comparative advantage', 'Fiscal surplus'],
        correctIndex: 1,
        explanation: 'A negative externality is an uncompensated cost imposed on a third party outside the market transaction.',
      },
      {
        id: 'soc-q4',
        subjectId: 'social-studies',
        topic: 'Regional Integration',
        question: 'Which city hosts the Secretariat of the African Continental Free Trade Area (AfCFTA)?',
        options: ['Nairobi', 'Addis Ababa', 'Accra', 'Abuja'],
        correctIndex: 2,
        explanation: 'The AfCFTA Secretariat is headquartered in Accra, Ghana.',
      },
      {
        id: 'soc-q5',
        subjectId: 'social-studies',
        topic: 'Political Economy',
        question: 'When a central bank raises its policy interest rate to curb rising inflation, this is an example of:',
        options: [
          'Expansionary fiscal policy',
          'Contractionary monetary policy',
          'Protectionist trade policy',
          'Price ceiling regulation',
        ],
        correctIndex: 1,
        explanation: 'Higher interest rates reduce borrowing and aggregate demand, which is contractionary monetary policy.',
      },
      {
        id: 'soc-q6',
        subjectId: 'social-studies',
        topic: 'Sustainable Development',
        question: 'What does the "resource curse" hypothesis describe in development economics?',
        options: [
          'Countries without minerals cannot grow economically',
          'Resource-abundant countries often experience slower growth due to weak institutions and volatility',
          'Agriculture always outpaces manufacturing in GDP share',
          'Renewable energy is more expensive than coal everywhere',
        ],
        correctIndex: 1,
        explanation: 'The resource curse refers to paradoxes where heavy reliance on raw commodity rents weakens diversification and governance.',
      },
      {
        id: 'soc-q7',
        subjectId: 'social-studies',
        topic: 'Constitutional Governance',
        question: 'What is the main objective of administrative and fiscal decentralization to MMDAs?',
        options: [
          'To eliminate local elections',
          'To bring decision-making and public services closer to local communities',
          'To centralize all tax collection in one ministry',
          'To replace the 1992 Constitution',
        ],
        correctIndex: 1,
        explanation: 'Decentralization empowers local assemblies to respond to community priorities efficiently.',
      },
      {
        id: 'soc-q8',
        subjectId: 'social-studies',
        topic: 'Regional Integration',
        question: 'What is the primary goal of industrial "value addition" in an export-oriented economy?',
        options: [
          'Exporting only unprocessed raw materials',
          'Processing raw commodities locally to capture higher earnings and skilled jobs',
          'Eliminating domestic manufacturing',
          'Increasing import tariffs on raw inputs',
        ],
        correctIndex: 1,
        explanation: 'Processing raw goods into finished or semi-finished products retains more economic value and creates jobs domestically.',
      },
      {
        id: 'soc-q9',
        subjectId: 'social-studies',
        topic: 'Constitutional Governance',
        question: 'Which core democratic principle requires that government officials are bound by the same laws as ordinary citizens?',
        options: ['The rule of law', 'Unicameralism', 'Mercantilism', 'Proportional representation'],
        correctIndex: 0,
        explanation: 'The rule of law ensures legal equality and prevents arbitrary exercise of state power.',
      },
      {
        id: 'soc-q10',
        subjectId: 'social-studies',
        topic: 'Sustainable Development',
        question: 'Why are Environmental Impact Assessments (EIAs) required before major industrial or mining projects?',
        options: [
          'To guarantee maximum short-term profit',
          'To identify, mitigate, and manage ecological and social risks beforehand',
          'To replace financial audits',
          'To exempt companies from environmental laws',
        ],
        correctIndex: 1,
        explanation: 'EIAs evaluate potential environmental and community impacts before approval so harms can be prevented or mitigated.',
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
