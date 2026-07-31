from schemas.UserSchema import UserCreate
from schemas.Token import Token
from sqlalchemy.orm import Session
from fastapi import HTTPException
from auth.hashing import verify_password
from schemas.UserSchema import UserLogin,UserLoginReturn
from schemas.Token import TokenData
from auth.jwt_handler import create_access_token
from repositories.user_repository import user_repo
from auth.hashing import hash_password

class AuthController:
    def register(self,user:UserCreate,db:Session):

        existing_user = user_repo.get_by_username(username=user.username,db=db)

        if existing_user:
            raise HTTPException(
                status_code=400,
                detail="Username already exists"
            )
        
        existing_email = user_repo.get_by_email(email=user.email,db=db)

        if existing_email:
            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )
        
        hashed_password = hash_password(user.password)
            
        new_user = user_repo.create_user(db=db,username=user.username,name=user.name,email=user.email,hashed_password=hashed_password)

        return new_user
    
    def login_user(self,db: Session, user: UserLogin):

        db_user = user_repo.get_by_email(email=user.email,db=db)

        

        if not db_user:
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )

        # SECURITY FIX: Removed print() statements that exposed plain-text
        # passwords and bcrypt hashes in server logs.
        # Also removed redundant first verify_password() call — the result
        # was stored in `result` but never used; the check below is sufficient.
        if not verify_password(user.password, db_user.password):
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )

        token_data = TokenData(user_id=db_user.id)

        access_token = create_access_token(token_data)

        return UserLoginReturn(
            id = db_user.id,
            username = db_user.username,
            name = db_user.name,
            email= db_user.email,
            access_token=access_token,
            token_type="bearer"
        )
    
auth_controller = AuthController()
