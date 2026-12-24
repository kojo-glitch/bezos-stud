import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Atom,
  BookOpen,
  Brain,
  Calculator,
  FlaskConical,
  Globe,
  HelpCircle,
  Landmark,
  Search,
  TrendingUp,
  Upload,
} from 'lucide-react';

export interface SubjectItem {
  id: string;
  name: string;
  description: string;
  topics: string[];
  color: string;
  iconBg: string;
  icon: React.ComponentType<{ className?: string }>;
  sampleQuizText: string;
}

export const SUBJECTS: SubjectItem[] = [
  {
    id: 'biology',
    name: 'Biology',
    description: 'Cell biology, genetics, cellular respiration, and human physiology.',
    topics: ['Glycolysis', 'Mitochondria', 'DNA Replication', 'Homeostasis'],
    color: 'border-emerald-200 hover:border-emerald-400',
    iconBg: 'bg-emerald-50 text-emerald-600',
    icon: Brain,
    sampleQuizText:
      'Cellular respiration converts biochemical energy from glucose into adenosine triphosphate, commonly called ATP. Glycolysis occurs in the cytoplasm and breaks glucose into pyruvate, generating NADH without requiring oxygen. Inside the mitochondria, the citric acid cycle oxidizes pyruvate derivatives into carbon dioxide while generating electron carriers. Oxidative phosphorylation uses the electron transport chain and ATP synthase along the inner membrane to produce the majority of cellular ATP. Oxygen acts as the final electron acceptor, whereas fermentation regenerates NAD+ under anaerobic conditions. Enzymes, temperature, and homeostasis carefully regulate metabolic rates in living organisms.',
  },
  {
    id: 'computer-science',
    name: 'Computer Science',
    description: 'Algorithms, data structures, networking, and operating systems.',
    topics: ['Big-O Notation', 'Hash Tables', 'Concurrency', 'SQL & RLS'],
    color: 'border-indigo-200 hover:border-indigo-400',
    iconBg: 'bg-indigo-50 text-indigo-600',
    icon: Atom,
    sampleQuizText:
      'Algorithms describe step-by-step computational procedures for solving problems efficiently across different input sizes. Data structures such as arrays, linked lists, trees, and hash tables organize information in memory for fast lookup and modification. Big-O notation characterizes asymptotic time complexity, distinguishing constant operations from logarithmic binary search and quadratic sorting algorithms. Operating systems coordinate memory management, process scheduling, and concurrency controls to prevent deadlocks and race conditions. Relational databases enforce integrity using indexes, foreign keys, transactions, and Row Level Security policies to protect user records. Modern networks rely on HTTP, TLS encryption, and DNS resolution to transfer requests reliably between clients and servers.',
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    description: 'Calculus, linear algebra, probability, and discrete math.',
    topics: ['Derivatives', 'Integrals', 'Matrices', 'Probability'],
    color: 'border-sky-200 hover:border-sky-400',
    iconBg: 'bg-sky-50 text-sky-600',
    icon: Calculator,
    sampleQuizText:
      'Calculus examines continuous change through derivatives and definite integrals linked by the fundamental theorem. The derivative measures the instantaneous rate of change of a function and equals the slope of its tangent line. Integration accumulates quantities over intervals to compute area, displacement, and total growth. Linear algebra studies vectors, matrices, eigenvalues, and linear transformations that power machine learning and computer graphics. Probability theory quantifies uncertainty using random variables, conditional independence, and Bayes theorem. Discrete mathematics supplies logic, combinatorics, and graph theory for analyzing networks and computational proofs.',
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    description: 'Atomic structure, chemical bonding, thermodynamics, and kinetics.',
    topics: ['Covalent Bonds', 'Stoichiometry', 'Equilibrium', 'Acids & Bases'],
    color: 'border-violet-200 hover:border-violet-400',
    iconBg: 'bg-violet-50 text-violet-600',
    icon: FlaskConical,
    sampleQuizText:
      'Atoms consist of protons and neutrons in a dense nucleus surrounded by quantized electron orbitals. Chemical bonding occurs through ionic transfer or covalent sharing of valence electrons to achieve stable configurations. Stoichiometry applies conservation of mass to balance equations and relate reactant moles to product yields. Thermodynamics compares enthalpy, entropy, and Gibbs free energy to determine whether reactions occur spontaneously. Chemical equilibrium balances forward and reverse reaction rates, shifting according to Le Chatelier principle when conditions change. Catalysts accelerate kinetics by lowering activation energy without being consumed in the overall reaction.',
  },
  {
    id: 'economics',
    name: 'Economics',
    description: 'Microeconomics, macroeconomics, markets, and monetary policy.',
    topics: ['Supply & Demand', 'Elasticity', 'Inflation', 'Fiscal Policy'],
    color: 'border-amber-200 hover:border-amber-400',
    iconBg: 'bg-amber-50 text-amber-600',
    icon: TrendingUp,
    sampleQuizText:
      'Economics analyzes how societies allocate scarce resources among competing choices and incentives. In microeconomics, supply and demand interact to establish equilibrium prices and quantities inside competitive markets. Price elasticity measures how sharply consumers and producers respond to changes in market price or income. Macroeconomics evaluates aggregate indicators including gross domestic product, unemployment rates, and inflation over business cycles. Central banks conduct monetary policy using interest rates to stabilize prices and encourage sustainable employment. Governments adjust fiscal policy through taxation and public spending to address market failures and long-term productivity.',
  },
  {
    id: 'history',
    name: 'World History',
    description: 'Ancient civilizations, revolutions, diplomacy, and modern eras.',
    topics: ['Renaissance', 'Industrial Era', 'Trade Routes', 'Modern History'],
    color: 'border-rose-200 hover:border-rose-400',
    iconBg: 'bg-rose-50 text-rose-600',
    icon: Landmark,
    sampleQuizText:
      'Trade routes such as the Silk Road connected ancient empires across Asia, Europe, and Africa, exchanging goods, technology, and ideas. The printing press accelerated the Renaissance by lowering the cost of books and spreading scientific literacy rapidly across continents. During the Industrial Revolution, steam power, mechanization, and urbanization reshaped labor systems and global manufacturing capacity. Political revolutions introduced constitutional governance, representative institutions, and codified debates over individual citizenship rights. Throughout the twentieth century, international diplomacy and institutions emerged to mediate conflicts and coordinate economic reconstruction. Historians interpret primary sources carefully to understand causation, continuity, and competing perspectives across eras.',
  },
  {
    id: 'geography',
    name: 'Earth & Climate',
    description: 'Plate tectonics, ecosystems, weather systems, and sustainability.',
    topics: ['Tectonics', 'Atmosphere', 'Water Cycle', 'Biodiversity'],
    color: 'border-teal-200 hover:border-teal-400',
    iconBg: 'bg-teal-50 text-teal-600',
    icon: Globe,
    sampleQuizText:
      'Plate tectonics explains how Earth lithosphere breaks into moving plates responsible for earthquakes, volcanoes, and mountain ranges. The atmosphere regulates surface temperatures through greenhouse gases that trap outgoing infrared radiation from the planet. The hydrological water cycle moves moisture continuously via evaporation, condensation, precipitation, and groundwater runoff. Ocean currents redistribute thermal energy globally and strongly influence regional climate patterns and coastal ecosystems. Biodiversity strengthens ecosystem resilience by sustaining pollination, nutrient cycling, and natural habitat stability. Renewable energy transitions reduce carbon emissions while supporting sustainable agriculture and conservation planning.',
  },
  {
    id: 'literature',
    name: 'Literature',
    description: 'Literary devices, narrative structure, rhetoric, and close reading.',
    topics: ['Metaphor', 'Rhetoric', 'Narrative Arc', 'Themes'],
    color: 'border-slate-200 hover:border-slate-400',
    iconBg: 'bg-slate-100 text-slate-700',
    icon: BookOpen,
    sampleQuizText:
      'Close reading examines how diction, syntax, and imagery work together to construct meaning inside a literary passage. Metaphor and symbolism layer abstract themes onto concrete objects, deepening emotional resonance across chapters. Narrative perspective shapes reliability because first-person narrators filter events through personal bias and memory. Rhetoric balances ethos, pathos, and logos to build persuasive arguments tailored to specific audiences. Dramatic conflict drives plot progression toward a climax and resolution that illuminates character transformation. Historical context helps readers evaluate how authors respond to social norms, philosophical currents, and cultural change.',
  },
];

export const SubjectsPage: React.FC = () => {
  const [query, setQuery] = useState('');

  const filtered = SUBJECTS.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.topics.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Subjects
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pick a subject to jump into a quick 10-question practice quiz or upload your own PDF notes.
          </p>
        </div>
        <Link
          to="/upload"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          <Upload className="h-4 w-4" />
          Upload Custom PDF
        </Link>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search subjects or topics (e.g. Calculus, SQL)..."
          className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      {/* Subject Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-card">
          <p className="text-sm font-semibold text-slate-700">
            No subjects matched "{query}".
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-3 text-xs font-semibold text-brand-600 hover:underline"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((subject) => {
            const Icon = subject.icon;
            return (
              <div
                key={subject.id}
                className={`flex flex-col justify-between rounded-3xl border bg-white p-6 shadow-card transition hover:shadow-card-hover ${subject.color}`}
              >
                <div>
                  <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${subject.iconBg}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{subject.name}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {subject.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {subject.topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4">
                  <Link
                    to={`/quiz?subject=${subject.id}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    Practice Quiz
                  </Link>
                  <Link
                    to="/upload"
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Add PDF
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
