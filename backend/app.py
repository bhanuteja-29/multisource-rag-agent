from fastapi import FastAPI
from database import Base
from database import engine
from fastapi.middleware.cors import CORSMiddleware
from routes import ChatRoute,User,AuthRoute

Base.metadata.create_all(bind=engine)
app = FastAPI()

app.add_middleware(CORSMiddleware,
    allow_origins=["http://localhost:5173"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(AuthRoute.router)
app.include_router(ChatRoute.router)
app.include_router(User.router)

# Root path for testing
@app.get("/")
def home():
    return {"message": "Welcome to the main entry point!"}


