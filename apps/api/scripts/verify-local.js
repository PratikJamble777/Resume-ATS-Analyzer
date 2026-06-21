import { app } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

const server = app.listen(0, '127.0.0.1');
await new Promise((resolve) => server.once('listening', resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}/api`;
try {
  const health = await fetch(`${base}/health`);
  if (!health.ok) throw new Error(`Health check failed: ${health.status}`);
  await prisma.$queryRaw`SELECT 1`;
  const form = new FormData();
  form.append('resume', new Blob([`Alex Morgan\nalex@example.com\n+1 555 123 4567\n\nSUMMARY\nSoftware engineer building reliable products.\n\nSKILLS\nReact, Node.js, MySQL\n\nPROJECTS\nPortfolio Platform\nDeveloped a React and Node.js application serving 500+ users.\n\nEDUCATION\nBachelor of Technology, State University`], { type: 'text/plain' }), 'resume.txt');
  const guestResponse = await fetch(`${base}/analyses/guest`, { method: 'POST', body: form });
  if (!guestResponse.ok) throw new Error(`Guest analysis failed: ${guestResponse.status} ${await guestResponse.text()}`);
  const guest = (await guestResponse.json()).analysis;
  if (!guest.guest || typeof guest.overallScore !== 'number') throw new Error('Guest analysis response was incomplete');
  const report = await fetch(`${base}/analyses/guest/report`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ analysis: guest, fileName: guest.fileName }) });
  if (!report.ok || !(report.headers.get('content-type') || '').includes('application/pdf')) throw new Error('Guest PDF report failed');
  console.log('Health, MySQL connectivity, guest analysis, and guest PDF report verified.');
} finally {
  await prisma.$disconnect();
  await new Promise((resolve) => server.close(resolve));
}
