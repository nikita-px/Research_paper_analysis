import argparse
import json
import re
import sys

try:
    import fitz
except ImportError:
    fitz = None

try:
    import pdfplumber
except ImportError:
    pdfplumber = None

try:
    from unstructured.partition.auto import partition
except ImportError:
    partition = None

try:
    import pytesseract
    from PIL import Image
    import io
    import os
    import shutil
except ImportError:
    pytesseract = None

PAGE_HEADER_FOOTER_CANDIDATES = [
    r"^Page\s+\d+",
    r"^\d+\s*$",
    r"^©.*$",
    r"^All rights reserved.*$",
    r"^ISBN[:\s\d-]+$",
    r"^ISSN[:\s\d-]+$",
    r"^DOI[:\s\S]+$",
    r"^www\.[^\s]+$",
    r"^https?://[^\s]+$"
]


def normalize_whitespace(text: str) -> str:
    text = text.replace('\r\n', '\n').replace('\r', '\n')
    text = text.replace('\u00A0', ' ')
    text = re.sub(r'[\u2000-\u200B\u202F\u205F\u3000]', ' ', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()


def remove_corrupted_symbols(text: str) -> str:
    text = re.sub(r'[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F-\x9F]', ' ', text)
    text = re.sub(r'&[a-zA-Z]+;|&#\d+;', ' ', text)
    text = re.sub(r'([.,!?;:\-]){2,}', r'\1', text)
    text = re.sub(r'\s+([.,!?;:\-])', r'\1', text)
    text = re.sub(r'(?<=\w)-\n(?=\w)', '', text)
    text = re.sub(r'\n-\s*\n', '\n', text)
    text = re.sub(r'([A-Za-z])1(?=[A-Za-z])', r'\1i', text)
    return text


def remove_headers_and_footers(text: str) -> str:
    lines = [line.strip() for line in text.split('\n')]
    candidate_counts = {}
    for line in lines:
        if not line or len(line) > 120:
            continue
        candidate_counts[line] = candidate_counts.get(line, 0) + 1

    repeated_candidates = {line for line, count in candidate_counts.items() if count > 4}
    cleaned_lines = []

    for line in lines:
        if line in repeated_candidates:
            continue
        if any(re.match(pattern, line, re.IGNORECASE) for pattern in PAGE_HEADER_FOOTER_CANDIDATES):
            continue
        cleaned_lines.append(line)

    cleaned = '\n'.join(cleaned_lines)
    cleaned = re.sub(r'\n{2,}', '\n\n', cleaned)
    return cleaned


def fix_hyphenation(text: str) -> str:
    return re.sub(r'(?<=[A-Za-z])-[\n\r]+(?=[A-Za-z])', '', text)


def remove_reference_sections(text: str) -> str:
    pattern = re.compile(r'(^|\n)\s*(References|Bibliography|Works Cited)\s*(\n|$)', re.IGNORECASE)
    matches = list(pattern.finditer(text))
    split_index = -1
    for match in matches:
        if match.start() > len(text) * 0.5:
            split_index = match.start()
            break
    if split_index != -1:
        return text[:split_index].strip()
    return text.strip()


def remove_inline_citations(text: str) -> str:
    text = re.sub(r'\[[\d,\s\-]+\]', ' ', text)
    text = re.sub(r'\((?:[A-Z][A-Za-z\'’&.,\s]+?,\s*\d{4}(?:;\s*[A-Z][A-Za-z\'’&.,\s]+?,\s*\d{4})*)\)', ' ', text)
    text = re.sub(r'\(\d{4}\)', ' ', text)
    return text


def clean_text(text: str) -> str:
    text = remove_reference_sections(text)
    text = normalize_whitespace(text)
    text = remove_corrupted_symbols(text)
    text = remove_inline_citations(text)
    text = fix_hyphenation(text)
    text = remove_headers_and_footers(text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    if len(text) < 20:
        return text
    return text.strip()


def extract_with_fitz(path: str) -> str:
    if not fitz:
        raise ImportError('PyMuPDF (fitz) is not installed')
    document = fitz.open(path)
    pages = []
    for page in document:
        pages.append(page.get_text('text'))
    return '\n'.join(pages)


def extract_with_pdfplumber(path: str) -> str:
    if not pdfplumber:
        raise ImportError('pdfplumber is not installed')
    pages = []
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            text = page.extract_text() or ''
            pages.append(text)
    return '\n'.join(pages)


def extract_with_unstructured(path: str) -> str:
    if not partition:
        raise ImportError('unstructured is not installed')
    elements = partition(filename=path)
    return '\n'.join([element.text for element in elements if getattr(element, 'text', None)])


if pytesseract:
    # Try to locate tesseract binary if not already in PATH on Windows
    if not shutil.which("tesseract"):
        possible_paths = [
            r"C:\Program Files\Tesseract-OCR\tesseract.exe",
            r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
            r"C:\Users\Nikita Tayade\AppData\Local\Programs\Tesseract-OCR\tesseract.exe",
            r"C:\Users\Nikita Tayade\AppData\Local\Tesseract-OCR\tesseract.exe",
            r"C:\Users\Nikita Tayade\AppData\Local\Programs\Python\Tesseract-OCR\tesseract.exe"
        ]
        for p in possible_paths:
            if os.path.exists(p):
                pytesseract.pytesseract.tesseract_cmd = p
                sys.stderr.write(f"Configured Tesseract path: {p}\n")
                break

def extract_with_ocr(path: str) -> str:
    if not fitz:
        raise ImportError("PyMuPDF (fitz) is required for OCR fallback")
    if not pytesseract:
        raise ImportError("pytesseract and PIL (Pillow) are required for OCR fallback")
    if not shutil.which("tesseract") and not getattr(pytesseract.pytesseract, 'tesseract_cmd', None):
        raise FileNotFoundError("Tesseract-OCR binary not found in PATH or standard installation directories. Please install Tesseract-OCR to enable OCR extraction.")

    sys.stderr.write("Attempting OCR fallback on PDF...\n")
    document = fitz.open(path)
    pages = []
    for i, page in enumerate(document):
        sys.stderr.write(f"Performing OCR on page {i+1}/{len(document)}...\n")
        pix = page.get_pixmap(dpi=150)
        img_data = pix.tobytes("png")
        img = Image.open(io.BytesIO(img_data))
        img = img.convert('L')
        text = pytesseract.image_to_string(img)
        pages.append(text)
    return '\n'.join(pages)

def robust_extract(path: str) -> tuple[str, str]:
    strategies = [
        ("PyMuPDF", extract_with_fitz),
        ("pdfplumber", extract_with_pdfplumber),
        ("unstructured", extract_with_unstructured)
    ]
    last_error = None
    for name, extractor in strategies:
        try:
            sys.stderr.write(f"Trying extractor: {name}\n")
            text = extractor(path)
            extracted_len = len(text.strip()) if text else 0
            sys.stderr.write(f"Extractor {name} extracted {extracted_len} characters.\n")
            if text and extracted_len >= 50:
                sys.stderr.write(f"Successfully extracted text with {name}.\n")
                return text, name
        except Exception as exc:
            sys.stderr.write(f"Extractor {name} failed: {str(exc)}\n")
            last_error = exc

    sys.stderr.write("Standard extractors returned empty or insufficient text. Trying OCR fallback...\n")
    try:
        text = extract_with_ocr(path)
        extracted_len = len(text.strip()) if text else 0
        sys.stderr.write(f"OCR extractor extracted {extracted_len} characters.\n")
        if text and extracted_len >= 50:
            sys.stderr.write("Successfully extracted text using OCR fallback.\n")
            return text, "pytesseract_ocr"
    except Exception as exc:
        sys.stderr.write(f"OCR fallback failed: {str(exc)}\n")
        last_error = exc

    if last_error:
        raise last_error
    raise ValueError('No readable text extracted from PDF')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Extract text from PDF with robust Python extractors.')
    parser.add_argument('pdf_path', help='Path to PDF file')
    args = parser.parse_args()

    try:
        extracted, parser_name = robust_extract(args.pdf_path)
        if not extracted or len(extracted.strip()) < 50:
            raise ValueError("No readable text extracted from PDF")
            
        sys.stderr.write(f"Extracted text length: {len(extracted)}\n")
        sys.stderr.write(f"Parser used: {parser_name}\n")
        
        cleaned = clean_text(extracted)
        sys.stderr.write(f"Cleaned text length: {len(cleaned)}\n")
        
        if len(cleaned) < 100:
            raise ValueError("Text cleaning removed too much content")
            
        sys.stdout.write(json.dumps({'text': cleaned}, ensure_ascii=False))
    except Exception as error:
        sys.stderr.write(str(error))
        sys.exit(1)
