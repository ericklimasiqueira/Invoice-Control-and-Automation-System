'use client';

import React, { useEffect, useState } from 'react';
import api from '@/services/api';
import Card from './Card';
import { FaBoxOpen, FaReceipt, FaMoneyBillWave, FaExclamationTriangle } from 'react-icons/fa';

interface Invoice {
  id: string;
  type: 'nfe' | 'nfse';
  status: string;
  amount: number;
  [key: string]: unknown;
}

interface DashboardData {
  totalNotasProdutoCount: number;
  totalNotasProdutoValue: number;
  totalNotasServicoCount: number;
  totalNotasServicoValue: number;
  totalFaturado: number;
  divergentesCount: number;
  differenceTotal: number;
}

const DashboardCards = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const response = await api.get('/getinvoices/get_invoices');
        const invoices: Invoice[] = response.data.data;

        const notasProduto = invoices.filter((i) => i.type === 'nfe');
        const notasServico = invoices.filter((i) => i.type === 'nfse');
        const divergentes = invoices.filter((i) => i.status.toLowerCase() !== 'autorizada');

        const totalNotasProdutoValue = notasProduto.reduce((acc, i) => acc + i.amount, 0);
        const totalNotasServicoValue = notasServico.reduce((acc, i) => acc + i.amount, 0);
        const totalFaturado = totalNotasProdutoValue + totalNotasServicoValue;
        const differenceTotal = divergentes.reduce((acc, i) => acc + i.amount, 0);

        setData({
          totalNotasProdutoCount: notasProduto.length,
          totalNotasProdutoValue,
          totalNotasServicoCount: notasServico.length,
          totalNotasServicoValue,
          totalFaturado,
          divergentesCount: divergentes.length,
          differenceTotal,
        });
      } catch (error) {
        console.error('Erro ao buscar dados do dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoices();
  }, []);

  if (loading) return <div className="text-white">Carregando...</div>;
  if (!data) return <div className="text-red-500">Erro ao carregar dados</div>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <Card
        icon={<FaBoxOpen className="text-2xl text-emerald-300" />}
        title="Notas de Produto"
        mainValue={data.totalNotasProdutoCount}
        subValue={`Total R$ ${data.totalNotasProdutoValue.toLocaleString('pt-BR')}`}
        bgColor="bg-emerald-600/20"
      />

      <Card
        icon={<FaReceipt className="text-2xl text-blue-300" />}
        title="Notas de Serviço"
        mainValue={data.totalNotasServicoCount}
        subValue={`Total R$ ${data.totalNotasServicoValue.toLocaleString('pt-BR')}`}
        bgColor="bg-blue-600/20"
      />

      <Card
        icon={<FaMoneyBillWave className="text-2xl text-indigo-300" />}
        title="Total Faturado"
        mainValue={`R$ ${data.totalFaturado.toLocaleString('pt-BR')}`}
        subValue={`Notas: ${data.totalNotasProdutoCount + data.totalNotasServicoCount}`}
        bgColor="bg-indigo-600/20"
      />

      <Card
        icon={<FaExclamationTriangle className="text-2xl text-red-300" />}
        title="Divergentes"
        mainValue={data.divergentesCount}
        subValue={`Diferença R$ ${Math.abs(data.differenceTotal).toLocaleString('pt-BR')}`}
        bgColor="bg-red-600/20"
      />
    </div>
  );
};

export default DashboardCards;
