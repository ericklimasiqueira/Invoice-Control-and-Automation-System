from fastapi import FastAPI
from supabase import create_client
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from app.routers import hotmart, notazz, getnotazz, getsales
import os
from app.scheduler import start_scheduler, stop_scheduler

load_dotenv()

app = FastAPI(title="Automação de Notas Fiscais API")



app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # local development
        "http://192.168.118.72:3000/"  # local network
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(hotmart.router)
app.include_router(notazz.router)
app.include_router(getnotazz.router)
app.include_router(getsales.router)

@app.on_event("startup")
def on_startup():
    print("⚙️ App startup: iniciando scheduler...")
    start_scheduler()

@app.on_event("shutdown")
def on_shutdown():
    print("⚙️ App shutdown: desligando scheduler...")
    stop_scheduler()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

@app.get("/ping")
def ping():
    return {"status": "online"}

@app.get("/check_db")
def check_db():
    try:
        response = supabase.table("sales").select("*").limit(1).execute()
        return {"database_status": "connected", "data": response.data}
    except Exception as e:
        return {"database_status": "error", "error": str(e)}