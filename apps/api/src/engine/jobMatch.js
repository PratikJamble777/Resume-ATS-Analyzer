import { SKILLS, STOPWORDS } from './constants.js';
import { normalize, unique, words, clamp } from '../utils/text.js';

export function extractKnownSkills(text) {
  const haystack = ` ${normalize(text)} `;
  return SKILLS.filter((skill) => {
    const needle = normalize(skill);
    return haystack.includes(` ${needle} `) || (needle.includes(' ') && haystack.includes(needle));
  });
}

function meaningfulTerms(text) {
  const counts = new Map();
  words(text).filter((word) => word.length > 3 && !STOPWORDS.has(word)).forEach((word) => counts.set(word, (counts.get(word) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 18).map(([word]) => word);
}

export function analyzeJobMatch(resumeText, jobDescription = '') {
  if (!jobDescription.trim()) return { score: 0, provided: false, requiredSkills: [], matched: [], missing: [], matchedTerms: [], recommendations: ['Add a job description for a tailored match analysis.'] };
  const requiredSkills = extractKnownSkills(jobDescription);
  const resumeSkills = extractKnownSkills(resumeText);
  const matched = requiredSkills.filter((skill) => resumeSkills.includes(skill));
  const missing = requiredSkills.filter((skill) => !resumeSkills.includes(skill));
  const terms = meaningfulTerms(jobDescription);
  const resumeNormalized = normalize(resumeText);
  const matchedTerms = terms.filter((term) => resumeNormalized.includes(term));
  const skillRatio = requiredSkills.length ? matched.length / requiredSkills.length : 0;
  const termRatio = terms.length ? matchedTerms.length / terms.length : 0;
  const score = clamp((requiredSkills.length ? skillRatio * 75 + termRatio * 25 : termRatio * 100));
  return {
    score, provided: true, requiredSkills, matched, missing, matchedTerms: unique(matchedTerms),
    recommendations: missing.slice(0, 6).map((skill) => `Demonstrate ${skill} in a project or experience bullet if you genuinely have that skill.`),
  };
}
