from fastapi import APIRouter
import os
import requests
from datetime import datetime, timedelta
from dotenv import load_dotenv
from supabase import create_client  

load_dotenv()

router = APIRouter(prefix="/notazz", tags=["Notazz"])

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
NOTAZZ_KEY = os.getenv("NOTAZZ_KEY")
NOTAZZ_API_URL_SERVICO = os.getenv("NOTAZZ_API_URL_SERVICO")
NOTAZZ_API_URL_PRODUTO = os.getenv("NOTAZZ_API_URL_PRODUTO")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)


def format_datatime(dt):
    return dt.strftime("%Y-%m-%d %H:%M:%S")


def normalize_notazz_response(data):
    """
    Normaliza a resposta da Notazz:
    - Se vier {"1": {...}, "2": {...}} → transforma em lista de notas.
    - Se vier {"data": [...]} → usa o campo data.
    """
    if isinstance(data, dict):
        if "data" in data and isinstance(data["data"], list):
            return data["data"]
        # caso tenha chaves numéricas ("1", "2", "3"...)
        numeric_keys = [v for k, v in data.items() if k.isdigit()]
        if numeric_keys:
            return numeric_keys
        # se for uma única nota
        return [data]
    elif isinstance(data, list):
        return data
    else:
        return []


def insert_invoice_to_db(notas, invoices_type):
    inserted = []
    skipped = []
    errors = []

    if isinstance(notas, dict):
        notas = [notas]  # garante lista

    print(f"[INFO] Iniciando inserção de {len(notas)} notas ({invoices_type})...")

    for nota in notas:
        try:
            # Detecta campos equivalentes entre NF-e e NFS-e
            external_id = nota.get("external_id") or nota.get("venda") or nota.get("id")
            invoice_number = nota.get("numero") or nota.get("codigoVerificacao") or nota.get("chave")
            customer_name = nota.get("clienteNome") or nota.get("RazaoSocial") or "Desconhecido"
            customer_email = nota.get("clienteEmail") or None
            amount = float(nota.get("valorTotal", 0))
            issue_date = nota.get("emissao") or nota.get("dataEmissao") or None
            status = nota.get("statusNota") or nota.get("status") or "Desconhecido"

            # Ignora notas sem identificador único
            if not external_id and not invoice_number:
                errors.append({"error": "Nota sem identificador único", "nota": nota})
                print(f"[WARN] Nota sem external_id/invoice_number — ignorada.")
                continue

            # Evita duplicação (checa por external_id OU invoice_number)
            existing = (
                supabase.table("invoices")
                .select("id")
                .or_(f"external_id.eq.{external_id},invoice_number.eq.{invoice_number}")
                .execute()
            )

            if existing.data:
                skipped.append(external_id or invoice_number)
                print(f"[INFO] Nota já existente (external_id={external_id}) — pulada.")
                continue

            # Monta o registro
            record = {
                "external_id": external_id,
                "invoice_number": invoice_number,
                "customer_name": customer_name,
                "customer_email": customer_email,
                "amount": amount,
                "issue_date": issue_date,
                "status": status,
                "type": invoices_type
            }

            result = supabase.table("invoices").insert(record).execute()
            if result.data:
                inserted.append(external_id or invoice_number)
                print(f"[OK] Nota inserida com sucesso (external_id={external_id}).")
            else:
                errors.append({"error": "Falha ao inserir", "external_id": external_id})
                print(f"[ERRO] Falha ao inserir nota (external_id={external_id}).")

        except Exception as e:
            print(f"[EXCEPTION] Erro ao processar nota: {e}")
            errors.append({"error": str(e), "nota": nota})

    summary = {
        "inserted_count": len(inserted),
        "skipped_count": len(skipped),
        "error_count": len(errors),
        "inserted": inserted,
        "skipped": skipped,
        "errors": errors,
        "type": invoices_type
    }

    print(f"[SUMMARY] Inseridas: {len(inserted)}, Puladas: {len(skipped)}, Erros: {len(errors)}")

    return summary


@router.get("/fetch-invoices")
def fetch_notazz_invoices():
    headers = {
        "accept": "*/*",
        "API_KEY": NOTAZZ_KEY,
        "Content-Type": "application/json"
    }

    since_dt = datetime.now() - timedelta(days=7)
    until_dt = datetime.now()

    body_nfe = {
        "METHOD": "consult_all_nfe_55",
        "FILTER": {
            "INITIAL_DATE": format_datatime(since_dt),
            "FINAL_DATE": format_datatime(until_dt),
            "DATE_TYPE": "ultimaAlteracao",
            "STATUS": ["Autorizada", "Pendente", "Cancelada", "Rejeitada"],
            "PAGE": 1
        }
    }

    body_nfse = {
        "METHOD": "consult_all_nfse",
        "FILTER": {
            "INITIAL_DATE": format_datatime(since_dt),
            "FINAL_DATE": format_datatime(until_dt),
            "DATE_TYPE": "ultimaAlteracao",
            "STATUS": ["Autorizada", "Pendente", "Cancelada", "Rejeitada"],
            "PAGE": 1
        }
    }

    nf_response = requests.post(NOTAZZ_API_URL_PRODUTO, json=body_nfe, headers=headers)
    nfse_response = requests.post(NOTAZZ_API_URL_SERVICO, json=body_nfse, headers=headers)

    try:
        nfe_data = nf_response.json()
        nfse_data = nfse_response.json()
    except Exception:
        return {"error": "Erro ao decodificar JSON da resposta Notazz"}

    # Normaliza formato
    nfe_list = normalize_notazz_response(nfe_data)
    nfse_list = normalize_notazz_response(nfse_data)

    result_nfe = insert_invoice_to_db(nfe_list, "nfe")
    result_nfse = insert_invoice_to_db(nfse_list, "nfse")

    return {
        "mensagem": "Processamento concluído com sucesso",
        "intervalo": {
            "desde": format_datatime(since_dt),
            "ate": format_datatime(until_dt)
        },
        "nfe": {
            "status_code": nf_response.status_code,
            "total_retorno": len(nfe_list),
            "resumo": result_nfe
        },
        "nfse": {
            "status_code": nfse_response.status_code,
            "total_retorno": len(nfse_list),
            "resumo": result_nfse
        }
    }
