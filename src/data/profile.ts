// Everything on the page that changes over time lives here.
// Leave an optional field out and the page simply doesn't show it.

const portfolio =
  'https://github.com/xavier-neal/critical-facilities-engineering-portfolio/blob/main';

export const links = {
  email: 'Neal.Xavier02@gmail.com',
  linkedin: 'https://www.linkedin.com/in/xavier-neal/',
  github: 'https://github.com/xavier-neal',
  guide: `${portfolio}/leadership-and-professional-development/LEAD-001-technical-communication-guide/README.md`,
  decks: `${portfolio}/leadership-and-professional-development/LEAD-002-technical-knowledge-sharing/README.md`,
  rounds: `${portfolio}/04-facility-operations/OPS-001/README.md`,
  analysis: `${portfolio}/03-electrical-systems/ELEC-001-electrical-one-line-analysis/README.md`,
  scenario: `${portfolio}/03-electrical-systems/ELEC-001-electrical-one-line-analysis/troubleshooting/TS-001-temporary-chiller-power-loss.md`,
  trainingLog: `${portfolio}/01-technical-development/README.md`,
  resume: '/resume/',
};

// Update this date and the statuses together, from the training log.
export const trainingUpdated = 'December 31, 2026';

export type ModuleStatus = 'Finished' | 'In progress' | 'Not yet';

export const modules: { name: string; status: ModuleStatus }[] = [
  { name: 'Introduction to data centers', status: 'Finished' },
  { name: 'OSHA and NFPA safety', status: 'Finished' },
  { name: '620 · Basic technician and safety skills', status: 'Finished' },
  { name: '621 · Pipes, pumps and valves', status: 'Finished' },
  { name: '622 · Pneumatics and hydraulics', status: 'In progress' },
  { name: 'Basic electricity', status: 'Not yet' },
  { name: 'Sensors, actuators and calibration', status: 'Not yet' },
  { name: 'Pumps and motors', status: 'Not yet' },
  { name: 'Variable frequency drives', status: 'Not yet' },
  { name: 'Electrical distribution', status: 'Not yet' },
  { name: 'PLCs and control logic', status: 'Not yet' },
  { name: 'HVAC and EPA Section\u00a0608', status: 'Not yet' },
  { name: 'Critical cooling', status: 'Not yet' },
  { name: 'Building management systems', status: 'Not yet' },
  { name: 'Maintenance, troubleshooting and procedures', status: 'Not yet' },
  { name: 'Capstone: simulated shift rotation', status: 'Not yet' },
];

export const certificates: {
  tag: string;
  name: string;
  detail: string;
  date?: string;
  href?: string;
}[] = [
  {
    tag: 'OSHA 10',
    name: '10-Hour General Industry',
    detail: '360training',
    date: 'December 7, 2026',
    href: `${portfolio}/02-certifications-and-training/osha-10-general-industry.pdf`,
  },
  {
    tag: 'NFPA 70E',
    name: '2024 electrical safety in the workplace',
    detail: '360training, 4 hours',
    date: 'December 9, 2026',
    href: `${portfolio}/02-certifications-and-training/nfpa-70e-2024.pdf`,
  },
  {
    tag: 'FEMA',
    name: 'Incident command and response',
    detail: 'ICS-100, ICS-200, IS-700 and IS-800',
  },
];

export const jobs: {
  title: string;
  org: string;
  dates?: string;
  summary: string;
}[] = [
  {
    title: 'Banquet director', dates: 'May 2020 - Present',
    org: 'Payne-Corley House, Duluth, GA',
    summary: 'Trained and supervised 70+ employees. Assigned staff across service and food safety duties and resolved problems during high-volume events.',
  },
  {
    title: 'Election Assistant Manager', dates: 'Nov 2024 - Present',
    org: 'Gwinnett County Elections',
    summary: 'Promoted from non-issuing clerk to issuing clerk, then to assistant manager in June 2025. Supervise polling site staff, coordinate setup and closing, and resolve record discrepancies.',
  },
  {
    title: 'Federal grant reviewer', dates: 'Oct 2026 - Present',
    org: 'Health Resources and Services Administration (HRSA), contract',
    summary: 'Evaluated six FY2027 grant applications against weighted federal criteria and documented the evidence behind each assessment.',
  },
  {
    title: 'Communicable disease specialist intern',
    org: 'GNR Public Health',
    dates: 'Mar - May 2025',
    summary: 'Supported services for more than 800 people. Kept confidential case records and documented risks for follow-up.',
  },
  {
    title: 'Water quality researcher',
    org: 'Wexford, Ireland',
    dates: 'May - Jun 2023',
    summary: 'Analyzed environmental data with Irish public health partners and helped map areas at risk of agricultural pollution.',
  },
];

export const degrees = [
  {
    title: 'Master of Public Health',
    org: 'Georgia Southern University',
    dates: 'May 2026, 3.9 GPA',
  },
  {
    title: 'Bachelor of Science in Public Health',
    org: 'Georgia Southern University',
    dates: 'December 2023',
  },
];
