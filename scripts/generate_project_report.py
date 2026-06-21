from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak,
    KeepTogether, Preformatted, HRFlowable
)

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output" / "pdf" / "AI_Resume_Analyzer_Project_Report.pdf"
OUT.parent.mkdir(parents=True, exist_ok=True)

INK = colors.HexColor("#111C35")
NAVY = colors.HexColor("#1C2B4A")
TEAL = colors.HexColor("#14A99A")
MINT = colors.HexColor("#2DD4BF")
VIOLET = colors.HexColor("#7C6CF2")
PAPER = colors.HexColor("#F7F8FC")
SLATE = colors.HexColor("#5E6D83")
LINE = colors.HexColor("#DDE4ED")
WHITE = colors.white

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="CoverTitle", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=31, leading=36, textColor=WHITE, alignment=TA_LEFT, spaceAfter=10))
styles.add(ParagraphStyle(name="CoverSub", parent=styles["Normal"], fontName="Helvetica", fontSize=12, leading=18, textColor=colors.HexColor("#C8D6EA")))
styles.add(ParagraphStyle(name="H1x", parent=styles["Heading1"], fontName="Helvetica-Bold", fontSize=22, leading=27, textColor=INK, spaceBefore=4, spaceAfter=12))
styles.add(ParagraphStyle(name="H2x", parent=styles["Heading2"], fontName="Helvetica-Bold", fontSize=14, leading=18, textColor=NAVY, spaceBefore=13, spaceAfter=7))
styles.add(ParagraphStyle(name="Bodyx", parent=styles["BodyText"], fontName="Helvetica", fontSize=9.5, leading=15, textColor=SLATE, spaceAfter=7))
styles.add(ParagraphStyle(name="Smallx", parent=styles["BodyText"], fontName="Helvetica", fontSize=8, leading=12, textColor=SLATE))
styles.add(ParagraphStyle(name="Callout", parent=styles["BodyText"], fontName="Helvetica-Bold", fontSize=10, leading=15, textColor=INK, leftIndent=10, rightIndent=10, spaceBefore=5, spaceAfter=5))
styles.add(ParagraphStyle(name="Code", fontName="Courier", fontSize=7.3, leading=10, textColor=colors.HexColor("#D8E6F8"), backColor=INK, leftIndent=8, rightIndent=8, borderPadding=8))
styles.add(ParagraphStyle(name="TableHead", fontName="Helvetica-Bold", fontSize=8, leading=10, textColor=WHITE))
styles.add(ParagraphStyle(name="TableBody", fontName="Helvetica", fontSize=7.7, leading=10, textColor=SLATE))


def P(text, style="Bodyx"):
    return Paragraph(text, styles[style])


def table(data, widths, header=True):
    cooked = []
    for ri, row in enumerate(data):
        cooked.append([P(str(cell), "TableHead" if header and ri == 0 else "TableBody") for cell in row])
    t = Table(cooked, colWidths=widths, repeatRows=1 if header else 0, hAlign="LEFT")
    commands = [
        ("BACKGROUND", (0, 0), (-1, 0), INK if header else PAPER),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE if header else SLATE),
        ("GRID", (0, 0), (-1, -1), 0.5, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]
    for i in range(1, len(cooked)):
        if i % 2 == 0:
            commands.append(("BACKGROUND", (0, i), (-1, i), colors.HexColor("#F4F7FA")))
    t.setStyle(TableStyle(commands))
    return t


def flow_box(number, title, text):
    return Table([[P(number, "TableHead"), P(f"<b>{title}</b><br/>{text}", "TableBody")]], colWidths=[13*mm, 153*mm], style=TableStyle([
        ("BACKGROUND", (0,0), (0,0), TEAL), ("BACKGROUND", (1,0), (1,0), colors.HexColor("#F1FAF8")),
        ("BOX", (0,0), (-1,-1), 0.7, colors.HexColor("#B8E5DF")), ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
        ("ALIGN", (0,0), (0,0), "CENTER"), ("LEFTPADDING", (1,0), (1,0), 9),
        ("TOPPADDING", (0,0), (-1,-1), 8), ("BOTTOMPADDING", (0,0), (-1,-1), 8),
    ]))


def footer(canvas, doc):
    canvas.saveState()
    if doc.page > 1:
        canvas.setStrokeColor(LINE); canvas.line(22*mm, 16*mm, 188*mm, 16*mm)
        canvas.setFont("Helvetica", 7.5); canvas.setFillColor(SLATE)
        canvas.drawString(22*mm, 10.5*mm, "AI Resume Analyzer - Technical Project Report")
        canvas.drawRightString(188*mm, 10.5*mm, f"Page {doc.page}")
    canvas.restoreState()


doc = SimpleDocTemplate(str(OUT), pagesize=A4, rightMargin=22*mm, leftMargin=22*mm, topMargin=20*mm, bottomMargin=22*mm, title="AI Resume Analyzer Project Report", author="AI Resume Analyzer")
story = []

# Cover
cover = Table([
    [P("AI RESUME ANALYZER", "CoverTitle")],
    [P("Technical Project Report", "CoverSub")],
    [Spacer(1, 18*mm)],
    [P("A production-oriented SaaS application that parses resumes, applies a transparent 100-point ATS scoring model, compares job descriptions, suggests suitable roles, and generates downloadable reports - without paid AI APIs.", "CoverSub")],
    [Spacer(1, 25*mm)],
    [Table([[P("RULE-BASED", "TableHead"), P("PRIVACY-FIRST", "TableHead"), P("FULL STACK", "TableHead")]], colWidths=[50*mm]*3, style=TableStyle([("BACKGROUND", (0,0), (-1,-1), colors.HexColor("#25385E")), ("BOX", (0,0), (-1,-1), .6, colors.HexColor("#547098")), ("INNERGRID", (0,0), (-1,-1), .6, colors.HexColor("#547098")), ("ALIGN", (0,0), (-1,-1), "CENTER"), ("TOPPADDING", (0,0), (-1,-1), 9), ("BOTTOMPADDING", (0,0), (-1,-1), 9)]))],
    [Spacer(1, 36*mm)],
    [P("React + Vite | Node.js + Express | MySQL + Prisma", "CoverSub")],
    [P("Prepared from the implemented repository", "Smallx")],
], colWidths=[166*mm], rowHeights=[None]*9, style=TableStyle([("BACKGROUND", (0,0), (-1,-1), INK), ("BOX", (0,0), (-1,-1), 0, INK), ("LEFTPADDING", (0,0), (-1,-1), 14*mm), ("RIGHTPADDING", (0,0), (-1,-1), 14*mm), ("TOPPADDING", (0,0), (-1,-1), 9*mm), ("BOTTOMPADDING", (0,0), (-1,-1), 9*mm)]))
story.extend([Spacer(1, 8*mm), cover, PageBreak()])

story += [P("1. Executive Summary", "H1x"), P("AI Resume Analyzer is a full-stack web application for evaluating resume quality through deterministic text processing and ATS-style rules. A user opens the application directly, uploads a PDF, DOCX, or TXT resume, optionally pastes a target job description, and receives a scored report with section feedback, detected skills, project quality, job match, recommendations, and suggested job roles."),
P("The system intentionally avoids OpenAI, Gemini, Claude, and other paid AI services. Its output is explainable because every score comes from section detection, curated vocabularies, regular expressions, readability measures, and weighted rules."),
P("Core capabilities", "H2x"),
table([["Capability", "Implementation"], ["Resume parsing", "pdf-parse for PDF, mammoth for DOCX, native UTF-8 for TXT"], ["ATS scoring", "Twelve weighted dimensions totaling 100 points"], ["Job matching", "Required-skill extraction plus meaningful-term coverage"], ["Career suggestions", "Role catalog ranked by overlap with detected skills"], ["Report generation", "Interactive React report and PDFKit export"], ["Privacy", "Direct guest flow; uploaded files remain in memory and are discarded after parsing"], ["Themes", "Persistent light, dark, and system modes"]], [48*mm, 118*mm]),
P("Design objective", "H2x"), P("The project does not claim to reproduce a proprietary employer ATS. It provides a consistent, transparent quality audit that helps applicants improve structure, evidence, readability, and job relevance."), PageBreak()]

story += [P("2. Technology Stack", "H1x"),
table([["Layer", "Technology", "Purpose"],
["Frontend", "React 19", "Component-based upload, dashboard, and report UI"],
["Build tool", "Vite 6", "Fast development server and optimized production bundle"],
["Styling", "Tailwind CSS", "Responsive design, theme utilities, and visual system"],
["Motion", "Framer Motion", "Entry transitions and upload-state animation"],
["Charts", "Recharts", "ATS section score visualization"],
["Icons", "Lucide React", "Accessible interface iconography"],
["Backend", "Node.js + Express 5", "REST endpoints, middleware, analysis orchestration"],
["Validation", "Zod", "Input validation and safe error responses"],
["Upload", "Multer", "5 MB in-memory multipart file handling"],
["Parsing", "pdf-parse + mammoth", "Extract text from PDF and DOCX files"],
["Database", "MySQL 8 + Prisma", "Relational schema, migrations, and connectivity"],
["PDF", "PDFKit", "Downloadable ATS report generation"],
["Security", "Helmet + rate limiting + CORS", "HTTP hardening and abuse protection"],
["Testing", "Node test runner", "ATS rules and PDF generation tests"],
["Deployment", "Vercel + Render + MySQL host", "Frontend, API, and managed database"]], [28*mm, 44*mm, 94*mm]),
P("Why this stack", "H2x"), P("The stack keeps the application fully JavaScript-based across client and server, reduces operational complexity, and supports free or low-cost deployment. Prisma provides a typed database layer and repeatable migrations, while Vite and React provide a responsive interface without server-side rendering overhead."), PageBreak()]

tree = """AI Resume Analyzer/
|-- apps/
|   |-- web/                         React frontend
|   |   |-- src/App.jsx              Application shell and landing page
|   |   |-- src/components/
|   |   |   |-- Analyzer.jsx         Upload and job-description form
|   |   |   |-- Report.jsx           Scores, skills, roles, recommendations
|   |   |   `-- ThemeToggle.jsx      Light/dark/system control
|   |   `-- src/lib/api.js           API client and PDF download
|   `-- api/                         Express backend
|       |-- src/engine/              Deterministic ATS algorithms
|       |   |-- analyzer.js          Scoring coordinator
|       |   |-- sections.js          Section and contact detection
|       |   |-- jobMatch.js          Job-description comparison
|       |   |-- jobSuggestions.js    Role recommendation rules
|       |   `-- constants.js         Weights, skills, verbs, aliases
|       |-- src/routes/analyses.js   Upload, analysis, and report routes
|       |-- src/services/            Parser and PDF report services
|       |-- prisma/                  Schema and MySQL migration
|       `-- test/                    ATS and PDF tests
|-- docker-compose.yml               Local MySQL service
|-- render.yaml                      API deployment blueprint
`-- README.md                        Setup and operations guide"""
story += [P("3. Project Structure", "H1x"), P("The repository is an npm workspace monorepo. The frontend and backend can be developed together with one command while retaining independent package manifests and deployment targets."), Preformatted(tree, styles["Code"]),
P("Separation of responsibilities", "H2x"),
table([["Area", "Responsibility"], ["components", "User interaction and visual presentation only"], ["lib/api", "HTTP communication and browser download behavior"], ["routes", "Request validation, orchestration, and response formatting"], ["services", "File parsing and PDF creation"], ["engine", "Pure analysis rules that can be tested independently"], ["prisma", "MySQL schema and migration history"]], [43*mm, 123*mm]), PageBreak()]

story += [P("4. How the Application Works", "H1x"), P("The complete request path is shown below. Each stage has a narrow responsibility, which makes failures easier to diagnose and rules easier to evolve."), Spacer(1, 3*mm),
flow_box("1", "Open the application", "The React application loads directly on the upload page. No account is required."), Spacer(1, 3*mm),
flow_box("2", "Select inputs", "The user uploads a PDF, DOCX, or TXT resume and may paste a target job description."), Spacer(1, 3*mm),
flow_box("3", "Validate and parse", "Multer enforces file type and 5 MB size. The parser extracts and normalizes text. Scanned image-only files are rejected when too little text is available."), Spacer(1, 3*mm),
flow_box("4", "Detect resume evidence", "The engine identifies standard sections, contact fields, skills, action verbs, bullets, metrics, paragraph density, and project content."), Spacer(1, 3*mm),
flow_box("5", "Calculate ATS score", "Twelve category results are calculated and summed to a maximum of 100. Each result contains evidence and feedback."), Spacer(1, 3*mm),
flow_box("6", "Match job and suggest roles", "If a job description exists, known skills and important terms are compared. Detected resume skills are also ranked against a curated role catalog."), Spacer(1, 3*mm),
flow_box("7", "Render the report", "React displays the score ring, chart, section breakdown, skills, job match, role suggestions, project checks, and recommendations."), Spacer(1, 3*mm),
flow_box("8", "Export PDF", "The browser posts the analysis result to the guest PDF endpoint. PDFKit returns a generated report without storing the original resume file."), PageBreak()]

story += [P("5. ATS Scoring Engine", "H1x"), P("The engine in apps/api/src/engine/analyzer.js coordinates all analysis. Scores are bounded by each category weight and the final sum is clamped from 0 to 100."),
table([["Dimension", "Weight", "Evidence evaluated"], ["Contact information", "5", "Name, email, phone, LinkedIn, GitHub, location"], ["Resume structure", "10", "Presence of standard ATS-friendly sections"], ["Professional summary", "10", "Presence and suitable word count"], ["Skills", "10", "Dedicated section and recognized skill coverage"], ["Education", "10", "Degree, institution, and education signals"], ["Experience", "15", "Content, action verbs, and quantified results"], ["Projects", "15", "Title, stack, description, verbs, and metrics"], ["Certifications", "5", "Certification section and credential signals"], ["Action verbs", "5", "Variety and count of strong verbs"], ["Readability", "5", "Length, bullets, organization, paragraph density"], ["Skill alignment", "5", "All explicitly listed skills are recognized"], ["Job match", "5", "Skill and meaningful-term coverage when provided"]], [52*mm, 18*mm, 96*mm]),
P("Important rule behavior", "H2x"), P("Skills explicitly listed in the Skills section are accepted without requiring the same technologies to be repeated in Projects. Projects are still scored for their own quality, including clear titles, technology stacks, descriptions, action-oriented language, and measurable outcomes."),
P("Smart recommendations", "H2x"), P("Recommendations are generated from failed or weak rules. Examples include adding a professional summary, adding relevant contact links, quantifying impact, improving action verbs, adding relevant experience, or closing genuine job-description gaps."), PageBreak()]

story += [P("6. Job Matching and Career Suggestions", "H1x"),
P("Job-description matching extracts known technologies from a curated vocabulary and identifies frequently occurring meaningful terms after removing common stopwords. The match percentage gives greater weight to required technical skills while still considering responsibility terminology."),
table([["Output", "Meaning"], ["Required skills", "Technologies recognized in the target description"], ["Matched requirements", "Required skills detected anywhere in the resume"], ["Missing requirements", "Required technologies without resume evidence"], ["Matched terms", "Important non-skill responsibility terms found in the resume"], ["Recommendations", "Honest suggestions to demonstrate real skills rather than keyword stuffing"]], [45*mm, 121*mm]),
P("Role suggestion algorithm", "H2x"), P("The job suggestion engine compares detected resume skills with a curated catalog of role profiles such as Frontend Developer, Backend Developer, Full-Stack Developer, DevOps Engineer, Cloud Engineer, Data Analyst, Machine Learning Engineer, Data Engineer, Software Engineer, UI/UX Designer, and Business Intelligence Analyst."),
P("Roles require at least two matching skills. Results are sorted by coverage and number of matches, then limited to the best five. Each suggestion includes a confidence score, matched skills, useful skills to learn, category, and an explanation. No demographic or personal data is used."),
P("Example", "H2x"),
table([["Detected skills", "Likely suggestions"], ["React, JavaScript, HTML, CSS, Tailwind CSS", "Frontend Developer, Full-Stack Developer"], ["Node.js, Express.js, MySQL, REST API", "Backend Developer, Full-Stack Developer"], ["AWS, Docker, Kubernetes, Terraform, Linux", "DevOps Engineer, Cloud Engineer"], ["Python, Pandas, Power BI, Excel, MySQL", "Data Analyst, Business Intelligence Analyst"]], [74*mm, 92*mm]), PageBreak()]

story += [P("7. REST API, Data, and Security", "H1x"),
table([["Method", "Endpoint", "Purpose"], ["GET", "/api/health", "Service health check"], ["POST", "/api/analyses/guest", "Upload, parse, and analyze a resume"], ["POST", "/api/analyses/guest/report", "Generate a PDF from an analysis result"]], [21*mm, 61*mm, 84*mm]),
P("Request safeguards", "H2x"), P("Uploads use in-memory storage, accept only PDF, DOCX, and TXT, and are limited to 5 MB. Job descriptions are capped at 30,000 characters. JSON requests are limited to 100 KB. The application uses Helmet security headers, CORS origin restrictions, and a rate limit of 200 requests per 15 minutes."),
P("MySQL and Prisma", "H2x"), P("The repository includes a MySQL datasource, Prisma schema, initial migration, and a local Docker Compose database. The current direct guest workflow deliberately does not retain uploaded resumes. MySQL connectivity remains part of the verified infrastructure and can support future opt-in history, accounts, analytics, or organization features."),
P("Privacy model", "H2x"), P("The uploaded file buffer is parsed in memory and discarded after the request. Guest report generation receives the already calculated analysis rather than the original file. For a public production launch, the project should additionally publish a privacy notice, retention policy, and limitations statement."),
P("Error handling", "H2x"), P("The API returns clear status codes for unsupported files, oversized uploads, weak text extraction, invalid JSON, missing resources, and unexpected server errors. The frontend converts connection failures into a specific instruction to start the complete application."), PageBreak()]

story += [P("8. Local Operation and Deployment", "H1x"),
P("Local startup", "H2x"), Preformatted("""# From the repository root
npm install
npm run db:deploy -w apps/api
npm run dev

# Frontend: http://localhost:5173
# API:      http://localhost:4000/api/health""", styles["Code"]),
P("The root dev command uses concurrently to start both workspaces. Running only the frontend produces a visible page but upload requests cannot succeed because the API is absent."),
P("Verification", "H2x"), Preformatted("""npm test
npm run verify:local -w apps/api
npm run build""", styles["Code"]),
P("The automated checks cover a strong evidence-rich resume, a weak incomplete resume, PDF creation, API health, MySQL connectivity, guest analysis, and guest PDF export."),
P("Deployment topology", "H2x"),
table([["Component", "Target", "Configuration"], ["React frontend", "Vercel", "VITE_API_URL points to the Render API"], ["Express API", "Render", "DATABASE_URL, JWT_SECRET, CLIENT_URL"], ["Database", "Managed MySQL", "MySQL 8 connection URL used by Prisma"], ["Local database", "Docker Compose", "mysql:8.4 with persistent volume"]], [40*mm, 35*mm, 91*mm]),
P("Production considerations", "H2x"), P("Before large-scale use, add structured logs, monitoring, a distributed rate limiter, automated deployment checks, accessibility testing, browser end-to-end tests, and a documented policy for algorithm changes. The role and skill catalogs should be versioned and reviewed periodically."), PageBreak()]

story += [P("9. Conclusion", "H1x"), P("AI Resume Analyzer is a complete, explainable resume auditing system built without generative AI services. Its architecture separates interface, transport, parsing, scoring, matching, and reporting responsibilities. The result is inexpensive to operate, straightforward to test, and easy to extend."),
P("The strongest aspect of the project is transparency: users can see category scores, evidence, skills, gaps, role suggestions, project quality checks, and direct recommendations. The system encourages stronger resume writing without pretending that a single score can guarantee a hiring result."),
Spacer(1, 10*mm), HRFlowable(width="100%", color=LINE), Spacer(1, 6*mm),
P("Implemented deliverables", "H2x"),
table([["Area", "Status"], ["Responsive upload interface", "Complete"], ["Light, dark, and system themes", "Complete"], ["PDF/DOCX/TXT parsing", "Complete"], ["100-point ATS scoring", "Complete"], ["Job-description matching", "Complete"], ["Skill-based role suggestions", "Complete"], ["Interactive report and PDF export", "Complete"], ["MySQL/Prisma infrastructure", "Complete"], ["Tests and deployment configuration", "Complete"]], [104*mm, 62*mm]),
Spacer(1, 10*mm), P("End of report", "Smallx")]

doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(OUT)
