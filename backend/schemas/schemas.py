from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class FAQBase(BaseModel):
    question: str
    answer: str
    category: str

class FAQCreate(FAQBase):
    pass

class FAQ(FAQBase):
    id: int

    class Config:
        orm_mode = True

class ChatRequest(BaseModel):
    session_id: str
    message: str

class ChatResponse(BaseModel):
    answer: str
    faq_id: Optional[int]
    confidence_score: float
    matching_method: str
    similar_questions: List[str]

class FeedbackRequest(BaseModel):
    chat_id: int
    is_helpful: bool

class BookmarkRequest(BaseModel):
    faq_id: int

class AnalyticsResponse(BaseModel):
    total_questions: int
    most_asked_questions: List[dict]
    average_confidence: float
    search_success_rate: float
    faq_popularity: List[dict]
