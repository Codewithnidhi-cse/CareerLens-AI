
# 🚀 CareerLens AI

### AI-Powered Career Development & Resume Intelligence Platform

CareerLens AI is a full-stack application designed to help students and job seekers evaluate their resumes, identify skill gaps, and prepare for career opportunities using AI and Machine Learning.

---

## ✨ Key Features

- 📄 **Resume Analyzer** — Upload a PDF resume and analyze its content.
- 🎯 **Job Matcher** — Compare resumes with job descriptions.
- 📊 **Match Score** — Evaluate semantic similarity and skill coverage.
- 🧠 **Skill Gap Analysis** — Identify matched and missing skills.
- 🗺️ **Learning Roadmap** — Generate structured learning recommendations.
- 💬 **Mock Interview** — Practice role-related interview questions.
- 📁 **Analysis History** — Save and revisit previous analyses.
- 📥 **PDF Report** — Download analysis results.
- 🔐 **Google Authentication** — Sign in using Google.
- 📈 **Admin Analytics** — Monitor aggregate platform usage.
- 👤 **Account Settings** — Manage and delete standard user accounts.
- 🛡️ **Privacy Policy** — Explain platform data handling.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Python, FastAPI, Uvicorn |
| Machine Learning | Sentence Transformers, Scikit-learn |
| NLP | Text Embeddings, Cosine Similarity |
| Database | PostgreSQL, Supabase |
| Authentication | Supabase Auth, Google OAuth |
| PDF Processing | PyMuPDF, jsPDF |
| Data Visualization | Recharts |
| Icons | Lucide React |
| Version Control | Git, GitHub |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Supabase Authentication]
    B --> D[FastAPI Backend]
    D --> E[PDF Text Extraction]
    E --> F[NLP and ML Analysis]
    F --> G[Resume Match Score]
    F --> H[Skill Gap Analysis]
    F --> I[Learning Roadmap]
    D --> J[Supabase PostgreSQL]
    J --> B
```

---

## 🧠 How It Works

1. The user signs in to the platform.
2. The user uploads a PDF resume.
3. The user enters a job title and job description.
4. The backend extracts text from the resume.
5. Sentence Transformers generate text embeddings.
6. Cosine similarity measures semantic relevance.
7. Skill matching identifies relevant and missing skills.
8. The platform generates recommendations and saves the analysis.

### Match Score Calculation

When required skills are detected:

- Semantic Similarity: 60%
- Skill Coverage: 40%

When no required skills are detected, the score uses semantic similarity alone.

The score is an estimated indicator of resume relevance, not a certified ATS score.

---

## 🔒 Security & Privacy

- Token-based authentication
- Supabase Row Level Security
- User-specific analysis history
- Protected backend API endpoints
- Restricted administrator access
- Account deletion functionality
- Environment-based configuration
- Sensitive files excluded from version control

---

## 📂 Project Structure

```text
CareerLens-AI/
├── backend/
│   ├── main.py
│   ├── analyzer.py
│   ├── auth.py
│   ├── database.py
│   ├── skills.py
│   ├── admin.py
│   ├── account.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── AuthPage.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── AccountSettings.jsx
│   │   ├── PrivacyPolicy.jsx
│   │   └── supabase.js
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Local Installation

### Clone the Repository

```bash
git clone https://github.com/Codewithnidhi-cse/CareerLens-AI.git
cd CareerLens-AI
```

### Backend Setup (Windows)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

Create a `.env` file inside the backend folder:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

Start the backend:

```powershell
.\venv\Scripts\python.exe -m uvicorn main:app --env-file .env --port 8002
```

### Frontend Setup

Open another terminal in the project root:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://127.0.0.1:8002/api
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

Start the frontend:

```bash
npm run dev
```

### Local URLs

- Frontend: http://localhost:5173
- Backend: http://127.0.0.1:8002
- API Documentation: http://127.0.0.1:8002/docs

A configured Supabase database, security policies, database functions and authentication providers are required for full functionality. Detailed database setup documentation is planned.

---

## 🚧 Future Enhancements

- Advanced resume recommendations
- AI-generated personalized interview questions
- Resume builder
- Improved skill extraction
- Multilingual resume analysis
- Advanced career recommendations
- Public cloud deployment

---

## 👩‍💻 Developer

**Nidhi**

Computer Science and Engineering Student  
Aspiring AI/ML Engineer

GitHub: https://github.com/Codewithnidhi-cse

---

## 📌 Project Status

- Application Development: Completed
- Local Testing: Completed for core workflows
- GitHub Repository: Available
- Public Deployment: In Progress

---

## ⚠️ Disclaimer

CareerLens AI is an educational and career-assistance project. Analysis scores and recommendations are estimates and do not guarantee employment, interview selection or ATS approval.

---

⭐ If you find this project useful, consider starring the repository.

**Built with Python, React and Artificial Intelligence.**
