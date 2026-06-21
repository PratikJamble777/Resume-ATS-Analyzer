import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { parseResume } from '../services/parser.js';
import { analyzeResume } from '../engine/analyzer.js';
import { createReport } from '../services/report.js';
import { prisma } from '../lib/prisma.js';

const router = Router();
const allowed = new Set(['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']);
const upload = multer({
  storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => callback(allowed.has(file.mimetype) ? null : new Error('Only PDF, DOCX, and TXT resumes are supported'), allowed.has(file.mimetype)),
});

router.post('/guest', upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Resume file is required' });
    const jobDescription = String(req.body.jobDescription || '').slice(0, 30000);
    const resumeText = await parseResume(req.file);
    const result = analyzeResume(resumeText, jobDescription);
    res.status(201).json({ analysis: { id: null, guest: true, fileName: req.file.originalname, createdAt: new Date().toISOString(), ...result } });
  } catch (error) { next(error); }
});

router.post('/guest/report', async (req, res, next) => {
  try {
    const { analysis, fileName = 'resume.pdf' } = req.body || {};
    if (!analysis?.sectionScores || !Array.isArray(analysis.recommendations)) return res.status(400).json({ message: 'Valid analysis data is required' });
    const pdf = await createReport(analysis, { fileName: String(fileName).slice(0, 200) });
    res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="ats-report.pdf"', 'Content-Length': pdf.length }).send(pdf);
  } catch (error) { next(error); }
});

router.use(requireAuth);

router.post('/', upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Resume file is required' });
    const jobDescription = String(req.body.jobDescription || '').slice(0, 30000);
    const resumeText = await parseResume(req.file);
    const result = analyzeResume(resumeText, jobDescription);
    const analysis = await prisma.analysis.create({ data: {
      userId: req.user.id, fileName: req.file.originalname, jobDescription: jobDescription || null,
      resumeText, overallScore: result.overallScore, jobMatchScore: result.jobMatch.score, result,
    }});
    res.status(201).json({ analysis: { id: analysis.id, fileName: analysis.fileName, createdAt: analysis.createdAt, ...result } });
  } catch (error) { next(error); }
});

router.get('/', async (req, res, next) => {
  try {
    const analyses = await prisma.analysis.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' }, take: 30, select: { id: true, fileName: true, overallScore: true, jobMatchScore: true, createdAt: true } });
    res.json({ analyses });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const item = await prisma.analysis.findFirst({ where: { id: req.params.id, userId: req.user.id } });
    if (!item) return res.status(404).json({ message: 'Analysis not found' });
    res.json({ analysis: { id: item.id, fileName: item.fileName, createdAt: item.createdAt, ...item.result } });
  } catch (error) { next(error); }
});

router.get('/:id/report', async (req, res, next) => {
  try {
    const item = await prisma.analysis.findFirst({ where: { id: req.params.id, userId: req.user.id } });
    if (!item) return res.status(404).json({ message: 'Analysis not found' });
    const pdf = await createReport(item.result, { fileName: item.fileName });
    res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="ats-report-${item.id}.pdf"`, 'Content-Length': pdf.length }).send(pdf);
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await prisma.analysis.deleteMany({ where: { id: req.params.id, userId: req.user.id } });
    if (!deleted.count) return res.status(404).json({ message: 'Analysis not found' });
    res.status(204).end();
  } catch (error) { next(error); }
});

export default router;
