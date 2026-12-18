
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app import models
from app.routers import auth,chat,memory


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Mini AI System API",
    description="Backend API for Mini AI System",
    version="1.0.0"
)


ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://mini-ai-system-frontend.vercel.app",

]


app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type", "X-CSRF-Token"],
)


app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(memory.router)
