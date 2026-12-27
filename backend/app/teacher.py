from ollama import Client
from .config import OLLAMA_HOST, OLLAMA_MODEL

ollama_client = Client(host=OLLAMA_HOST)

def explain_word(word: str) -> str:
    prompt = f'''
Act as an experienced English vocabulary teacher helping an IELTS student.

Explain this English word: {word}

Use this exact structure:
1. Meaning in simple English
2. Part of speech
3. Pronunciation (IPA)
4. Three natural example sentences
5. Three common collocations
6. Two useful synonyms

Use clear, accurate English. If the word has multiple common meanings,
explain the most common ones and distinguish them.
'''
    response = ollama_client.chat(
        model=OLLAMA_MODEL,
        messages=[{"role": "user", "content": prompt}],
    )
    return response.message.content
