import fitz  # PyMuPDF
from typing import List, Dict

def extract_and_chunk_pdf(file_path: str, chunk_size: int = 500, overlap: int = 50) -> List[Dict]:
    """
    Extracts text from a PDF and splits it into overlapping chunks of words.
    Maintains page number mapping.
    """
    doc = fitz.open(file_path)
    chunks = []
    
    for page_num in range(len(doc)):
        page = doc.load_page(page_num)
        text = page.get_text("text")
        
        words = text.split()
        if not words:
            continue
            
        start = 0
        while start < len(words):
            end = min(start + chunk_size, len(words))
            chunk_text = " ".join(words[start:end])
            
            chunks.append({
                "page_num": page_num + 1,
                "text": chunk_text
            })
            
            start += (chunk_size - overlap)
            
    return chunks
