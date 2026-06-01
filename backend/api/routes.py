from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from database.database import get_db
from database.models import FAQ, ChatHistory, Feedback, Bookmark, Analytics, AdminLog
from schemas.schemas import FAQ as FAQSchema, FAQCreate, ChatRequest, ChatResponse, FeedbackRequest, BookmarkRequest, AnalyticsResponse
from nlp.engine import faq_engine

router = APIRouter()

@router.on_event("startup")
def startup_event():
    # Will be called in main.py to fit the engine on startup if possible
    pass

@router.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest, db: Session = Depends(get_db)):
    if not faq_engine.is_fitted:
        faq_engine.fit(db)
        
    results = faq_engine.search(request.message, top_k=4)
    
    if not results:
        return ChatResponse(
            answer="I couldn't find an answer to your question. Please contact support.",
            faq_id=None,
            confidence_score=0.0,
            matching_method="none",
            similar_questions=[]
        )
        
    top_result = results[0]
    score = top_result["score"]
    
    if score < 0.3:  # Low confidence fallback
        similar = [res["faq"].question for res in results[:3]]
        
        # Log analytics
        db.add(Analytics(event_type="fallback", metric_value=score))
        db.commit()
        
        return ChatResponse(
            answer="I couldn't find an exact answer. Did you mean one of these?",
            faq_id=None,
            confidence_score=score,
            matching_method="hybrid_fallback",
            similar_questions=similar
        )
        
    # High confidence match
    faq = top_result["faq"]
    similar_questions = [res["faq"].question for res in results[1:4]]
    
    # Save chat history
    history = ChatHistory(
        session_id=request.session_id,
        user_message=request.message,
        bot_response=faq.answer,
        matched_faq_id=faq.id,
        confidence_score=score,
        matching_method="hybrid"
    )
    db.add(history)
    
    # Log analytics
    db.add(Analytics(event_type="search_success", metric_value=score))
    db.commit()
    
    return ChatResponse(
        answer=faq.answer,
        faq_id=faq.id,
        confidence_score=score,
        matching_method="hybrid",
        similar_questions=similar_questions
    )

@router.post("/feedback")
def submit_feedback(request: FeedbackRequest, db: Session = Depends(get_db)):
    feedback = Feedback(chat_id=request.chat_id, is_helpful=request.is_helpful)
    db.add(feedback)
    db.commit()
    return {"status": "success"}

@router.post("/bookmark")
def add_bookmark(request: BookmarkRequest, db: Session = Depends(get_db)):
    # Avoid duplicate bookmarks
    exists = db.query(Bookmark).filter(Bookmark.faq_id == request.faq_id).first()
    if not exists:
        bookmark = Bookmark(faq_id=request.faq_id)
        db.add(bookmark)
        db.commit()
    return {"status": "success"}

@router.get("/bookmarks", response_model=List[FAQSchema])
def get_bookmarks(db: Session = Depends(get_db)):
    bookmarks = db.query(Bookmark).all()
    return [b.faq for b in bookmarks if b.faq is not None]

@router.delete("/bookmark/{faq_id}")
def delete_bookmark(faq_id: int, db: Session = Depends(get_db)):
    db.query(Bookmark).filter(Bookmark.faq_id == faq_id).delete()
    db.commit()
    return {"status": "success"}

@router.get("/history")
def get_history(db: Session = Depends(get_db)):
    hist = db.query(ChatHistory).order_by(ChatHistory.timestamp.desc()).limit(50).all()
    return [{
        "id": h.id,
        "session_id": h.session_id,
        "user_message": h.user_message,
        "bot_response": h.bot_response,
        "matched_faq_id": h.matched_faq_id,
        "confidence_score": h.confidence_score,
        "matching_method": h.matching_method,
        "timestamp": h.timestamp.isoformat() if h.timestamp else None
    } for h in hist]

@router.delete("/history")
def clear_history(db: Session = Depends(get_db)):
    db.query(ChatHistory).delete()
    db.commit()
    return {"status": "success"}

@router.get("/faqs", response_model=List[FAQSchema])
def get_faqs(db: Session = Depends(get_db)):
    return db.query(FAQ).all()

@router.post("/faqs", response_model=FAQSchema)
def create_faq(faq: FAQCreate, db: Session = Depends(get_db)):
    new_faq = FAQ(**faq.dict())
    db.add(new_faq)
    db.commit()
    db.refresh(new_faq)
    
    # Refit engine on new data
    faq_engine.fit(db)
    
    return new_faq

@router.get("/analytics", response_model=AnalyticsResponse)
def get_analytics(db: Session = Depends(get_db)):
    total_q = db.query(ChatHistory).count()
    success_q = db.query(Analytics).filter(Analytics.event_type == "search_success").count()
    
    # Average confidence
    avg_conf = db.query(func.avg(ChatHistory.confidence_score)).scalar() or 0.0
    
    # Most asked / Popular (we can simulate by counting matched_faq_id in history)
    popular = db.query(
        FAQ.question, func.count(ChatHistory.matched_faq_id).label("count")
    ).join(ChatHistory, FAQ.id == ChatHistory.matched_faq_id).group_by(FAQ.id).order_by(func.count(ChatHistory.matched_faq_id).desc()).limit(5).all()
    
    pop_list = [{"question": p[0], "count": p[1]} for p in popular]
    
    return AnalyticsResponse(
        total_questions=total_q,
        search_success_rate=(success_q / total_q * 100) if total_q > 0 else 0.0,
        average_confidence=avg_conf,
        most_asked_questions=pop_list,
        faq_popularity=pop_list
    )
