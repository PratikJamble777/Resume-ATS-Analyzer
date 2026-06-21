from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, Preformatted

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output" / "pdf" / "AI_Resume_Analyzer_Simple_Report.pdf"
OUT.parent.mkdir(parents=True, exist_ok=True)

INK = colors.HexColor("#17243B")
TEAL = colors.HexColor("#149C90")
LIGHT = colors.HexColor("#F3F7F8")
MUTED = colors.HexColor("#5E6D83")
LINE = colors.HexColor("#DCE4E9")

base = getSampleStyleSheet()
title = ParagraphStyle("Title2", parent=base["Title"], fontName="Helvetica-Bold", fontSize=25, leading=30, textColor=INK, spaceAfter=10)
h1 = ParagraphStyle("H1", parent=base["Heading1"], fontName="Helvetica-Bold", fontSize=17, leading=21, textColor=INK, spaceBefore=5, spaceAfter=9)
h2 = ParagraphStyle("H2", parent=base["Heading2"], fontName="Helvetica-Bold", fontSize=12, leading=15, textColor=TEAL, spaceBefore=10, spaceAfter=5)
body = ParagraphStyle("Body", parent=base["BodyText"], fontName="Helvetica", fontSize=9.5, leading=15, textColor=MUTED, spaceAfter=6)
small = ParagraphStyle("Small", parent=body, fontSize=8, leading=11)
code = ParagraphStyle("Code", fontName="Courier", fontSize=7.6, leading=10.5, textColor=INK, backColor=LIGHT, leftIndent=8, rightIndent=8, borderColor=LINE, borderWidth=.6, borderPadding=9)

def P(text, style=body):
    return Paragraph(text, style)

def simple_table(rows, widths):
    data = [[P(str(c), small) for c in row] for row in rows]
    t = Table(data, colWidths=widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), INK),
        ("TEXTCOLOR", (0,0), (-1,0), colors.white),
        ("FONTNAME", (0,0), (-1,0), "Helvetica-Bold"),
        ("GRID", (0,0), (-1,-1), .5, LINE),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("LEFTPADDING", (0,0), (-1,-1), 7),
        ("RIGHTPADDING", (0,0), (-1,-1), 7),
        ("TOPPADDING", (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("BACKGROUND", (0,1), (-1,-1), colors.white),
    ]))
    return t

def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(LINE)
    canvas.line(20*mm, 15*mm, 190*mm, 15*mm)
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(20*mm, 10*mm, "AI Resume Analyzer - Simple Project Report")
    canvas.drawRightString(190*mm, 10*mm, f"Page {doc.page}")
    canvas.restoreState()

doc = SimpleDocTemplate(str(OUT), pagesize=A4, leftMargin=20*mm, rightMargin=20*mm, topMargin=18*mm, bottomMargin=21*mm, title="AI Resume Analyzer Simple Project Report")
story = []

story += [Spacer(1, 25*mm), P("AI Resume Analyzer", title), P("Simple Project Report", h1),
P("AI Resume Analyzer is a free full-stack web application that checks resume quality using custom ATS rules. It does not use OpenAI, Gemini, Claude, or another paid AI API."),
Spacer(1, 6*mm),
simple_table([["Main feature", "What it does"], ["Resume upload", "Accepts PDF, DOCX, and TXT files up to 5 MB"], ["ATS score", "Calculates a transparent score out of 100"], ["Job matching", "Compares the resume with an optional job description"], ["Job suggestions", "Suggests suitable roles using detected skills"], ["PDF report", "Downloads the result as a readable PDF"], ["Privacy", "Works without sign-in and does not retain the uploaded file"]], [48*mm, 122*mm]),
Spacer(1, 9*mm), P("Project purpose", h2), P("The purpose is to help users improve resume structure, content quality, readability, achievements, project descriptions, and job relevance. Every result is created from text processing and scoring rules, so the logic remains understandable."), PageBreak()]

story += [P("1. Technologies Used", h1),
simple_table([["Part", "Technologies", "Use"],
["Frontend", "React, Vite", "User interface and production build"],
["Design", "Tailwind CSS", "Responsive light and dark themes"],
["Animation", "Framer Motion", "Smooth transitions"],
["Charts", "Recharts", "Section score chart"],
["Backend", "Node.js, Express", "REST API and analysis flow"],
["Database", "MySQL, Prisma", "Database schema, migration, and connectivity"],
["Upload", "Multer", "Safe in-memory file upload"],
["Resume parsing", "pdf-parse, mammoth", "PDF and DOCX text extraction"],
["PDF export", "PDFKit", "Downloadable ATS report"],
["Security", "Helmet, CORS, rate limit", "API protection"],
["Testing", "Node test runner", "ATS and PDF verification"]], [30*mm, 53*mm, 87*mm]),
P("No paid AI", h2), P("The application uses curated skill lists, regular expressions, section aliases, action verb lists, stopwords, word counts, bullet detection, metric detection, and weighted formulas."), PageBreak()]

structure = """AI Resume Analyzer/
|-- apps/
|   |-- web/                     React frontend
|   |   |-- src/App.jsx          Main page and header
|   |   |-- components/
|   |   |   |-- Analyzer.jsx     Resume upload form
|   |   |   |-- Report.jsx       ATS result screen
|   |   |   `-- ThemeToggle.jsx  Theme control
|   |   `-- lib/api.js           API requests
|   `-- api/                     Express backend
|       |-- src/engine/          ATS scoring rules
|       |-- src/routes/          API endpoints
|       |-- src/services/        Parser and PDF report
|       |-- prisma/              MySQL schema
|       `-- test/                Automated tests
|-- docker-compose.yml           Local MySQL
|-- render.yaml                  Backend deployment
`-- README.md                    Setup guide"""

story += [P("2. Project Structure", h1), P("The project uses an npm workspace monorepo. The frontend and backend are separate applications inside one repository."), Preformatted(structure, code),
P("Important backend files", h2),
simple_table([["File", "Responsibility"], ["engine/analyzer.js", "Calculates all ATS section scores"], ["engine/sections.js", "Finds resume sections and contact details"], ["engine/jobMatch.js", "Compares resume and job description"], ["engine/jobSuggestions.js", "Ranks suitable job roles"], ["services/parser.js", "Extracts resume text"], ["services/report.js", "Creates the ATS PDF"], ["routes/analyses.js", "Handles upload, analysis, and report requests"]], [63*mm, 107*mm]), PageBreak()]

story += [P("3. How It Works", h1),
simple_table([["Step", "Process"], ["1", "The user opens http://localhost:5173 directly. No sign-in is required."], ["2", "The user uploads a resume and optionally pastes a job description."], ["3", "The Express API validates the file type and size."], ["4", "pdf-parse, mammoth, or UTF-8 reading extracts the resume text."], ["5", "The ATS engine detects sections, contact information, skills, bullets, action verbs, metrics, and readability signals."], ["6", "Twelve weighted categories are calculated and added to a score out of 100."], ["7", "Job-description requirements are compared with resume evidence."], ["8", "Suitable job roles are ranked from the skills listed in the resume."], ["9", "React displays the results, recommendations, job roles, and project analysis."], ["10", "The user can download the complete result as a PDF report."]], [17*mm, 153*mm]),
P("API endpoints", h2),
simple_table([["Method", "Endpoint", "Purpose"], ["GET", "/api/health", "Check API status"], ["POST", "/api/analyses/guest", "Upload and analyze resume"], ["POST", "/api/analyses/guest/report", "Create PDF report"]], [20*mm, 66*mm, 84*mm]), PageBreak()]

story += [P("4. ATS Score Structure", h1),
simple_table([["Category", "Points"], ["Contact information", "5"], ["Resume structure", "10"], ["Professional summary", "10"], ["Skills", "10"], ["Education", "10"], ["Experience", "15"], ["Projects", "15"], ["Certifications", "5"], ["Action verbs", "5"], ["Readability", "5"], ["Skill alignment", "5"], ["Job-description match", "5"], ["Total", "100"]], [130*mm, 40*mm]),
P("Scoring notes", h2), P("Skills written in the Skills section are recognized directly. The system does not require every skill to be repeated in Projects. Project quality is scored separately using title, technology stack, description, action verbs, and measurable results."),
P("Job suggestions", h2), P("Detected skills are compared with a fixed role catalog. The top matching roles show a fit percentage, matched skills, useful skills to learn, and a short reason. Example roles include Frontend Developer, Backend Developer, Full-Stack Developer, DevOps Engineer, Cloud Engineer, Data Analyst, Machine Learning Engineer, and Software Engineer."), PageBreak()]

story += [P("5. Running the Project", h1),
P("Local commands", h2), Preformatted("""npm install
npm run db:deploy -w apps/api
npm run dev""", code),
P("Open the frontend at http://localhost:5173. The API health endpoint is http://localhost:4000/api/health."),
P("Testing", h2), Preformatted("""npm test
npm run verify:local -w apps/api
npm run build""", code),
P("Deployment", h2), P("The frontend can be deployed on Vercel. The Express API can be deployed on Render. MySQL can use any compatible managed provider. The repository already contains Vercel, Render, Docker, Prisma, and environment configuration examples."),
P("Conclusion", h2), P("AI Resume Analyzer provides a complete resume-quality review without a paid AI dependency. It is transparent, inexpensive to run, responsive, and easy to extend with new skills, job roles, scoring rules, or report sections."),
Spacer(1, 10*mm), P("End of report", small)]

doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(OUT)
