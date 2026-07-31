from fastapi import APIRouter
from controller.auth_controller import auth_controller
from schemas.UserSchema import UserCreate,UserResponse,UserLogin,UserLoginReturn
from database import SessionLocal
from fastapi import Depends
from sqlalchemy.orm import Session
from database import get_db


router = APIRouter(
    prefix="/auth",
    tags=["User Authentication"]
)

@router.post('/register',response_model=UserResponse)
def new_chat(user:UserCreate,db: Session = Depends(get_db)):
    return auth_controller.register(user=user,db=db)

@router.post("/login",response_model=UserLoginReturn)
def login(user: UserLogin, db: Session = Depends(get_db)):
    return auth_controller.login_user(db, user)
