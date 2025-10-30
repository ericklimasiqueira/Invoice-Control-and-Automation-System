from typing import Optional
from apscheduler.schedulers.background import BackgroundScheduler

scheduler: Optional[BackgroundScheduler] = None

def start_scheduler():
    global scheduler
    if scheduler is not None and scheduler.running:
        print("⚠️ Scheduler já está rodando — não iniciando novamente.")
        return scheduler

    print("🚀 Iniciando o scheduler...")
    scheduler = BackgroundScheduler()

    # importa aqui dentro para evitar import cycles e garantir que routers já foram carregados
    try:
        from app.routers.hotmart import fetch_hotmart_sales
    except Exception as e:
        print("❌ Erro ao importar fetch_hotmart_sales:", e)
        raise

    try:
        from app.routers.notazz import fetch_notazz_invoices
    except Exception as e:
        print("❌ Erro ao importar fetch_notazz_invoices:", e)
        raise

    # Agenda jobs (ajuste os minutos conforme quiser)
    scheduler.add_job(
        fetch_hotmart_sales,
        "interval",
        minutes=3,
        id="hotmart_sales_task",
        replace_existing=True,
    )

    scheduler.add_job(
        fetch_notazz_invoices,
        "interval",
        minutes=5,
        id="notazz_invoices_task",
        replace_existing=True,
    )

    scheduler.start()
    print("🔄 Scheduler iniciado: Hotmart a cada 1 min, Notazz a cada 5 min.")
    return scheduler

def stop_scheduler():
    global scheduler
    if scheduler is None:
        print("⚠️ Scheduler não estava iniciado.")
        return
    print("⏹️ Parando scheduler...")
    try:
        scheduler.shutdown(wait=False)
    except Exception as e:
        print("❌ Erro ao desligar scheduler:", e)
    scheduler = None
    print("✅ Scheduler parado.")
