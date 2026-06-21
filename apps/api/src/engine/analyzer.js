import { ACTION_VERBS, WEIGHTS } from './constants.js';
import { extractSections, contactDetails } from './sections.js';
import { analyzeJobMatch, extractKnownSkills } from './jobMatch.js';
import { suggestJobs } from './jobSuggestions.js';
import { clamp, normalize, unique, words } from '../utils/text.js';

const metricRegex = /\b(?:\d+(?:\.\d+)?%?|[$₹€£]\s?\d[\d,.]*|\d+[kKmMbB]\+?|\d+\+\s+(?:users|clients|customers|projects|requests|transactions|members|hours))\b/g;
const bulletRegex = /^\s*(?:[-•▪◦*]|\d+[.)])\s+/gm;

const result = (key, score, evidence, feedback) => ({ key, label: key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()), score: clamp(score, 0, WEIGHTS[key]), maxScore: WEIGHTS[key], evidence, feedback });

function ratioScore(ratio, max) { return clamp(ratio * max, 0, max); }
function occurrences(text, terms) { const lower = normalize(text); return terms.filter((term) => new RegExp(`\\b${term}\\b`, 'i').test(lower)); }

function analyzeProjects(projectText = '', listedSkills = []) {
  if (!projectText) return { items: [], demonstrated: listedSkills, undemonstrated: [], quality: 0 };
  const blocks = projectText.split(/\n\s*\n|(?=^[A-Z][^\n]{2,60}$)/m).filter((block) => block.trim().length > 15);
  const usable = blocks.length ? blocks : [projectText];
  const items = usable.slice(0, 8).map((block, index) => {
    const lines = block.split('\n').filter(Boolean);
    const technologies = extractKnownSkills(block);
    const verbs = occurrences(block, ACTION_VERBS);
    const metrics = block.match(metricRegex) || [];
    const checks = { title: Boolean(lines[0] && lines[0].length < 100), technologyStack: technologies.length > 0, description: words(block).length >= 12, actionVerbs: verbs.length > 0, measurableOutcomes: metrics.length > 0 };
    return { title: checks.title ? lines[0].replace(/^[-•*]\s*/, '') : `Project ${index + 1}`, technologies, metrics, checks, quality: clamp(Object.values(checks).filter(Boolean).length * 20) };
  });
  return { items, demonstrated: listedSkills, undemonstrated: [], quality: Math.round(items.reduce((sum, item) => sum + item.quality, 0) / items.length) };
}

function recommendations(sections, contact, projects, metrics, verbs, job) {
  const recs = [];
  if (!sections.summary) recs.push({ priority: 'high', title: 'Add a professional summary', detail: 'Use 2–4 lines to state your role, strongest capabilities, experience, and target impact.' });
  if (!contact.github) recs.push({ priority: 'medium', title: 'Add a GitHub profile', detail: 'For software roles, link to polished repositories that verify your technical work.' });
  if (!contact.linkedin) recs.push({ priority: 'medium', title: 'Add LinkedIn', detail: 'Include a concise, customized LinkedIn URL in the header.' });
  if (!metrics.length) recs.push({ priority: 'high', title: 'Quantify achievements', detail: 'Show scale and impact with percentages, users, revenue, time saved, latency, or volume.' });
  if (verbs.length < 4) recs.push({ priority: 'medium', title: 'Strengthen bullet openings', detail: 'Start bullets with varied action verbs such as Developed, Optimized, Led, or Implemented.' });
  projects.undemonstrated.slice(0, 4).forEach((skill) => recs.push({ priority: 'medium', title: `Demonstrate ${skill}`, detail: `You list ${skill}, but it is not evidenced in Projects. Add honest usage context or remove it.` }));
  if (!sections.experience) recs.push({ priority: 'high', title: 'Add relevant experience', detail: 'Include employment, internships, freelance work, leadership, or substantial volunteer work.' });
  if (job.provided && job.missing.length) recs.push({ priority: 'high', title: 'Close job requirement gaps', detail: `Missing evidence for: ${job.missing.slice(0, 5).join(', ')}. Add only skills you truly possess.` });
  return recs.slice(0, 10);
}

export function analyzeResume(text, jobDescription = '') {
  const sections = extractSections(text);
  const contact = contactDetails(text);
  const wordCount = words(text).length;
  const bullets = (text.match(bulletRegex) || []).length;
  const metrics = text.match(metricRegex) || [];
  const verbs = occurrences(text, ACTION_VERBS);
  const listedSkills = extractKnownSkills(sections.skills || '');
  const resumeSkills = extractKnownSkills(text);
  const projects = analyzeProjects(sections.projects, listedSkills);
  const job = analyzeJobMatch(text, jobDescription);
  const contactFound = Object.entries(contact).filter(([, found]) => found).map(([key]) => key);
  const sectionCount = ['summary', 'skills', 'education', 'experience', 'projects', 'certifications'].filter((key) => sections[key]).length;
  const summaryWords = words(sections.summary).length;
  const experienceWords = words(sections.experience).length;
  const educationSignals = /(?:university|college|institute|bachelor|master|b\.?tech|m\.?tech|degree|diploma|gpa|cgpa)/i.test(sections.education || '');
  const certificationSignals = /(?:certified|certification|certificate|credential|license)/i.test(sections.certifications || '');
  const longParagraphs = text.split(/\n\s*\n/).filter((p) => words(p).length > 75).length;
  const readabilityRaw = (wordCount >= 250 && wordCount <= 1000 ? 2 : wordCount >= 150 && wordCount <= 1200 ? 1 : 0) + (bullets >= 5 ? 1 : 0) + (sectionCount >= 4 ? 1 : 0) + (longParagraphs === 0 ? 1 : 0);

  const scores = [
    result('contact', ratioScore(contactFound.length / 6, 5), contactFound, contactFound.length < 4 ? 'Complete the resume header with professional contact links.' : 'Contact details are easy to identify.'),
    result('structure', ratioScore(sectionCount / 6, 10), Object.keys(sections).filter((key) => key !== 'header'), sectionCount < 5 ? 'Use standard, clearly labeled ATS-friendly sections.' : 'Core sections are clearly represented.'),
    result('summary', sections.summary ? (summaryWords >= 25 && summaryWords <= 100 ? 10 : 6) : 0, [`${summaryWords} words`], !sections.summary ? 'Add a tailored professional summary.' : summaryWords > 100 ? 'Shorten the summary to 2–4 focused lines.' : 'Summary is present and concise.'),
    result('skills', !sections.skills ? 0 : listedSkills.length >= 8 ? 10 : listedSkills.length >= 4 ? 8 : 5, listedSkills, !sections.skills ? 'Add a dedicated skills section.' : 'Group technical skills by category and keep them role-relevant.'),
    result('education', !sections.education ? 0 : educationSignals ? 10 : 6, educationSignals ? ['Degree or institution detected'] : [], !sections.education ? 'Add education credentials.' : 'Include degree, institution, location, and dates.'),
    result('experience', !sections.experience ? 0 : clamp(6 + Math.min(4, verbs.length / 2) + Math.min(5, metrics.length * 1.5), 0, 15), [`${experienceWords} words`, `${metrics.length} metrics`, `${verbs.length} action verbs`], !sections.experience ? 'Add employment, internships, freelance, or leadership experience.' : metrics.length ? 'Experience includes outcome evidence.' : 'Turn responsibilities into quantified achievements.'),
    result('projects', !sections.projects ? 0 : ratioScore(projects.quality / 100, 15), projects.items.map((item) => `${item.title}: ${item.quality}% quality`), !sections.projects ? 'Add relevant projects.' : projects.quality < 70 ? 'Add tech stacks, action-led descriptions, and measurable outcomes.' : 'Projects provide strong proof of ability.'),
    result('certifications', !sections.certifications ? 0 : certificationSignals ? 5 : 3, sections.certifications ? ['Certification section detected'] : [], !sections.certifications ? 'Add relevant certifications if available; omit the section otherwise.' : 'Keep issuer and completion date visible.'),
    result('actionVerbs', ratioScore(Math.min(verbs.length, 10) / 10, 5), verbs, verbs.length < 5 ? 'Use varied, specific action verbs in achievement bullets.' : 'Good use of action-oriented language.'),
    result('readability', readabilityRaw, [`${wordCount} words`, `${bullets} bullets`, `${longParagraphs} dense paragraphs`], longParagraphs ? 'Break dense paragraphs into concise bullets.' : 'Length and paragraph density are ATS-friendly.'),
    result('skillAlignment', listedSkills.length ? 5 : 0, listedSkills, listedSkills.length ? 'All explicitly listed skills are recognized without requiring repetition in Projects.' : 'Add a dedicated skills section.'),
    result('jobMatch', job.provided ? ratioScore(job.score / 100, 5) : 0, job.matched, job.provided ? `${job.score}% of extracted job evidence matched.` : 'Paste a job description to earn and inspect this component.'),
  ];
  const overallScore = clamp(scores.reduce((sum, item) => sum + item.score, 0));
  const missingSections = ['summary', 'skills', 'education', 'experience', 'projects', 'certifications'].filter((key) => !sections[key]);
  const strengths = scores.filter((item) => item.score / item.maxScore >= 0.75).map((item) => item.label);
  const weaknesses = scores.filter((item) => item.score / item.maxScore < 0.5).map((item) => item.label);
  return {
    overallScore, grade: overallScore >= 85 ? 'Excellent' : overallScore >= 70 ? 'Strong' : overallScore >= 55 ? 'Developing' : 'Needs work',
    wordCount, sectionScores: scores, strengths, weaknesses, missingSections, contact,
    skills: { all: resumeSkills, listed: listedSkills, demonstrated: projects.demonstrated, undemonstrated: projects.undemonstrated },
    projects, experience: { present: Boolean(sections.experience), actionVerbs: verbs, metrics: unique(metrics), wordCount: experienceWords },
    readability: { wordCount, bulletCount: bullets, longParagraphs, sectionCount },
    jobMatch: job, jobSuggestions: suggestJobs(resumeSkills), recommendations: recommendations(sections, contact, projects, metrics, verbs, job),
  };
}
