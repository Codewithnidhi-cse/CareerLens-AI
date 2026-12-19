import httpx

from fastapi import APIRouter, Depends, HTTPException
from auth import get_current_user, SUPABASE_URL, SUPABASE_KEY

router = APIRouter(
    prefix="/api/admin",
    tags=["Admin"]
)


@router.get("/analytics")
async def get_analytics(
    user=Depends(get_current_user)
):
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {user['token']}",
        "Content-Type": "application/json"
    }

    url = (
        f"{SUPABASE_URL}/rest/v1/rpc/"
        "get_admin_analytics"
    )

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                url,
                headers=headers,
                json={}
            )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )

    if response.status_code in (401, 403):
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=502,
            detail="Unable to load analytics"
        )

    return response.json()