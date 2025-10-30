from fastapi import APIRouter
import os
import requests
from datetime import datetime, timedelta
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

router = APIRouter(prefix="/hotmart", tags=["Hotmart"])

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
HOTMART_BASIC_AUTH = os.getenv("HOTMART_BASIC_AUTH")
HOTMART_TOKEN = os.getenv("HOTMART_TOKEN")
HOTMART_API_URL = os.getenv("HOTMART_API_URL")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)


# Atualiza o .env com novo token
def update_env_file(key, value):
    env_path = ".env"
    lines = []
    if os.path.exists(env_path):
        with open(env_path, "r") as f:
            lines = f.readlines()

    key_exists = False
    with open(env_path, "w") as f:
        for line in lines:
            if line.startswith(f"{key}="):
                f.write(f"{key}={value}\n")
                key_exists = True
            else:
                f.write(line)
        if not key_exists:
            f.write(f"{key}={value}\n")


# Gera novo token da Hotmart
def get_hotmart_token():
    url = "https://api-sec-vlc.hotmart.com/security/oauth/token"
    headers = {
        "Authorization": HOTMART_BASIC_AUTH,
        "Content-Type": "application/x-www-form-urlencoded"
    }
    data = {"grant_type": "client_credentials"}

    response = requests.post(url, headers=headers, data=data)
    if response.status_code == 200:
        token_info = response.json()
        access_token = token_info.get("access_token")
        update_env_file("HOTMART_TOKEN", access_token)
        return access_token
    else:
        print("Erro ao gerar token:", response.text)
        return None


# Insere vendas no Supabase (com verificação de duplicados)
def insert_sales_to_db(vendas, plataforma="hotmart"):
    inserted = []
    skipped = []

    print(f"📥 insert_sales_to_db: recebidas {len(vendas)} vendas")

    for sale in vendas:
        purchase = sale.get("purchase", {})
        buyer = sale.get("buyer", {})
        product = sale.get("product", {})
        transaction_id = purchase.get("transaction")

        if not transaction_id:
            continue

        # Verifica duplicatas
        existing = supabase.table("sales").select("id").eq("external_id", transaction_id).execute()
        if existing.data:
            skipped.append(transaction_id)
            continue

        # Cria registro padronizado
        record = {
            "external_id": transaction_id,
            "product_name": product.get("name"),
            "buyer_name": buyer.get("name"),
            "buyer_email": buyer.get("email"),
            "amount": purchase.get("price", {}).get("value"),
            "status": purchase.get("status"),
            "purchase_date": datetime.utcfromtimestamp(
                purchase.get("order_date") / 1000.0
            ).isoformat(),  # <-- corrigido
            "platform": plataforma,
        }

        try:
            res = supabase.table("sales").insert(record).execute()
            inserted.append(res.data)
        except Exception as e:
            print(f"Erro ao inserir venda {transaction_id}: {e}")
            continue

    return {"inseridos": len(inserted), "ignorados": len(skipped)}


# Endpoint principal para buscar e salvar vendas
@router.post("/fetch-sales")
def fetch_hotmart_sales():
    """Busca vendas da Hotmart e salva no Supabase."""

    global HOTMART_TOKEN
    print(f"🕐 fetch_hotmart_sales() iniciado às {datetime.utcnow().isoformat()} - HOTMART_API_URL={HOTMART_API_URL} HOTMART_TOKEN_PRESENT={bool(HOTMART_TOKEN)}")

    if not HOTMART_TOKEN:
        HOTMART_TOKEN = get_hotmart_token()

    headers = {"Authorization": f"Bearer {HOTMART_TOKEN}"}

    since_dt = datetime.utcnow() - timedelta(days=7)
    until_dt = datetime.utcnow()
    since = int(since_dt.timestamp() * 1000)
    until = int(until_dt.timestamp() * 1000)

    params = {
        "start_date": since,
        "end_date": until,
        "transaction_status": ["APPROVED", "COMPLETE"],
        "max_results": 1000
    }

    response = requests.get(HOTMART_API_URL, headers=headers, params=params)

    if response.status_code in (401, 403):  # Token expirado ou inválido
        HOTMART_TOKEN = get_hotmart_token()
        headers["Authorization"] = f"Bearer {HOTMART_TOKEN}"
        response = requests.get(HOTMART_API_URL, headers=headers, params=params)


    if response.status_code != 200:
        return {
            "error": "Erro ao buscar vendas da Hotmart",
            "status": response.status_code,
            "detalhes": response.text
        }

    try:
        data = response.json()
    except Exception:
        return {"error": "Erro ao decodificar JSON da Hotmart"}

    vendas = data.get("items", [])
    resultado = insert_sales_to_db(vendas)

    return {
        "mensagem": f"Sucesso ao buscar e salvar vendas ({len(vendas)})",
        "resultado": resultado,
        "exemplo": vendas[:2]
    }
