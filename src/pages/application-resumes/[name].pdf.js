import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// Publish only the six public application PDFs. Keep the general résumé as the default.
export function getStaticPaths() {
  return ['AWS', 'Google', 'Meta', 'SpaceX', 'Microsoft', 'Equinix'].map(company => ({
    params: { name: 'Xavier_Neal_' + company },
  }));
}

export async function GET({ params }) {
  const pdf = await readFile(join(process.cwd(), 'application-resumes', params.name + '.pdf'));
  return new Response(pdf, { headers: { 'Content-Type': 'application/pdf' } });
}
