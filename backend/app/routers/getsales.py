from fastapi import APIRouter
import os
import time
from dotenv import load_dotenv
from supabase import create_client
from .getnotazz import paginacao_notazz

load_dotenv()

router = APIRouter(prefix="/getsales", tags=["GetSales"])

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

@router.get("/get_sales")
def get_sales():
    """Endpoint para obter todas as vendas das plataformas com logs e tempo de execução."""
    try:
        sales = paginacao_notazz("sales")
        return {
            "status": "success",
            "total": len(sales),
            "data": sales[:10] #mostra só 10 para não sobrecarregar o retorno
        }
    except Exception as e:
        print(f"Erro ao buscar invoices: {e}")
        return {"status": "error", "message": str(e)}
    