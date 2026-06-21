import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeResume } from '../src/engine/analyzer.js';
import { createReport } from '../src/services/report.js';

const strongResume = `
Alex Morgan
alex@example.com | +1 555 123 4567 | New York, NY
linkedin.com/in/alexmorgan | github.com/alexmorgan

PROFESSIONAL SUMMARY
Full-stack engineer with four years of experience delivering reliable web platforms and improving product performance for growing teams.

SKILLS
JavaScript, TypeScript, React, Node.js, Express.js, PostgreSQL, AWS, Docker

EXPERIENCE
Software Engineer | Acme | 2022 - Present
• Developed APIs serving 20,000+ requests daily.
• Optimized database queries, reducing response time by 35%.
• Led a team of 4 engineers through two successful releases.

PROJECTS
Commerce Platform
Built a React and Node.js platform with PostgreSQL, increasing checkout completion by 18% for 500+ users.

EDUCATION
Bachelor of Technology, State University, 2021

CERTIFICATIONS
AWS Certified Cloud Practitioner, 2023
`;

test('scores a complete, evidence-rich resume strongly', () => {
  const result = analyzeResume(strongResume, 'Seeking a React and Node.js engineer with AWS, Docker and PostgreSQL experience.');
  assert.ok(result.overallScore >= 70);
  assert.ok(result.skills.demonstrated.includes('React'));
  assert.deepEqual(result.skills.undemonstrated, []);
  assert.ok(result.experience.metrics.length >= 2);
  assert.ok(result.jobMatch.score >= 70);
  assert.ok(result.jobSuggestions.length > 0);
  assert.ok(result.jobSuggestions.some((role) => role.title.includes('Developer') || role.title === 'Software Engineer'));
});

test('identifies missing sections and does not inflate an empty job match', () => {
  const result = analyzeResume('Sam Lee\nsam@example.com\nI enjoy building useful software and learning every day. '.repeat(3));
  assert.ok(result.overallScore < 35);
  assert.equal(result.jobMatch.provided, false);
  assert.equal(result.sectionScores.find((s) => s.key === 'jobMatch').score, 0);
  assert.ok(result.missingSections.includes('projects'));
});

test('generates a valid PDF report from analysis output', async () => {
  const result = analyzeResume(strongResume);
  const pdf = await createReport(result, { fileName: 'resume.pdf' });
  assert.ok(pdf.length > 1000);
  assert.equal(pdf.subarray(0, 4).toString(), '%PDF');
});
