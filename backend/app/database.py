from pymongo import MongoClient, ASCENDING
from .config import MONGO_URI, MONGO_DATABASE

client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
db = client[MONGO_DATABASE]
vocabulary_collection = db["vocabulary"]

# Keep one normalized entry per word.
vocabulary_collection.create_index([("word_key", ASCENDING)], unique=True)
