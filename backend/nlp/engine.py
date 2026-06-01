import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from .preprocessing import preprocess_text
from database.models import FAQ

# Initialize Sentence Transformer model
model = SentenceTransformer('all-MiniLM-L6-v2')

class FAQEngine:
    def __init__(self):
        self.vectorizer = TfidfVectorizer()
        self.faqs = []
        self.faq_texts_preprocessed = []
        self.tfidf_matrix = None
        self.semantic_embeddings = None
        self.is_fitted = False

    def fit(self, db: Session):
        faqs = db.query(FAQ).all()
        if not faqs:
            self.is_fitted = False
            return
            
        self.faqs = faqs
        
        # Preprocess questions for TF-IDF
        self.faq_texts_preprocessed = [preprocess_text(faq.question) for faq in self.faqs]
        
        # Use raw questions for Sentence Transformers as they capture context better
        raw_questions = [faq.question for faq in self.faqs]
        
        # Fit TF-IDF
        self.tfidf_matrix = self.vectorizer.fit_transform(self.faq_texts_preprocessed)
        
        # Compute Semantic Embeddings
        self.semantic_embeddings = model.encode(raw_questions)
        
        self.is_fitted = True

    def search(self, query: str, top_k: int = 4) -> List[Dict[str, Any]]:
        if not self.is_fitted:
            return []

        # 1. TF-IDF Cosine Similarity
        preprocessed_query = preprocess_text(query)
        query_tfidf = self.vectorizer.transform([preprocessed_query])
        tfidf_similarities = cosine_similarity(query_tfidf, self.tfidf_matrix).flatten()

        # 2. Semantic Similarity
        query_embedding = model.encode([query])
        semantic_similarities = cosine_similarity(query_embedding, self.semantic_embeddings).flatten()

        # 3. Hybrid Ranking (70% Semantic, 30% TF-IDF)
        hybrid_scores = (0.7 * semantic_similarities) + (0.3 * tfidf_similarities)

        # Get top K indices
        top_indices = np.argsort(hybrid_scores)[::-1][:top_k]

        results = []
        for idx in top_indices:
            results.append({
                "faq": self.faqs[idx],
                "score": float(hybrid_scores[idx]),
                "semantic_score": float(semantic_similarities[idx]),
                "tfidf_score": float(tfidf_similarities[idx])
            })
            
        return results

# Singleton instance
faq_engine = FAQEngine()
