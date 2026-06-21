import { SECTION_ALIASES } from './constants.js';

const aliasPairs = Object.entries(SECTION_ALIASES).flatMap(([key, aliases]) => aliases.map((alias) => [key, alias]));

function headingKey(line) {
  const cleaned = line.toLowerCase().replace(/[:|]/g, '').trim();
  return aliasPairs.find(([, alias]) => cleaned === alias || cleaned.startsWith(`${alias} `) && cleaned.length < alias.length + 12)?.[0];
}

export function extractSections(text) {
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);
  const sections = { header: [] };
  let current = 'header';
  for (const line of lines) {
    const detected = headingKey(line);
    if (detected) {
      current = detected;
      sections[current] ||= [];
    } else {
      sections[current] ||= [];
      sections[current].push(line);
    }
  }
  return Object.fromEntries(Object.entries(sections).map(([key, value]) => [key, value.join('\n')]));
}

export function contactDetails(text) {
  const top = text.split('\n').slice(0, 12).join('\n');
  return {
    name: /^[A-Z][A-Za-z.' -]{2,60}$/m.test(top),
    email: /[\w.+-]+@[\w-]+\.[\w.-]+/i.test(top),
    phone: /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4}/.test(top),
    linkedin: /linkedin\.com\/(?:in|pub)\/[\w-]+/i.test(text),
    github: /github\.com\/[\w-]+/i.test(text),
    location: /(?:location|address)\s*[:|-]|\b[A-Z][a-z]+(?:,\s*[A-Z][a-z]+|,\s*[A-Z]{2})\b/.test(top),
  };
}
