import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
MONGO_DATABASE = os.getenv("MONGO_DATABASE", "english_teacher")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "business-agent:latest")
OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://localhost:11434")
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
