from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from fastapi.responses import FileResponse
from typing import Optional, List
import os
import shutil
import numpy as np
from pydantic import BaseModel
from bson import ObjectId

from core.config import settings
from db.database import db
from services.pdf_extractor import extract_and_chunk_pdf
from services.nlp_pipeline import get_embedding, expand_query

router = APIRouter()

class UpdateDocument(BaseModel):
    subject: Optional[str] = None
    class_level: Optional[str] = None
    chapter: Optional[str] = None

@router.put("/documents/{doc_id}")
async def update_document(doc_id: str, data: UpdateDocument):
    """Update document metadata in both documents and chunks collections."""
    try:
        obj_id = ObjectId(doc_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid document ID")

    # Check if document exists
    doc = await db.db.documents.find_one({"_id": obj_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Prepare update data for documents collection
    doc_update = {}
    if data.subject is not None: doc_update["subject"] = data.subject
    if data.class_level is not None: doc_update["class_level"] = data.class_level
    if data.chapter is not None: doc_update["chapter"] = data.chapter

    if not doc_update:
        return {"message": "No changes provided"}

    # Update documents collection
    await db.db.documents.update_one({"_id": obj_id}, {"$set": doc_update})

    # Prepare update data for chunks collection (metadata only)
    chunk_update = {}
    if data.subject is not None: chunk_update["subject"] = data.subject
    if data.class_level is not None: chunk_update["class_level"] = data.class_level
    if data.chapter is not None: chunk_update["chapter"] = data.chapter

    # Update all chunks associated with this doc_id
    await db.db.chunks.update_many({"document_id": doc_id}, {"$set": chunk_update})

    return {"message": f"Updated metadata for document '{doc.get('filename')}'"}

class SearchQuery(BaseModel):
    query: str
    subject: Optional[str] = None
    class_level: Optional[str] = None
    chapter: Optional[str] = None
    page: int = 1
    page_size: int = 10

@router.post("/upload")
async def upload_pdf(
    file: UploadFile = File(...),
    subject: str = Form(...),
    class_level: str = Form(...),
    chapter: str = Form(...),
):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
        
    file_path = os.path.join(settings.UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Extract text and chunk
    chunks = extract_and_chunk_pdf(file_path)
    
    doc_meta = {
        "filename": file.filename,
        "subject": subject,
        "class_level": class_level,
        "chapter": chapter,
        "filepath": file_path
    }
    
    doc_id = str((await db.db.documents.insert_one(doc_meta)).inserted_id)
    
    faiss_vectors = []
    faiss_ids = []
    
    # Start chunk ID where FAISS left off
    start_id = db.faiss_index.ntotal if db.faiss_index else 0
    
    mongo_chunks = []
    for i, c in enumerate(chunks):
        chunk_id = start_id + i
        text = c["text"]
        
        # Compute Embedding
        embedding = get_embedding(text)
        faiss_vectors.append(embedding)
        faiss_ids.append(chunk_id)
        
        mongo_chunks.append({
            "chunk_id": chunk_id,
            "document_id": doc_id,
            "page_num": c["page_num"],
            "text": text,
            "subject": subject,
            "class_level": class_level,
            "chapter": chapter,
        })
        
    if mongo_chunks:
        await db.db.chunks.insert_many(mongo_chunks)
        vector_array = np.array(faiss_vectors).astype('float32')
        id_array = np.array(faiss_ids).astype('int64')
        db.faiss_index.add_with_ids(vector_array, id_array)
        
    return {"message": "Upload successful", "chunks_processed": len(chunks)}


@router.post("/search")
async def search(params: SearchQuery):
    try:
        if not params.query.strip():
            return {"results": [], "total": 0}
            
        # Expand query for semantic search
        expanded_query = expand_query(params.query)
        query_vector = get_embedding(expanded_query).astype('float32')
        
        # Retrieve top K from FAISS
        k = 50  # get a larger pool to filter
        distances, indices = db.faiss_index.search(np.array([query_vector]), k)
        
        if len(indices[0]) == 0 or indices[0][0] == -1:
            return {"results": [], "total": 0}
            
        # Build match condition
        match_cond = {"chunk_id": {"$in": indices[0].tolist()}}
        if params.subject:
            match_cond["subject"] = params.subject
        if params.class_level:
            match_cond["class_level"] = params.class_level
        if params.chapter:
            match_cond["chapter"] = params.chapter
            
        # Fetch from Mongo
        chunks = await db.db.chunks.find(match_cond).to_list(length=100)
        
        # Map back distances (relevance score)
        distance_map = {idx: float(dist) for idx, dist in zip(indices[0], distances[0])}
        
        results = []
        for c in chunks:
            score = distance_map.get(c["chunk_id"], 0)
            
            results.append({
                "text": str(c.get("text")),
                "subject": str(c.get("subject")),
                "class_level": str(c.get("class_level")),
                "chapter": str(c.get("chapter")),
                "page_num": int(c.get("page_num", 1)),
                "score": score,
                "document_id": str(c.get("document_id"))
            })
            
        # Sort results
        results = sorted(results, key=lambda x: x["score"], reverse=True)
        
        # Pagination
        start = (params.page - 1) * params.page_size
        end = start + params.page_size
        paged_results = results[start:end]
        
        return {
            "results": paged_results,
            "total": len(results),
            "page": params.page,
            "page_size": params.page_size
        }
    except Exception as e:
        import traceback
        raise HTTPException(status_code=500, detail=traceback.format_exc())

@router.get("/suggestions")
async def suggestions(q: str):
    # Simple autocomplete based on common NCERT query patterns
    base = q.strip()
    return {"suggestions": [
        f"{base} definition",
        f"{base} examples",
        f"{base} chapter",
        f"{base} class 10",
    ]}


@router.get("/documents")
async def list_documents():
    """Return all indexed documents with their chunk counts."""
    try:
        docs = await db.db.documents.find({}).to_list(length=500)
        result = []
        for doc in docs:
            doc_id = str(doc["_id"])
            chunk_count = await db.db.chunks.count_documents({"document_id": doc_id})
            result.append({
                "id": doc_id,
                "filename": doc.get("filename", "Unknown"),
                "subject": doc.get("subject", ""),
                "class_level": doc.get("class_level", ""),
                "chapter": doc.get("chapter", ""),
                "chunks": chunk_count,
            })
        return {"documents": result}
    except Exception as e:
        import traceback
        raise HTTPException(status_code=500, detail=traceback.format_exc())


@router.delete("/documents/{doc_id}")
async def delete_document(doc_id: str):
    """Delete a document and all its chunks from MongoDB."""
    try:
        obj_id = ObjectId(doc_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid document ID")

    doc = await db.db.documents.find_one({"_id": obj_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Get all chunk_ids for this document so we can remove from FAISS
    chunks = await db.db.chunks.find({"document_id": doc_id}).to_list(length=10000)
    chunk_ids = [c["chunk_id"] for c in chunks if "chunk_id" in c]

    # Remove from MongoDB
    await db.db.chunks.delete_many({"document_id": doc_id})
    await db.db.documents.delete_one({"_id": obj_id})

    # Remove from FAISS if possible
    if chunk_ids and db.faiss_index:
        try:
            id_array = np.array(chunk_ids, dtype='int64')
            db.faiss_index.remove_ids(id_array)
            db.save_faiss_index()
        except Exception:
            pass  # Not all FAISS index types support remove_ids; silently continue

    # Optionally remove uploaded file
    file_path = doc.get("filepath", "")
    if file_path and os.path.exists(file_path):
        try:
            os.remove(file_path)
        except OSError:
            pass

    return {"message": f"Deleted document '{doc.get('filename')}' and {len(chunk_ids)} chunks."}


@router.get("/documents/{doc_id}/download")
async def download_document(doc_id: str):
    """Download/serve the PDF document."""
    try:
        obj_id = ObjectId(doc_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid document ID")

    doc = await db.db.documents.find_one({"_id": obj_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    file_path = doc.get("filepath", "")
    if not file_path or not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Document file not found")

    filename = doc.get("filename", "document.pdf")
    return FileResponse(
        path=file_path,
        filename=filename,
        media_type="application/pdf"
    )
