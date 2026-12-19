
import httpx
from fastapi import HTTPException
from auth import SUPABASE_URL, SUPABASE_KEY


def init_db():
    # Database table already created in Supabase.
    pass


def database_request(
    method,
    user,
    params=None,
    payload=None
):
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {user['token']}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }

    try:
        response = httpx.request(
            method,
            f"{SUPABASE_URL}/rest/v1/analyses",
            headers=headers,
            params=params,
            json=payload,
            timeout=30.0
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Database connection unavailable."
        )

    if response.status_code == 401:
        raise HTTPException(
            status_code=401,
            detail="Session expired. Please sign in again."
        )

    if response.status_code == 403:
        raise HTTPException(
            status_code=403,
            detail="Database access denied."
        )

    if response.status_code >= 400:
        raise HTTPException(
            status_code=500,
            detail="Database operation failed."
        )

    return response.json() if response.content else []


def save_analysis(filename, job_title, result, user):
    rows = database_request(
        "POST",
        user,
        payload={
            "user_id": user["id"],
            "filename": filename,
            "job_title": job_title,
            "match_score": result["match_score"],
            "result": result
        }
    )

    if not rows:
        raise HTTPException(
            status_code=500,
            detail="Unable to save analysis."
        )

    return rows[0]["id"]


def get_history(user):
    return database_request(
        "GET",
        user,
        params={
            "select": "id,filename,job_title,match_score,created_at",
            "user_id": f"eq.{user['id']}",
            "order": "created_at.desc"
        }
    )


def get_analysis(analysis_id, user):
    rows = database_request(
        "GET",
        user,
        params={
            "select": "id,result",
            "id": f"eq.{analysis_id}",
            "user_id": f"eq.{user['id']}"
        }
    )

    if not rows:
        return None

    result = rows[0]["result"]
    result["id"] = rows[0]["id"]

    return result


def delete_analysis(analysis_id, user):
    rows = database_request(
        "DELETE",
        user,
        params={
            "id": f"eq.{analysis_id}",
            "user_id": f"eq.{user['id']}"
        }
    )

    return bool(rows)
