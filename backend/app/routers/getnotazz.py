from fastapi import APIRouter
import os
import time
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

router = APIRouter(prefix="/getinvoices", tags=["GetInvoices"])


SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)


def paginacao_notazz(table: str, page_size: int = 1000):
    """
    Busca todos os registros da tabela especificada com paginação automática,
    exibindo logs de progresso e medindo o tempo total.
    """
    start_time = time.time()  # início da contagem
    all_data = []
    offset = 0
    finished = False
    page = 1

    print(f"\nIniciando busca paginada na tabela '{table}'...")

    while not finished:
        print(f"Buscando página {page} (offset: {offset})...")

        response = (
            supabase.table(table)
            .select("*")
            .range(offset, offset + page_size - 1)
            .execute()
        )

        data = response.data or []
        qtd = len(data)

        print(f"Página {page} carregada: {qtd} registros.")

        all_data.extend(data)

        # Se vier menos do que o page_size, terminou
        if qtd < page_size:
            finished = True
        else:
            offset += page_size
            page += 1

    end_time = time.time()
    elapsed = end_time - start_time

    print(f"\nConcluído! Total de registros: {len(all_data)}")
    print(f"Tempo total de execução: {elapsed:.2f} segundos.\n")

    return all_data


@router.get("/get_invoices")
def get_invoices():
    """Endpoint para obter todas as notas do Notazz com logs e tempo de execução."""
    try:
        invoices = paginacao_notazz("invoices")
        return {
            "status": "success",
            "total": len(invoices),
            "data": invoices[:10],  # mostra só 10 para não sobrecarregar o retorno
        }
    except Exception as e:
        print(f"Erro ao buscar invoices: {e}")
        return {"status": "error", "message": str(e)}
