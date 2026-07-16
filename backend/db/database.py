import os
import faiss
import numpy as np
from motor.motor_asyncio import AsyncIOMotorClient
from core.config import settings

class Database:
    client: AsyncIOMotorClient = None
    db = None
    faiss_index = None

    def connect(self):
        # Initialize MongoDB
        self.client = AsyncIOMotorClient(settings.MONGODB_URI)
        self.db = self.client[settings.DATABASE_NAME]
        
        # Initialize FAISS Index
        # We will use IndexFlatL2 for inner product / cosine similarity, 
        # or IndexFlatIP with normalized vectors for exactly cosine similarity.
        # Sentence transformers default all-MiniLM-L6-v2 outputs 384 dim vectors
        self.embedding_dim = 384 
        
        if os.path.exists(settings.FAISS_INDEX_PATH):
            self.faiss_index = faiss.read_index(settings.FAISS_INDEX_PATH)
        else:
            # Using IndexFlatIP for Cosine Similarity (requires normalized vectors)
            self.faiss_index = faiss.IndexFlatIP(self.embedding_dim)
            # Add an IndexIDMap to keep track of MongoDB chunk IDs if we want, 
            # Or map the FAISS ID (0, 1, 2...) directly to MongoDB integer IDs.
            self.faiss_index = faiss.IndexIDMap(self.faiss_index)

    def close(self):
        if self.client:
            self.client.close()

    def save_faiss_index(self):
        if self.faiss_index:
            faiss.write_index(self.faiss_index, settings.FAISS_INDEX_PATH)

db = Database()
