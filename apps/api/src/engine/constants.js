export const WEIGHTS = {
  contact: 5, structure: 10, summary: 10, skills: 10, education: 10,
  experience: 15, projects: 15, certifications: 5, actionVerbs: 5,
  readability: 5, skillAlignment: 5, jobMatch: 5,
};

export const SECTION_ALIASES = {
  summary: ['professional summary', 'career summary', 'summary', 'profile', 'objective', 'about me'],
  skills: ['technical skills', 'core competencies', 'skills', 'technologies', 'tech stack'],
  education: ['education', 'academic background', 'academic qualifications'],
  experience: ['professional experience', 'work experience', 'employment history', 'experience', 'internships'],
  projects: ['personal projects', 'academic projects', 'key projects', 'projects'],
  certifications: ['certifications', 'certificates', 'licenses'],
  achievements: ['achievements', 'awards', 'honors'],
};

export const ACTION_VERBS = [
  'achieved', 'architected', 'automated', 'built', 'collaborated', 'created', 'delivered',
  'designed', 'developed', 'directed', 'engineered', 'established', 'generated', 'grew',
  'implemented', 'improved', 'increased', 'integrated', 'launched', 'led', 'managed',
  'mentored', 'optimized', 'reduced', 'resolved', 'scaled', 'spearheaded', 'streamlined',
];

export const SKILLS = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'Kotlin', 'Swift',
  'React', 'Next.js', 'Vue.js', 'Angular', 'Svelte', 'Tailwind CSS', 'HTML', 'CSS', 'Redux',
  'Node.js', 'Express.js', 'Django', 'Flask', 'FastAPI', 'Spring Boot', '.NET', 'Laravel',
  'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'SQLite', 'Oracle', 'DynamoDB', 'Prisma',
  'AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Terraform', 'Jenkins', 'GitHub Actions',
  'Git', 'Linux', 'REST API', 'GraphQL', 'Microservices', 'CI/CD', 'Agile', 'Scrum',
  'Machine Learning', 'Deep Learning', 'NLP', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy',
  'Power BI', 'Tableau', 'Excel', 'Figma', 'Jira', 'Salesforce', 'SEO', 'Data Analysis',
];

export const STOPWORDS = new Set(('a an and are as at be been being by for from has have in into is it its of on or that the their this to using was were will with you your we our required preferred plus strong excellent ability knowledge experience years work role responsibilities candidate').split(' '));
