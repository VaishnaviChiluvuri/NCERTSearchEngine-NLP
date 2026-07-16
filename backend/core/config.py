import os
from pydantic import BaseModel

class Settings(BaseModel):
    PROJECT_NAME: str = "NCERT Semantic Search Engine"
    API_V1_STR: str = "/api/v1"
    MONGODB_URI: str = os.environ.get("MONGODB_URI", "mongodb://localhost:27017")
    DATABASE_NAME: str = os.environ.get("DATABASE_NAME", "ncert_search")
    FAISS_INDEX_PATH: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "faiss_index.bin")
    UPLOAD_DIR: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")

settings = Settings()
