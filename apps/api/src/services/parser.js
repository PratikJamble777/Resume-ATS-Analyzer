import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import { cleanText } from '../utils/text.js';

export async function parseResume(file) {
  let text;
  if (file.mimetype === 'application/pdf') {
    text = (await pdf(file.buffer)).text;
  } else if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    text = (await mammoth.extractRawText({ buffer: file.buffer })).value;
  } else {
    text = file.buffer.toString('utf8');
  }
  const cleaned = cleanText(text);
  if (cleaned.length < 80) {
    const error = new Error('We could not extract enough text. Please upload a text-based PDF, DOCX, or TXT file.');
    error.status = 422;
    throw error;
  }
  return cleaned;
}
