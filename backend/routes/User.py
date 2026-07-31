from fastapi import APIRouter, Depends
from auth.dependencies import get_current_user
from schemas.UserSchema import UserResponse

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)

@router.get("/me",response_model=UserResponse)
def get_profile(current_user=Depends(get_current_user)):
    return current_user