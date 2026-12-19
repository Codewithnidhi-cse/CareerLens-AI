
import re

SKILL_GROUPS = {
    "Programming": [
        "Python", "Java", "C", "C++", "C#",
        "JavaScript", "TypeScript", "R", "Go"
    ],
    "Machine Learning": [
        "Machine Learning", "Deep Learning",
        "Scikit-learn", "TensorFlow", "PyTorch",
        "Keras", "NLP", "Computer Vision",
        "Pandas", "NumPy", "Matplotlib",
        "OpenCV", "XGBoost", "Statistics"
    ],
    "Generative AI": [
        "Generative AI", "LLM", "RAG",
        "LangChain", "Hugging Face",
        "Prompt Engineering", "Embeddings",
        "Gemini", "FAISS", "Transformers"
    ],
    "Web Development": [
        "HTML", "CSS", "React", "Node.js",
        "Express", "FastAPI", "Flask",
        "Django", "Next.js", "REST API",
        "Tailwind CSS", "Bootstrap"
    ],
    "Database": [
        "SQL", "MySQL", "PostgreSQL",
        "MongoDB", "SQLite", "Redis", "DBMS"
    ],
    "Cloud and Tools": [
        "Git", "GitHub", "Docker",
        "Kubernetes", "AWS", "Azure",
        "Linux", "CI/CD", "Power BI",
        "Excel", "Tableau"
    ],
    "Computer Science": [
        "Data Structures", "Algorithms",
        "OOP", "Operating Systems",
        "Computer Networks", "System Design"
    ],
    "Soft Skills": [
        "Communication", "Leadership",
        "Teamwork", "Problem Solving",
        "Time Management"
    ]
}

ALIASES = {
    "React": ["React.js", "ReactJS"],
    "Node.js": ["NodeJS"],
    "NLP": ["Natural Language Processing"],
    "LLM": ["Large Language Models", "LLMs"],
    "RAG": ["Retrieval Augmented Generation"],
    "Scikit-learn": ["sklearn", "scikit learn"],
    "OOP": ["Object Oriented Programming"],
    "Data Structures": ["DSA"],
    "REST API": ["RESTful API", "REST APIs"],
    "Generative AI": ["GenAI", "Gen AI"]
}


def extract_skills(text):
    found = []

    for category, skills in SKILL_GROUPS.items():
        for skill in skills:
            terms = [skill] + ALIASES.get(skill, [])

            for term in terms:
                pattern = (
                    r"(?<![\w+#])"
                    + re.escape(term)
                    + r"(?![\w+#])"
                )

                if re.search(pattern, text, re.IGNORECASE):
                    found.append(skill)
                    break

    return sorted(set(found))


def categorize_skills(skills):
    result = {}

    for category, items in SKILL_GROUPS.items():
        matched = [s for s in skills if s in items]

        if matched:
            result[category] = matched

    return result
