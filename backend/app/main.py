from fastapi import FastAPI
from supabase import create_client
from dotenv import load_dotenv
from app.routers import hotmart
from app.routers import notazz
from app.routers import getnotazz
from app.routers import getsales
import os

load_dotenv()

app = FastAPI(title="Automação de Notas Fiscais API")
app.include_router(hotmart.router)
app.include_router(notazz.router)
app.include_router(getnotazz.router)
app.include_router(getsales.router)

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