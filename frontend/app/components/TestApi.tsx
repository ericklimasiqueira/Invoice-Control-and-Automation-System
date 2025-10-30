"use client";
import { useEffect, useState } from "react";
import api from "@/services/api";

export function TestApi(){
    const [status, setStatus] = useState<string>("Carregando...");
    const [db, setDb]= useState<string>("Nada...");


    useEffect(() => {
        api.get("/ping")
        .then((response) => setStatus(response.data.status))
        .catch(() => setStatus("Erro ao conectar à API"));

        api.get("/check_db")
        .then((response) => setDb(response.data))
        .catch((err) => console.error(err));
    }, []);

    return (
        <div className="p-6">
        <h1 className="text-xl font-bold mb-2">Status da API: {status}</h1>
        {db && (
            <pre className="bg-gray-100 p-4 rounded text-black text-sm">
            {JSON.stringify(db, null, 2)}
            </pre>
        )}
        </div>
  );
}