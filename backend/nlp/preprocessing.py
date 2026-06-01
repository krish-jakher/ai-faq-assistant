import spacy
import re

try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    import spacy.cli
    spacy.cli.download("en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

def preprocess_text(text: str) -> str:
    """
    NLP Preprocessing Pipeline:
    - Lowercasing
    - Text Cleaning
    - Tokenization (via SpaCy)
    - Stopword Removal
    - Punctuation Removal
    - Lemmatization
    """
    # Lowercasing and basic cleaning
    text = text.lower()
    text = re.sub(r'\s+', ' ', text).strip()
    
    doc = nlp(text)
    
    processed_tokens = []
    for token in doc:
        # Stopword and punctuation removal
        if not token.is_stop and not token.is_punct and token.text.strip():
            # Lemmatization
            processed_tokens.append(token.lemma_)
            
    return " ".join(processed_tokens)
