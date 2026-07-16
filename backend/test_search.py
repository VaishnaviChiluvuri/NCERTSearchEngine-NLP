import asyncio
from core.config import settings
from db.database import db
from services.nlp_pipeline import expand_query, get_embedding
import numpy as np

async def main():
    db.connect()
    print("ntotal in FAISS:", db.faiss_index.ntotal if db.faiss_index else 0)
    
    query = "science"
    print("Expanding query...")
    try:
        expanded = expand_query(query)
    except Exception as e:
        print("Error in expand_query:", e)
        return
        
    print("Expanded:", expanded)
    vec = get_embedding(expanded).astype('float32')
    
    try:
        print("Searching FAISS...")
        distances, indices = db.faiss_index.search(np.array([vec]), 50)
        print("Indices:", indices)
    except Exception as e:
        print("Error in FAISS search:", e)
        return
        
    print("Fetching from Mongo...")
    try:
        match_cond = {"chunk_id": {"$in": indices[0].tolist()}}
        chunks = await db.db.chunks.find(match_cond).to_list(length=100)
        print("Chunks found:", len(chunks))
    except Exception as e:
        print("Error in Mongo:", e)

if __name__ == "__main__":
    asyncio.run(main())
