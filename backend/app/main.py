from datetime import datetime, timezone
from bson import ObjectId
from bson.errors import InvalidId
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pymongo.errors import PyMongoError, DuplicateKeyError
from ollama import ResponseError

from .config import FRONTEND_ORIGIN
from .database import client, vocabulary_collection
from .schemas import ExplainRequest, SaveVocabularyRequest
from .teacher import explain_word

app = FastAPI(
    title="English Teacher API",
    description="Local AI English learning assistant",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN, "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def serialize(item):
    return {
        "id": str(item["_id"]),
        "word": item.get("word", ""),
        "explanation": item.get("explanation", ""),
        "created_at": item.get("created_at"),
        "updated_at": item.get("updated_at"),
    }

@app.get("/")
def home():
    return {"message": "English Teacher API is running"}

@app.get("/api/health")
def health():
    status = {"api": "ok", "mongodb": "error", "ollama": "not_checked"}
    try:
        client.admin.command("ping")
        status["mongodb"] = "ok"
    except Exception as exc:
        status["mongodb_error"] = str(exc)
    return status

@app.get("/api/dashboard")
def dashboard():
    try:
        total = vocabulary_collection.count_documents({})
        recent = [serialize(x) for x in vocabulary_collection.find().sort("created_at", -1).limit(5)]
        return {"total_words": total, "recent_words": recent}
    except PyMongoError as exc:
        raise HTTPException(status_code=503, detail=f"MongoDB error: {exc}")

@app.post("/api/vocabulary/explain")
def explain(request: ExplainRequest):
    word = request.word.strip()
    if not word:
        raise HTTPException(status_code=400, detail="Please enter a word.")
    try:
        return {"word": word, "explanation": explain_word(word)}
    except ResponseError as exc:
        raise HTTPException(status_code=502, detail=f"Ollama error: {exc}")
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Could not contact Ollama: {exc}")

@app.get("/api/vocabulary")
def list_vocabulary(search: str = ""):
    try:
        query = {}
        if search.strip():
            query = {"word": {"$regex": search.strip(), "$options": "i"}}
        items = vocabulary_collection.find(query).sort("created_at", -1)
        return [serialize(x) for x in items]
    except PyMongoError as exc:
        raise HTTPException(status_code=503, detail=f"MongoDB error: {exc}")

@app.post("/api/vocabulary")
def save_vocabulary(request: SaveVocabularyRequest):
    word = request.word.strip()
    word_key = word.casefold()
    now = datetime.now(timezone.utc)
    try:
        vocabulary_collection.update_one(
            {"word_key": word_key},
            {
                "$set": {
                    "word": word,
                    "word_key": word_key,
                    "explanation": request.explanation,
                    "updated_at": now,
                },
                "$setOnInsert": {"created_at": now},
            },
            upsert=True,
        )
        item = vocabulary_collection.find_one({"word_key": word_key})
        return serialize(item)
    except DuplicateKeyError:
        raise HTTPException(status_code=409, detail="This word already exists.")
    except PyMongoError as exc:
        raise HTTPException(status_code=503, detail=f"MongoDB error: {exc}")

@app.delete("/api/vocabulary/{item_id}")
def delete_vocabulary(item_id: str):
    try:
        object_id = ObjectId(item_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid vocabulary ID.")
    result = vocabulary_collection.delete_one({"_id": object_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Word not found.")
    return {"message": "Vocabulary item deleted."}
