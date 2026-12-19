import os
import httpx

from fastapi import APIRouter, Depends, HTTPException
from dotenv import load_dotenv
from pathlib import Path
from auth import get_current_user

load_dotenv(Path(__file__).with_name(".env"))

router = APIRouter(
    prefix="/api/account",
    tags=["Account Management"]
)


@router.delete("/delete")
async def delete_account(
    user: dict = Depends(get_current_user)
):
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_PUBLISHABLE_KEY")

    if not url or not key:
        raise HTTPException(
            status_code=500,
            detail="Supabase configuration is missing."
        )

    headers = {
        "apikey": key,
        "Authorization": f"Bearer {user['token']}",
        "Content-Type": "application/json"
    }

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                f"{url}/rest/v1/rpc/delete_my_account",
                headers=headers,
                json={}
            )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Account service is unavailable."
        )

    if response.status_code in (401, 403):
        raise HTTPException(
            status_code=403,
            detail="Account deletion is not permitted."
        )

    if response.status_code not in (200, 204):
        raise HTTPException(
            status_code=502,
            detail="Unable to delete account."
        )

    return {
        "success": True,
        "message": "Your account has been deleted."
    }