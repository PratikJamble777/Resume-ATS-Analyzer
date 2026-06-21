import PDFDocument from 'pdfkit';

const colors = { ink: '#17243B', muted: '#65758B', teal: '#14B8A6', light: '#E8EEF5', danger: '#E05252' };

function heading(doc, title) {
  doc.moveDown(0.8).font('Helvetica-Bold').fontSize(15).fillColor(colors.ink).text(title).moveDown(0.35);
}
function ensureSpace(doc, height = 100) { if (doc.y + height > doc.page.height - 60) doc.addPage(); }

export function createReport(analysis, meta = {}) {
  const doc = new PDFDocument({ size: 'A4', margin: 52, info: { Title: `ATS Report - ${meta.fileName || 'Resume'}`, Author: 'AI Resume Analyzer' } });
  const buffers = [];
  doc.on('data', (chunk) => buffers.push(chunk));
  const done = new Promise((resolve) => doc.on('end', () => resolve(Buffer.concat(buffers))));
  doc.rect(0, 0, doc.page.width, 132).fill(colors.ink);
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(22).text('AI RESUME ANALYZER', 52, 42);
  doc.font('Helvetica').fontSize(10).fillColor('#B7C4D6').text(meta.fileName || 'Resume assessment', 52, 76);
  doc.font('Helvetica-Bold').fontSize(30).fillColor(colors.teal).text(`${analysis.overallScore}/100`, 400, 45, { align: 'right' });
  doc.fontSize(10).fillColor('#FFFFFF').text(analysis.grade, 400, 82, { align: 'right' });
  doc.y = 160;
  heading(doc, 'Score breakdown');
  for (const score of analysis.sectionScores) {
    ensureSpace(doc, 28);
    doc.font('Helvetica').fontSize(9).fillColor(colors.ink).text(score.label, 52, doc.y, { width: 185 });
    const y = doc.y - 10;
    doc.roundedRect(245, y, 230, 7, 3).fill(colors.light);
    doc.roundedRect(245, y, 230 * (score.score / score.maxScore), 7, 3).fill(colors.teal);
    doc.fillColor(colors.muted).text(`${score.score}/${score.maxScore}`, 485, y - 2, { width: 55, align: 'right' });
    doc.moveDown(0.72);
  }
  heading(doc, 'Strengths');
  doc.font('Helvetica').fontSize(10).fillColor(colors.muted).text(analysis.strengths.length ? analysis.strengths.join('  •  ') : 'Build evidence in the sections below.');
  heading(doc, 'Skills detected');
  doc.font('Helvetica').fontSize(10).fillColor(colors.muted).text(analysis.skills.listed.join(', ') || 'No dedicated skills were detected.');
  if (analysis.jobMatch.provided) {
    heading(doc, `Job match: ${analysis.jobMatch.score}%`);
    doc.fillColor(colors.muted).text(`Matched: ${analysis.jobMatch.matched.join(', ') || 'None detected'}`);
    doc.moveDown(0.3).text(`Missing: ${analysis.jobMatch.missing.join(', ') || 'No known skill gaps detected'}`);
  }
  if (analysis.jobSuggestions?.length) {
    heading(doc, 'Suggested job roles');
    analysis.jobSuggestions.forEach((role) => {
      ensureSpace(doc, 35);
      doc.font('Helvetica-Bold').fontSize(10).fillColor(colors.ink).text(`${role.title} — ${role.confidence}% fit`);
      doc.font('Helvetica').fontSize(9).fillColor(colors.muted).text(`Matched skills: ${role.matchedSkills.join(', ')}`).moveDown(0.3);
    });
  }
  heading(doc, 'Priority recommendations');
  analysis.recommendations.forEach((rec, index) => {
    ensureSpace(doc, 50);
    doc.font('Helvetica-Bold').fontSize(10).fillColor(colors.ink).text(`${index + 1}. ${rec.title}`);
    doc.font('Helvetica').fontSize(9).fillColor(colors.muted).text(rec.detail, { indent: 14 }).moveDown(0.45);
  });
  doc.fontSize(8).fillColor('#94A3B8').text('Generated with a deterministic, rule-based ATS engine. No paid AI API was used.', 52, doc.page.height - 42, { align: 'center' });
  doc.end();
  return done;
}
