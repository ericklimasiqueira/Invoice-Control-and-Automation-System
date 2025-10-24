from fastapi import APIRouter
from dotenv import load_dotenv
from datetime import datetime
from supabase import create_client
import os

load_dotenv()

router = APIRouter(prefix="/comparison", tags=["Comparação"])

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

@router.get("/hotmart")
def compare_hotmart():
    try:
        sales = [
            {"amount": "3197.00"},
            {"amount": "2197.00"},
            {"amount": "2197.00"},
        ]
        total_sales = sum(s["amount"] for s in sales)


        invoice = supabase.table("invoices").select("amount").execute()
        total_invoices = sum(inv["amount"] for inv in invoice.data)


        difference = total_sales - total_invoices

        comparison_data = {
            "plataform":"hotmart",
            "total_sales": total_sales,
            "total_invoices": total_invoices,
            "difference": difference,
            "created_at": datetime.now().isoformat()
        }
        supabase.table("daily_comparasion").insert(comparison_data).execute()


        return {
            "platform": "hotmart",
            "total_sales": total_sales,
            "total_invoices": total_invoices,
            "difference": difference,
            "status": "ok" if difference == 0 else "divergente"
        }
    except Exception as e:
        return {"status": "error", "error": str(e)}