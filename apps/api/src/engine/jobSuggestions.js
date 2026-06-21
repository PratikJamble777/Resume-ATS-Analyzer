import { normalize } from '../utils/text.js';

const ROLES = [
  { title: 'Frontend Developer', category: 'Web Development', skills: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Vue.js', 'Angular', 'HTML', 'CSS', 'Tailwind CSS', 'Redux', 'Figma'] },
  { title: 'Backend Developer', category: 'Web Development', skills: ['Node.js', 'Express.js', 'Python', 'Java', 'Go', 'Django', 'Spring Boot', 'REST API', 'GraphQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis'] },
  { title: 'Full-Stack Developer', category: 'Web Development', skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express.js', 'REST API', 'MySQL', 'PostgreSQL', 'MongoDB', 'Git', 'Docker'] },
  { title: 'Mobile App Developer', category: 'Mobile', skills: ['JavaScript', 'TypeScript', 'React', 'Java', 'Kotlin', 'Swift', 'Git', 'REST API'] },
  { title: 'DevOps Engineer', category: 'Cloud & Infrastructure', skills: ['AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Terraform', 'Jenkins', 'GitHub Actions', 'CI/CD', 'Linux', 'Git'] },
  { title: 'Cloud Engineer', category: 'Cloud & Infrastructure', skills: ['AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Terraform', 'Linux', 'Microservices'] },
  { title: 'Data Analyst', category: 'Data', skills: ['Python', 'Pandas', 'NumPy', 'MySQL', 'PostgreSQL', 'Excel', 'Power BI', 'Tableau', 'Data Analysis'] },
  { title: 'Machine Learning Engineer', category: 'AI & Data', skills: ['Python', 'Machine Learning', 'Deep Learning', 'NLP', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'Docker', 'AWS'] },
  { title: 'Data Engineer', category: 'Data', skills: ['Python', 'Java', 'MySQL', 'PostgreSQL', 'MongoDB', 'AWS', 'Azure', 'Docker', 'Airflow', 'Data Analysis'] },
  { title: 'Software Engineer', category: 'Engineering', skills: ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'Git', 'REST API', 'Agile', 'Docker', 'MySQL', 'PostgreSQL'] },
  { title: 'UI/UX Designer', category: 'Design', skills: ['Figma', 'HTML', 'CSS', 'JavaScript', 'React'] },
  { title: 'Business Intelligence Analyst', category: 'Data', skills: ['Power BI', 'Tableau', 'Excel', 'MySQL', 'PostgreSQL', 'Data Analysis'] },
];

export function suggestJobs(detectedSkills = []) {
  const normalized = new Map(detectedSkills.map((skill) => [normalize(skill), skill]));
  return ROLES.map((role) => {
    const matchedSkills = role.skills.filter((skill) => normalized.has(normalize(skill)));
    const coverage = matchedSkills.length / role.skills.length;
    const confidence = Math.round(Math.min(96, coverage * 100 + Math.min(matchedSkills.length, 5) * 3));
    return {
      title: role.title, category: role.category, confidence, matchedSkills,
      skillsToLearn: role.skills.filter((skill) => !matchedSkills.includes(skill)).slice(0, 4),
      reason: matchedSkills.length ? `Your ${matchedSkills.slice(0, 3).join(', ')} experience aligns with this role.` : 'Your resume has limited direct evidence for this role.',
    };
  }).filter((role) => role.matchedSkills.length >= 2).sort((a, b) => b.confidence - a.confidence || b.matchedSkills.length - a.matchedSkills.length).slice(0, 5);
}
