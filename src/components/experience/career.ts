// Where the timeline's jobs stand and what each one used. Same order as `experience.jobs`, newest first.
import { careerSpans } from '../../content/career';

const at = (month: string, later: number) => {
  const [year, number] = month.split('-').map(Number);
  return year + (number - 1 + later) / 12;
};
/** The timeline's first year. */
export const FIRST = 2015;
/** Today, and each job's start and end, as years with a fraction such as 2023.25. Call it from a page, not on load: while
 * Cloudflare's runtime loads a file its clock reads 1970. */
export function timeline() {
  const today = new Date();
  const now = today.getUTCFullYear() + (today.getUTCMonth() + today.getUTCDate() / 31) / 12;
  const spans = careerSpans.map(({ start, end }) => ({ from: at(start, 0), to: end ? at(end, 1) : now }));
  return { now, spans };
}

/** The skills on the page that Tiago used in each job, in the same order as `experience.jobs`. */
export const tools: string[][] = [
  ['.NET', 'TypeScript', 'SQL Server', 'MongoDB', 'Claude'],
  [
    'Node.js',
    'TypeScript',
    '.NET',
    'Drizzle',
    'Prisma',
    'PostgreSQL',
    'AWS',
    'Terraform',
    'OpenAI',
    'Azure OpenAI',
    'Rekognition',
    'Textract',
    'Azure Document Intelligence',
  ],
  ['Node.js', 'TypeScript', 'React', 'DigitalOcean'],
  ['.NET', 'Node.js', 'TypeScript', 'React', 'PostgreSQL', 'AWS'],
  ['C#', 'SQL Server', 'PostgreSQL'],
];
