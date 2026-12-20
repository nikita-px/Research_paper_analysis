const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');

const PYTHON_SCRIPT = path.join(__dirname, '..', 'python-nlp', 'extract_pdf.py');
const PAGE_HEADER_FOOTER_PATTERNS = [
  /^Page\s+\d+/i,
  /^\d+\s*$/,
  /^©/i,
  /^All rights reserved/i,
  /^ISBN[:\s\d-]+$/i,
  /^ISSN[:\s\d-]+$/i,
  /^DOI[:\s\S]+$/i,
  /^www\./i,
  /^https?:\/\//i,
  /^(IEEE|ACM|Springer|Elsevier|Journal|Conference|Proceedings|Lecture Notes in Computer Science)/i,
  /The EUROCALL Review/i,
  /Volume\s+\d+/i,
  /Vol\.\s*\d+/i,
  /Issue\s*\d+/i,
  /No\.\s*\d+/i
];

const removeParticipantRowsAndEmails = (text) => {
  return text
    .split('\n')
    .filter((line) => {
      const trimmed = line.trim();
      if (!trimmed) return true;
      if (/^\s*S\d+\s+(?:female|male)\b/i.test(trimmed)) return false;
      return true;
    })
    .join('\n')
    .replace(/\b[\w.%+-]+\s*@\s*[\w.-]+\.[a-zA-Z]{2,}\b/g, ' ');
};

const normalizeWhitespace = (text) => {
  if (typeof text !== 'string') return '';
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u2000-\u200B\u202F\u205F\u3000]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .trim();
};

const removeCorruptedSymbols = (text) => {
  return text
    .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F-\x9F]/g, ' ')
    .replace(/&[a-zA-Z]+;|&#\d+;/g, ' ')
    .replace(/([.,!?;:\-]){2,}/g, '$1')
    .replace(/\s+([.,!?;:\-])/g, '$1')
    .replace(/([A-Za-z])1(?=[A-Za-z])/g, '$1i')
    .replace(/\|(?=[A-Za-z])/g, '')
    .replace(/0O/g, 'O');
};

const removeReferenceSections = (text) => {
  const regex = /(^|\n)\s*(References|Bibliography|Works Cited)\s*(\n|$)/gi;
  let match;
  let splitIndex = -1;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > text.length * 0.5) {
      splitIndex = match.index;
      break;
    }
  }
  if (splitIndex !== -1) {
    return text.substring(0, splitIndex).trim();
  }
  return text;
};

const removeInlineCitations = (text) => {
  let cleaned = text;
  cleaned = cleaned.replace(/\[[\d,\s\-]+\]/g, ' ');
  cleaned = cleaned.replace(/\((?:[A-Z][A-Za-z'’&.,\s]+?,\s*\d{4}(?:;\s*[A-Z][A-Za-z'’&.,\s]+?,\s*\d{4})*)\)/g, ' ');
  cleaned = cleaned.replace(/\((?:\d{4};\s*)?\d{4}\)/g, ' ');
  return cleaned;
};

const removeCitationOnlyLines = (text) => {
  return text
    .split('\n')
    .filter((line) => {
      const trimmed = line.trim();
      if (!trimmed) return true;
      if (/^[\[\]\d,;\s\-\.\(\)]+$/.test(trimmed)) return false;
      if (/^(?:\(|\[)?[A-Z][A-Za-z'’&.,\s]+?,\s*\d{4}(?:;\s*[A-Z][A-Za-z'’&.,\s]+?,\s*\d{4})*(?:\)|\])?$/.test(trimmed)) return false;
      return true;
    })
    .join('\n');
};

const removeSurveyQuestions = (text) => {
  return text
    .split('\n')
    .filter((line) => {
      const trimmed = line.trim();
      if (!trimmed) return true;
      if (trimmed.length > 120) return true;
      if (/^(Why|Do you|How often|What is your|Which of the following|Rate your|Please rate|Select the|Describe your|On a scale of)/i.test(trimmed) && trimmed.endsWith('?')) {
        return false;
      }
      return true;
    })
    .join('\n');
};

const removeBulletsAndMarkers = (text) => {
  return text
    .split('\n')
    .map((line) => line.replace(/^[\u2022\u2023\u25E6\*\-\–\—\+]\s*/g, ''))
    .map((line) => line.replace(/[•▪▶♦◦]+/g, ''))
    .join('\n');
};

const removeHeadersFooters = (text) => {
  const lines = text.split('\n');
  const candidateCounts = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.length > 120) continue;
    candidateCounts[trimmed] = (candidateCounts[trimmed] || 0) + 1;
  }

  const repeatedHeaders = new Set(
    Object.entries(candidateCounts)
      .filter(([, count]) => count > 4)
      .map(([line]) => line)
  );

  return lines
    .filter((line) => {
      const trimmed = line.trim();
      if (!trimmed) return true;
      if (trimmed.match(/^Page\s+\d+/i)) return false;
      if (trimmed.match(/^\d+\s*$/)) return false;
      if (repeatedHeaders.has(trimmed)) return false;
      return !PAGE_HEADER_FOOTER_PATTERNS.some((pattern) => pattern.test(trimmed));
    })
    .join('\n');
};

const restoreParagraphs = (text) => {
  return text
    .split(/\n{2,}/g)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => block.replace(/\n+/g, ' '))
    .join('\n\n');
};

const separateHeadings = (text) => {
  const headings = [
    'Abstract', 'Introduction', 'Background', 'Related Work', 'Literature Review',
    'Methodology', 'Methods', 'Experimental Setup', 'Approach', 'Approach and Methods',
    'Results', 'Findings', 'Evaluation', 'Discussion', 'Conclusion', 'Summary',
    'Limitations', 'Future Work', 'Future Scope', 'Recommendations',
    'References', 'Bibliography', 'Works Cited', 'Acknowledgements'
  ];
  const pattern = new RegExp(`(^|\\n)\\s*((?:\\d+(?:\\.\\d+)*\\.?\\s+|[IVXLCDM]+\\.\\s+)?(?:${headings.join('|')})[^\\n]*)(?=\\n|$)`, 'gi');
  return text.replace(pattern, (match, p1, p2) => {
    return `${p1}\n\n${p2.trim()}\n\n`;
  });
};

const cleanExtractedText = (rawText) => {
  if (!rawText || typeof rawText !== 'string') return '';

  let cleaned = rawText;
  cleaned = removeReferenceSections(cleaned);
  cleaned = removeParticipantRowsAndEmails(cleaned);
  cleaned = normalizeWhitespace(cleaned);
  cleaned = removeCorruptedSymbols(cleaned);
  cleaned = removeInlineCitations(cleaned);
  cleaned = removeCitationOnlyLines(cleaned);
  cleaned = removeSurveyQuestions(cleaned);
  cleaned = removeBulletsAndMarkers(cleaned);
  cleaned = cleaned.replace(/(\w)-\n(\w)/g, '$1$2');
  cleaned = cleaned.replace(/\n–\s*\n/g, '\n');
  cleaned = cleaned.replace(/\n\s*\n/g, '\n\n');
  cleaned = removeHeadersFooters(cleaned);
  cleaned = separateHeadings(cleaned);
  cleaned = restoreParagraphs(cleaned);
  cleaned = cleaned.replace(/[ \t]{2,}/g, ' ');
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
  cleaned = cleaned.replace(/^(Abstract|Introduction|Background|Related Work|Literature Review|Methodology|Methods|Experimental Setup|Results|Discussion|Conclusion|Findings|Limitations|Future Work|References|Acknowledgements)(\s*\n)/gim, '$1\n');

  return cleaned
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

const pythonCommand = () => process.env.PYTHON || process.env.PYTHON3 || 'python';

const extractPdfWithPython = async (tempFilePath) => {
  const python = pythonCommand();
  const execution = spawnSync(python, [PYTHON_SCRIPT, tempFilePath], {
    encoding: 'utf8',
    maxBuffer: 120 * 1024 * 1024
  });

  if (execution.error) {
    throw execution.error;
  }

  if (execution.status !== 0) {
    const stderr = execution.stderr ? execution.stderr.toString().trim() : 'Unknown Python extraction error';
    throw new Error(stderr || 'Python PDF extraction failed');
  }

  const stdout = execution.stdout || '';
  try {
    const parsed = JSON.parse(stdout);
    return parsed.text || '';
  } catch (error) {
    throw new Error('Invalid output from Python PDF extractor: ' + error.message);
  }
};

const writeTempPdfFile = (buffer) => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'paper-extract-'));
  const tempFilePath = path.join(tempDir, `upload-${Date.now()}.pdf`);
  fs.writeFileSync(tempFilePath, buffer);
  return { tempDir, tempFilePath };
};

const cleanupTempFile = (tempDir) => {
  try {
    fs.rmSync(tempDir, { recursive: true, force: true });
  } catch (err) {
    console.warn('Failed to remove temp extraction folder:', err.message);
  }
};

const extractPdfWithPdfParse = async (buffer) => {
  try {
    const data = await pdf(buffer);
    return data.text || '';
  } catch (err) {
    console.warn('pdf-parse extraction failed, returning empty:', err.message);
    return '';
  }
};

const extractDocx = async (buffer) => {
  try {
    const data = await mammoth.extractRawText({ buffer });
    return data.value || '';
  } catch (err) {
    throw new Error('DOCX extraction failed: ' + err.message);
  }
};

const extractText = async (buffer, mimetype) => {
  let rawText = '';
  let tempContext = null;
  let parserUsed = 'Unknown';

  try {
    if (mimetype === 'application/pdf') {
      tempContext = writeTempPdfFile(buffer);
      try {
        rawText = await extractPdfWithPython(tempContext.tempFilePath);
        parserUsed = 'Python robust_extract';
      } catch (pythonError) {
        console.warn('Python PDF extractor failed, falling back to pdf-parse:', pythonError.message);
        rawText = await extractPdfWithPdfParse(buffer);
        parserUsed = 'pdf-parse fallback';
      }
    } else if (
      mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      mimetype === 'application/msword'
    ) {
      rawText = await extractDocx(buffer);
      parserUsed = 'Mammoth DOCX';
    } else {
      throw new Error('Unsupported file type. Please upload PDF or DOCX.');
    }

    // STEP 1 - Add extraction validation
    if (!rawText || rawText.trim().length < 50) {
      throw new Error('No readable text found in PDF');
    }

    // STEP 6 - Add debug logging
    console.log(`[DEBUG LOGGING] Extracted text length: ${rawText.length} characters.`);
    console.log(`[DEBUG LOGGING] Parser used: ${parserUsed}`);

    const cleanedText = cleanExtractedText(rawText);

    // STEP 6 - Add debug logging
    console.log(`[DEBUG LOGGING] Cleaned text length: ${cleanedText.trim().length} characters.`);

    // STEP 7 - Add cleaning safety
    if (cleanedText.trim().length < 100) {
      throw new Error('Text cleaning removed too much content');
    }

    return cleanedText;
  } finally {
    if (tempContext) {
      cleanupTempFile(tempContext.tempDir);
    }
  }
};

module.exports = { extractText, cleanExtractedText };
