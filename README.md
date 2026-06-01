# 🤖 SupportAI: Intelligent AI-Powered FAQ Assistant

SupportAI is a production-ready, full-stack AI Customer Support Assistant designed to provide instant, highly accurate answers to user inquiries. Unlike traditional keyword-matching chatbots, SupportAI uses Natural Language Processing (NLP) and **Semantic Hybrid Search** to understand the *meaning* behind user questions.

This project was built to exceed typical academic standards, showcasing a premium, glassmorphism SaaS user interface paired with a robust machine learning backend.

---

## 🌟 Key Features

### 🧠 1. AI & Hybrid Semantic Search Engine
- **NLP Preprocessing**: Utilizes **spaCy** for clean query tokenization, lemmatization, and stopword/punctuation removal.
- **Hybrid Search Engine**: Employs a **70% Semantic Vector search** (using the `all-MiniLM-L6-v2` SentenceTransformer) and **30% Lexical search** (TF-IDF Cosine Similarity) ranking algorithm. This ensures that the engine catches both exact keyword matches and high-level conceptual meanings (e.g., matching *"I forgot my login details"* to the FAQ *"How do I reset my password?"*).
- **Fallback Engine**: Under a confidence score threshold (30%), the bot gracefully prompts users with alternative similar questions rather than failing blindly.

### 🎙️ 2. Premium User Experience (UX)
- **Voice Search & Speech Synthesis (TTS)**: Built-in HTML5 native voice-to-text input and natural text-to-speech voice playback for chat bubbles.
- **Live Query Suggestions**: As you type, the interface queries the database to suggest relevant FAQs in real-time.
- **Search Insights Panel**: A sliding right-side panel showing the engine's confidence metrics, algorithm selected (`Hybrid`), and alternative similar questions.

### 💾 3. Saved & Personalized Metrics (SQLite Integration)
- **Bookmarked FAQs**: Users can bookmark helpful responses, which are saved in the SQLite database and accessible in a gorgeous glassmorphic **Bookmarks Modal**.
- **Search History Logs**: Access and browse through past questions, matched FAQs, confidence scores, and sessions in a dedicated **History Modal**.
- **Click-to-Ask**: Clicking on any bookmark or history card automatically re-queries the bot instantly.

### 📊 4. Real-time Admin Dashboard
- **System Metrics**: Live tracking of **Total Questions**, **Search Success Rate**, **Average Search Confidence**, and **Knowledge Base Size**.
- **Live Knowledge Base Management**: A clean database table viewing the 200 programmatically seeded FAQs across 8 distinct categories (*Account, Authentication, Orders, Payments, Delivery, Refunds, Technical Issues, and Support*).

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React (v18), TypeScript, Vite, Tailwind CSS (v3), Framer Motion, Lucide Icons |
| **Backend** | Python (3.10+), FastAPI, SQLAlchemy (ORM), Uvicorn |
| **AI & NLP** | spaCy (`en_core_web_sm`), SentenceTransformers (`all-MiniLM-L6-v2`), Scikit-Learn |
| **Database** | SQLite (with 200 pre-seeded FAQ records) |

---

## 📂 Repository Layout

```text
├── backend/
│   ├── api/             # FastAPI Route definitions (chat, bookmarks, history, analytics)
│   ├── database/        # SQLite connection, Session setup, and SQLAlchemy Models
│   ├── nlp/             # SpaCy preprocessor and Hybrid semantic search engine logic
│   ├── schemas/         # Pydantic validation schemas
│   ├── scripts/         # Seed script for 200 FAQs
│   ├── main.py          # FastAPI application entry point
│   ├── requirements.txt # Python dependency file
│   └── Dockerfile       # Production optimized build script with pre-cached AI models
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI elements (Sidebar, RightPanel, ChatInterface, Modals)
│   │   ├── pages/       # Page views (Admin Dashboard)
│   │   ├── services/    # Axios REST API connectors
│   │   ├── types/       # Strict TypeScript type definitions
│   │   ├── App.tsx      # Main React application & layout
│   │   └── main.tsx     # React DOM entry point
│   ├── index.html       # Single Page Application template
│   ├── tailwind.config.js # Custom Glassmorphism UI definitions
│   └── package.json     # Node.js dependencies
└── README.md            # Project documentation (You are here!)
```

---

## 🚀 Local Installation & Setup Guide

Ensure you have **Python 3.10+** and **Node.js 18+** installed on your system.

### Phase 1: Set Up the Backend
1. Open your terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   - **Windows (Command Prompt)**:
     ```cmd
     python -m venv venv
     venv\Scripts\activate.bat
     ```
   - **macOS/Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
3. Install all dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Download the spaCy English model:
   ```bash
   python -m spacy download en_core_web_sm
   ```
5. Seed the database with the 200 pre-generated FAQ records:
   ```bash
   python scripts/seed_faqs.py
   ```
6. Start the backend API server:
   ```bash
   uvicorn main:app --reload
   ```
   *The backend will boot up, fit the semantic vector space, and host the live API at `http://127.0.0.1:8000`.*

---

### Phase 2: Set Up the Frontend
1. Open a new terminal window and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install the Node packages:
   ```bash
   npm install
   ```
3. Launch the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the URL shown (usually `http://localhost:5173`).

---

## 🧪 Demonstration & Testing Checklist

To demonstrate the capabilities of the application, try running the following test scenarios:

1. **Concept-Matching (Semantic Vector Search)**:
   - Enter *"I forgot my login credentials"* or *"I can't access my profile"*.
   - **Expected Result**: The chatbot will bypass simple word matching and correctly return the FAQ answering *"How do I reset my password?"*. 
   - Note the **100% confidence rating** and the `Hybrid` algorithm tag in the **Search Insights** panel.
2. **Alternative Suggestion (Fallback Search)**:
   - Enter a query with weak conceptual matching, e.g., *"Is there a coffee machine in the office?"*.
   - **Expected Result**: Since the confidence score falls below 30%, the assistant will trigger its fallback path, presenting: *"I couldn't find an exact answer. Did you mean one of these?"* alongside three similar system-suggested questions.
3. **Voice Interaction**:
   - Click the **Mic** icon in the search bar, speak a question, and let the Speech-to-Text input submit.
   - Once the bot answers, click the **Volume** icon in the message bubble to hear the response read aloud.
4. **Bookmarks & Search History**:
   - Bookmark a response by clicking the **Bookmark** icon in a chat bubble.
   - Click **Bookmarks** in the sidebar. You'll see the FAQ card pop up. Click the card to re-ask it, or click the trash icon to delete it.
   - Click **History** in the sidebar to review all past queries, timestamps, confidence scores, and sessions stored directly in the SQLite log database.
5. **Dashboard Analytics**:
   - Navigate to the **Dashboard** in the sidebar to see real-time updates for Total Questions, Success Rate, Average Confidence Score, and view the live database table of FAQs.

---

## 🎓 Academic Credits

- **Project Name**: SupportAI: Intelligent NLP-Powered FAQ Assistant
- **Submitted by**: [Your Name]
- **Student ID**: [Your Student ID]
- **Course / Major**: [Your Course Name]
- **University / College**: [Your Institution Name]
