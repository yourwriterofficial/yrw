// Starting points for the invoice maker: one per kind of work we sell. Each fills the scope,
// schedule, exclusions and payment split, and every field stays editable afterwards.

export type InvoicePreset = {
  id: string;
  label: string;
  title: string;
  deliverables: Array<{ category: string; items: string[] }>;
  additional: string[];
  exclusions: string[];
  timeline: Array<{ weeks: string; phase: string; deliverables: string }>;
  milestones: Array<{ name: string; percentage: number; trigger: string }>;
  terms: string[];
};

const SPLIT_3 = [
  { name: 'Deposit', percentage: 40, trigger: 'Before work starts' },
  { name: 'Progress payment', percentage: 30, trigger: 'When the draft or first build is delivered' },
  { name: 'Final payment', percentage: 30, trigger: 'Before final files are released' },
];
const SPLIT_2 = [
  { name: 'Deposit', percentage: 50, trigger: 'Before work starts' },
  { name: 'Final payment', percentage: 50, trigger: 'Before final files are released' },
];

export const INVOICE_PRESETS: InvoicePreset[] = [
  {
    id: 'website',
    label: 'Website',
    title: 'Website design and build',
    deliverables: [
      { category: 'Design', items: ['Page layouts for desktop and mobile', 'Brand colours and typography', 'Up to 2 rounds of revisions'] },
      { category: 'Build', items: ['Responsive pages', 'Contact form with email delivery', 'Basic search-engine setup', 'Hosting and domain connection'] },
    ],
    additional: ['Launch checklist', '30 days of fixes after launch'],
    exclusions: ['Domain and hosting fees', 'Copywriting and photography unless listed', 'Features not listed above'],
    timeline: [
      { weeks: 'Week 1', phase: 'Design', deliverables: 'Layouts for review' },
      { weeks: 'Weeks 2-3', phase: 'Build', deliverables: 'Working site on a test link' },
      { weeks: 'Week 4', phase: 'Launch', deliverables: 'Live site and handover' },
    ],
    milestones: SPLIT_3,
    terms: ['Payments are in Nigerian Naira.', 'Work starts when the deposit is received.', 'Source files and ownership transfer on final payment.'],
  },
  {
    id: 'webapp',
    label: 'Web app / software',
    title: 'Custom web application',
    deliverables: [
      { category: 'Product', items: ['Agreed feature list', 'User accounts and admin area', 'Database and secure API', 'Responsive interface'] },
      { category: 'Delivery', items: ['Deployed live version', 'Source code in your repository', 'Short handover guide'] },
    ],
    additional: ['60 days of bug fixes after launch'],
    exclusions: ['Third-party service fees', 'Native mobile apps', 'Features outside the agreed list'],
    timeline: [
      { weeks: 'Week 1', phase: 'Scope and design', deliverables: 'Feature list and screens signed off' },
      { weeks: 'Weeks 2-6', phase: 'Build', deliverables: 'Weekly demos' },
      { weeks: 'Weeks 7-8', phase: 'Test and launch', deliverables: 'Live product and handover' },
    ],
    milestones: SPLIT_3,
    terms: ['Payments are in Nigerian Naira.', 'Changes to the agreed scope are quoted separately.', 'Full ownership of the code transfers on final payment.'],
  },
  {
    id: 'research',
    label: 'Research / dissertation',
    title: 'Research project support',
    deliverables: [
      { category: 'Writing', items: ['Original text written to your brief', 'Referencing in the required style', 'Plagiarism report on request'] },
      { category: 'Review', items: ['One round of revisions on supervisor feedback'] },
    ],
    additional: ['Formatting to your institution guide'],
    exclusions: ['Data collection in the field', 'Grade or outcome guarantees'],
    timeline: [
      { weeks: 'Week 1', phase: 'Outline', deliverables: 'Structure and sources agreed' },
      { weeks: 'Weeks 2-4', phase: 'Drafting', deliverables: 'Chapters delivered in turn' },
      { weeks: 'Week 5', phase: 'Revision', deliverables: 'Final version' },
    ],
    milestones: SPLIT_3,
    terms: ['Payments are in Nigerian Naira.', 'Deadlines depend on timely feedback and materials.'],
  },
  {
    id: 'stats',
    label: 'Statistics / data analysis',
    title: 'Statistical analysis',
    deliverables: [
      { category: 'Analysis', items: ['Data cleaning and checks', 'Tests suited to your design', 'Tables and charts ready to paste'] },
      { category: 'Report', items: ['Results written in plain language and APA style', 'Output files for your records'] },
    ],
    additional: ['One short call to explain the results'],
    exclusions: ['Data collection', 'Re-analysis after the data changes'],
    timeline: [
      { weeks: 'Days 1-2', phase: 'Review data', deliverables: 'Questions and cleaning notes' },
      { weeks: 'Days 3-5', phase: 'Analysis and report', deliverables: 'Results and write-up' },
    ],
    milestones: SPLIT_2,
    terms: ['Payments are in Nigerian Naira.', 'Raw data is kept private and deleted on request.'],
  },
  {
    id: 'cv',
    label: 'CV / career documents',
    title: 'Professional CV package',
    deliverables: [
      { category: 'Documents', items: ['Designed CV (PDF and editable file)', 'Tailored cover letter', 'LinkedIn headline and summary'] },
    ],
    additional: ['One round of changes within 7 days'],
    exclusions: ['Job placement', 'Additional role-specific versions unless listed'],
    timeline: [
      { weeks: 'Day 1', phase: 'Brief', deliverables: 'Short interview or form' },
      { weeks: 'Days 2-3', phase: 'Delivery', deliverables: 'Finished documents' },
    ],
    milestones: SPLIT_2,
    terms: ['Payments are in Nigerian Naira.', 'Work starts when the deposit is received.'],
  },
  {
    id: 'custom',
    label: 'Other work',
    title: '',
    deliverables: [{ category: 'Scope', items: ['Describe the work'] }],
    additional: [],
    exclusions: [],
    timeline: [{ weeks: 'Week 1', phase: 'Start', deliverables: 'Describe the output' }],
    milestones: SPLIT_2,
    terms: ['Payments are in Nigerian Naira.'],
  },
];
