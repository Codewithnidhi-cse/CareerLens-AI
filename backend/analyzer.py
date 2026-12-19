
import pymupdf as fitz
import numpy as np

from functools import lru_cache
from skills import extract_skills, categorize_skills


@lru_cache(maxsize=1)
def get_model():
    from fastembed import TextEmbedding

    return TextEmbedding(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        threads=1
    )


def extract_pdf_text(file_bytes):
    with fitz.open(
        stream=file_bytes,
        filetype="pdf"
    ) as document:

        text = "\n".join(
            page.get_text() for page in document
        )

    return text.strip()


def semantic_similarity(resume, job_description):

    model = get_model()

    embeddings = list(
        model.embed(
            [resume, job_description],
            batch_size=1
        )
    )

    first = np.asarray(embeddings[0])
    second = np.asarray(embeddings[1])

    denominator = (
        np.linalg.norm(first) *
        np.linalg.norm(second)
    )

    if denominator == 0:
        return 0.0

    similarity = np.dot(
        first, second
    ) / denominator

    return round(
        max(0, min(1, float(similarity))) * 100,
        2
    )


def generate_roadmap(missing_skills):
    roadmap = []

    for index, skill in enumerate(missing_skills):
        roadmap.append({
            "week": index + 1,
            "skill": skill,
            "duration": "1 week",
            "tasks": [
                f"Learn the fundamentals of {skill}",
                f"Practice beginner exercises in {skill}",
                f"Build a mini project using {skill}",
                "Document your learning on GitHub"
            ]
        })

    return roadmap


def generate_questions(skills):
    questions = []

    for skill in skills[:10]:
        questions.extend([
            f"Explain the fundamentals of {skill}.",
            f"How would you use {skill} in a real project?"
        ])

    questions.extend([
        "Explain your most challenging project.",
        "How do you approach debugging a problem?",
        "Describe a technical skill you recently learned."
    ])

    return questions


def analyze_resume(resume_text, job_description):

    resume_skills = extract_skills(resume_text)
    required_skills = extract_skills(job_description)

    matched = sorted(
        set(resume_skills) & set(required_skills)
    )

    missing = sorted(
        set(required_skills) - set(resume_skills)
    )

    semantic_score = semantic_similarity(
        resume_text,
        job_description
    )

    if required_skills:
        skill_score = round(
            len(matched) / len(required_skills) * 100,
            2
        )

        final_score = round(
            0.6 * semantic_score +
            0.4 * skill_score,
            2
        )
    else:
        skill_score = None
        final_score = semantic_score

    if final_score >= 75:
        status = "Strong Match"
    elif final_score >= 50:
        status = "Moderate Match"
    else:
        status = "Needs Improvement"

    return {
        "match_score": final_score,
        "semantic_score": semantic_score,
        "skill_score": skill_score,
        "status": status,
        "resume_skills": resume_skills,
        "required_skills": required_skills,
        "matched_skills": matched,
        "missing_skills": missing,
        "skill_categories": categorize_skills(
            resume_skills
        ),
        "roadmap": generate_roadmap(missing),
        "interview_questions": generate_questions(
            required_skills or resume_skills
        ),
        "resume_word_count": len(
            resume_text.split()
        )
    }
