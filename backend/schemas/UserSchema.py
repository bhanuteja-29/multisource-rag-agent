from pydantic import BaseModel, EmailStr,Field


class UserCreate(BaseModel):
    username: str
    name: str
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)


class UserResponse(BaseModel):
    id: str
    username: str
    name: str
    email: EmailStr

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserLoginReturn(BaseModel):
    id: str
    username: str
    name: str
    email: EmailStr
    access_token:str
    token_type:str