# 📚 NCERT Semantic Search Engine

An AI-powered web application that allows users to upload NCERT PDF textbooks and search their content using **semantic search** instead of traditional keyword matching.

Unlike normal search engines that only find exact words, this application understands the **meaning and context** of a user's query. It uses Natural Language Processing (NLP), sentence embeddings, and vector similarity search to retrieve the most relevant sections from uploaded textbooks.

---

# 📖 Table of Contents

- Project Overview
- Features
- How It Works
- Tech Stack
- Project Structure
- Installation
- API Endpoints
- Future Improvements
- Author

---

# 📌 Project Overview

Searching large textbooks manually can be time-consuming because users often don't know the exact keywords they are looking for.

This project solves that problem by allowing users to search using natural language.

For example,

Instead of searching:

> "Photosynthesis"

Users can search:

> "How do plants prepare their food?"

The application understands that both have similar meanings and returns the correct textbook section.

The system performs semantic search by converting both textbook content and user queries into vector embeddings and comparing their similarity using FAISS.

---

# ✨ Features

### 📄 PDF Upload

Users can upload NCERT textbooks in PDF format.

---

### 📚 Automatic Text Extraction

The application extracts text from uploaded PDFs.

---

### 🧠 Semantic Search

Search is based on meaning instead of exact keyword matching.

---

### ⚡ Fast Vector Search

FAISS is used to quickly retrieve the most relevant text chunks.

---

### 🗂 Metadata Management

Each uploaded document stores metadata such as

- Subject
- Class
- Chapter
- File Name

Users can edit this information whenever needed.

---

### 🔍 Advanced Search Filters

Search results can be filtered using

- Subject
- Class
- Chapter

---

### 💾 Save Search Results

Users can save useful search results locally in the browser.

---

### 🗑 Document Management

Users can

- Upload
- View
- Edit metadata
- Delete documents

---

# ⚙️ How the Application Works

The complete workflow is shown below.

```
        Upload PDF
             │
             ▼
     Extract Text from PDF
             │
             ▼
      Split into Chunks
             │
             ▼
Generate Sentence Embeddings
             │
             ▼
 Store Embeddings in FAISS
             │
             ▼
 Store Metadata in MongoDB
             │
             ▼
      User enters Query
             │
             ▼
Generate Query Embedding
             │
             ▼
Compare with FAISS Index
             │
             ▼
 Return Most Relevant Results
```

---

# 🛠 Tech Stack

## Frontend

The frontend provides the user interface where users interact with the application.

### React.js

Used to build reusable and interactive user interface components.

Examples include

- Upload Page
- Search Page
- Document Management
- Saved Results

---

### Vite

Used as the frontend build tool.

Advantages:

- Faster startup
- Fast Hot Module Reloading
- Lightweight development environment

---

### Tailwind CSS

Used for designing responsive and modern user interfaces without writing large CSS files.

---

### Axios

Used to communicate with the FastAPI backend through REST APIs.

Examples:

- Upload PDF
- Search
- Edit Metadata
- Delete Documents

---

# Backend

The backend contains the business logic of the application.

### FastAPI

FastAPI is used to create REST APIs.

It handles

- PDF uploads
- Search requests
- Metadata updates
- Document deletion
- Communication with MongoDB
- Communication with FAISS

---

### Python

Python is used because it has excellent libraries for

- NLP
- AI
- Machine Learning
- PDF Processing

---

### Uvicorn

Runs the FastAPI application as an ASGI server.

---

# AI / Machine Learning

These technologies power the semantic search.

### Sentence Transformers

Converts sentences into dense vector embeddings.

These embeddings capture the meaning of text instead of just words.

Example

Question:

> "How do plants make food?"

Book Text:

> "Photosynthesis is the process by which plants prepare food."

Both embeddings become very similar.

---

### Hugging Face Transformers

Provides pre-trained transformer models used by Sentence Transformers.

---

### FAISS

FAISS (Facebook AI Similarity Search) is a vector database used for extremely fast similarity search.

Instead of searching through every paragraph manually, FAISS quickly finds the closest embeddings.

---

# Database

### MongoDB

Stores document metadata including

- Subject
- Class
- Chapter
- File Name
- Upload Details

The actual embeddings are stored in FAISS.

---

# PDF Processing

### PyMuPDF (fitz)

Extracts text from uploaded PDF files before indexing.

---

# 📂 Project Structure

```
NCERT-Semantic-Search
│
├── backend
│   ├── api
│   ├── core
│   ├── db
│   ├── services
│   ├── uploads
│   ├── main.py
│   ├── requirements.txt
│   └── faiss_index.bin
│
├── frontend
│   ├── public
│   ├── src
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── index.html
│
└── README.md
```

---

# 🚀 Installation

## Clone Repository

```bash
git clone https://github.com/yourusername/NCERT-Semantic-Search.git

cd NCERT-Semantic-Search
```

---

## Backend Setup

```bash
cd backend

python -m venv venv
```

Activate virtual environment

Windows

```bash
venv\Scripts\activate
```

Linux/Mac

```bash
source venv/bin/activate
```

Install dependencies

```bash
pip install -r requirements.txt
```

Run backend

```bash
uvicorn main:app --reload
```

Backend runs on

```
http://localhost:8000
```

---

## Frontend Setup

Open another terminal.

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on

```
http://localhost:5173
```

---

# 🔗 API Endpoints

| Method | Endpoint | Description |
|----------|----------------|----------------------------|
| POST | /upload | Upload PDF |
| POST | /search | Semantic Search |
| GET | /documents | Get all uploaded documents |
| PUT | /documents/{id} | Update metadata |
| DELETE | /documents/{id} | Delete document |

---

# 🎯 Future Improvements

- User Authentication
- OCR support for scanned PDFs
- Chat with PDF using LLMs
- Multi-language Search
- Voice Search
- Search History
- Cloud Deployment
- AI-generated Summaries

---

# 👩‍💻 Author

**Vaishnavi Chiluvuri**

B.Tech Computer Science Engineering

Interested in

- Artificial Intelligence
- Machine Learning
- Full Stack Development
- NLP
- Intelligent Search Systems

---

# ⭐ If you found this project useful, consider giving it a star.
