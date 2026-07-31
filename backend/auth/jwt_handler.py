from datetime import datetime, timedelta, timezone
import os
from dotenv import load_dotenv
from jose import jwt,JWTError
from schemas.Token import TokenData

load_dotenv()

SECRET_KEY = os.getenv('SECRET_KEY')

ALGORITHM = os.getenv('ALGORITHM')

# BUG FIX: int(os.getenv(...), 30) passes 30 as the numeric base (base-30),
# not as a default value. This works by coincidence when the env var is set
# to "30", but crashes with TypeError when the var is missing.
# Correct pattern: int(os.getenv(...) or '30')
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv('ACCESS_TOKEN_EXPIRE_MINUTES') or '30')


def create_access_token(data: TokenData):

    payload = {
        "sub": data.user_id
    }

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload.update({"exp": expire})

    token = jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return token

def verify_access_token(token: str):

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get('sub')

        if user_id is None:
            return None

        return TokenData(user_id=user_id)

    except JWTError:
        return None