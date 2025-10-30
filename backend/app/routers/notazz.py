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
    """Normaliza a resposta da Notazz para uma lista uniforme."""
    if isinstance(data, dict):
        if "data" in data and isinstance(data["data"], list):
            return data["data"]
        numeric_keys = [v for k, v in data.items() if k.isdigit()]
        if numeric_keys:
            return numeric_keys
        return [data]
    elif isinstance(data, list):
        return data
    return []


def insert_invoice_to_db(notas, invoices_type):
    inserted = []
    skipped = []
    errors = []

    if isinstance(notas, dict):
        notas = [notas]

    print(f"[INFO] Iniciando inserção de {len(notas)} notas ({invoices_type})...")

    for nota in notas:
        try:
            external_id = nota.get("external_id") or nota.get("venda")
            invoice_number = nota.get("numero") or nota.get("codigoVerificacao") or nota.get("chave")
            customer_name = nota.get("clienteNome") or nota.get("RazaoSocial") or "Desconhecido"
            customer_email = nota.get("clienteEmail") or None
            amount = float(nota.get("valorTotal", 0))
            issue_date = nota.get("emissao") or nota.get("dataEmissao") or None
            status = nota.get("statusNota") or nota.get("status") or "Desconhecido"

            if not external_id and not invoice_number:
                errors.append({"error": "Nota sem identificador único", "nota": nota})
                print(f"[WARN] Nota sem external_id/invoice_number — ignorada.")
                continue

            existing = (
                supabase.table("invoices")
                .select("id")
                .eq("external_id", external_id)
                .eq("type", invoices_type)
                .execute()
            )

            if existing.data:
                skipped.append(external_id or invoice_number)
                print(f"[INFO] Nota já existente ({invoices_type}, external_id={external_id}) — pulada.")
                continue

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
                print(f"[OK] Nota inserida com sucesso ({invoices_type}, external_id={external_id}).")
            else:
                errors.append({"error": "Falha ao inserir", "external_id": external_id})
                print(f"[ERRO] Falha ao inserir nota ({invoices_type}, external_id={external_id}).")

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

    print(f"[SUMMARY] ({invoices_type}) Inseridas: {len(inserted)}, Puladas: {len(skipped)}, Erros: {len(errors)}")

    return summary


def fetch_all_pages(api_url, headers, body):
    """Percorre todas as páginas da API da Notazz até acabar os dados."""
    all_data = []
    page = 1

    while True:
        body["FILTER"]["PAGE"] = page
        print(f"[INFO] Buscando página {page} de {body['METHOD']}...")

        response = requests.post(api_url, json=body, headers=headers)
        if response.status_code != 200:
            print(f"[ERRO] Falha na requisição da página {page}: {response.status_code}")
            break

        try:
            data = response.json()
        except Exception:
            print(f"[ERRO] Falha ao decodificar JSON da página {page}")
            break

        page_data = normalize_notazz_response(data)
        if not page_data:
            print(f"[INFO] Nenhum dado encontrado na página {page}. Encerrando paginação.")
            break

        all_data.extend(page_data)

        # Se vier menos de 100 registros, sabemos que é a última página
        if len(page_data) < 100:
            break

        page += 1

    print(f"[INFO] Total de notas coletadas: {len(all_data)}")
    return all_data


@router.post("/fetch-invoices")
def fetch_notazz_invoices():
    """Busca notas fiscais (NFe e NFSe) na Notazz e salva no Supabase."""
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

    # 🔄 Agora percorre TODAS as páginas automaticamente
    nfe_list = fetch_all_pages(NOTAZZ_API_URL_PRODUTO, headers, body_nfe)
    nfse_list = fetch_all_pages(NOTAZZ_API_URL_SERVICO, headers, body_nfse)

    result_nfe = insert_invoice_to_db(nfe_list, "nfe")
    result_nfse = insert_invoice_to_db(nfse_list, "nfse")

    return {
        "mensagem": "Processamento concluído com sucesso",
        "intervalo": {
            "desde": format_datatime(since_dt),
            "ate": format_datatime(until_dt)
        },
        "nfe": {
            "total_retorno": len(nfe_list),
            "resumo": result_nfe
        },
        "nfse": {
            "total_retorno": len(nfse_list),
            "resumo": result_nfse
        }
    }
