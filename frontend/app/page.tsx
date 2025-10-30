// ...existing code...
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import LogoSmile from '../app/images/logo_sm_simb (1).svg';
import { FaReceipt, FaBoxOpen, FaMoneyBillWave, FaExclamationTriangle, FaCheckCircle, FaTimesCircle, FaClock, FaBan, FaTimes, FaExternalLinkAlt } from 'react-icons/fa';
import Image from 'next/image';

// ...existing code...
type NotaStatus = 'Pendente' | 'Autorizada' | 'Rejeitada' | 'Cancelada';

type Nota = {
  valor: number;
  statusNota: NotaStatus;
  numero: string;
  dataEmissao: string;
};

type Cliente = {
  id: number;
  nome: string;
  valorCompra: number;
  notaServico: Nota;
  notaProduto: Nota;
};

// ...existing code...
const clientesMock: Cliente[] = [
  { id: 1, nome: 'João Silva', valorCompra: 5000, notaServico: { valor: 1000, statusNota: 'Autorizada', numero: 'NFS-001', dataEmissao: '2025-10-20' }, notaProduto: { valor: 4000, statusNota: 'Autorizada', numero: 'NF-001', dataEmissao: '2025-10-20' } },
  { id: 2, nome: 'Maria Santos', valorCompra: 3000, notaServico: { valor: 600, statusNota: 'Pendente', numero: 'NFS-002', dataEmissao: '2025-10-21' }, notaProduto: { valor: 2400, statusNota: 'Autorizada', numero: 'NF-002', dataEmissao: '2025-10-21' } },
  { id: 3, nome: 'Pedro Oliveira', valorCompra: 7500, notaServico: { valor: 1500, statusNota: 'Rejeitada', numero: 'NFS-003', dataEmissao: '2025-10-18' }, notaProduto: { valor: 6000, statusNota: 'Pendente', numero: 'NF-003', dataEmissao: '2025-10-18' } },
  { id: 4, nome: 'Ana Pereira', valorCompra: 10000, notaServico: { valor: 2000, statusNota: 'Cancelada', numero: 'NFS-004', dataEmissao: '2025-10-17' }, notaProduto: { valor: 8000, statusNota: 'Cancelada', numero: 'NF-004', dataEmissao: '2025-10-17' } },
  { id: 5, nome: 'Carlos Mendes', valorCompra: 15000, notaServico: { valor: 3000, statusNota: 'Autorizada', numero: 'NFS-005', dataEmissao: '2025-10-27' }, notaProduto: { valor: 12000, statusNota: 'Autorizada', numero: 'NF-005', dataEmissao: '2025-10-27' } },
  { id: 6, nome: 'Luiza Gomes', valorCompra: 4200, notaServico: { valor: 840, statusNota: 'Autorizada', numero: 'NFS-006', dataEmissao: '2025-10-26' }, notaProduto: { valor: 3360, statusNota: 'Rejeitada', numero: 'NF-006', dataEmissao: '2025-10-26' } },
];

// ...existing helper functions/status badge...
function statusColor(status: NotaStatus) {
  switch (status) {
    case 'Autorizada': return 'text-green-600';
    case 'Pendente': return 'text-yellow-500';
    case 'Rejeitada': return 'text-red-600';
    case 'Cancelada': return 'text-gray-500';
    default: return 'text-gray-600';
  }
}

function StatusBadge({ status }: { status: NotaStatus }) {
  const icon = status === 'Autorizada' ? <FaCheckCircle /> :
               status === 'Pendente' ? <FaClock /> :
               status === 'Rejeitada' ? <FaTimesCircle /> : <FaBan />;

  return (
    <div className={`inline-flex items-center gap-2 px-2 py-1 rounded-md ${statusColor(status)}`}>
      <span className="text-sm">{icon}</span>
      <span className="text-xs font-medium">{status}</span>
    </div>
  );
}

// --- Nova parte: modal e seleção de cliente ---
// ...existing code...
function ClientDetailModal({ client, onClose }: { client: Cliente | null; onClose: () => void }) {
  if (!client) return null;

  const somaNotas = +(client.notaServico.valor + client.notaProduto.valor).toFixed(2);
  const diff = +(somaNotas - client.valorCompra).toFixed(2);
  const initials = client.nome.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase();

  const openInNewTab = () => {
    window.open(`/cliente/${client.id}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-xl rounded-xl shadow-2xl overflow-hidden transform transition-all duration-200">
        {/* modal card - visual alinhado à página (escuro, transparente) */}
        <div className="bg-gradient-to-b from-slate-800/95 to-slate-900/95 border border-white/6 text-white rounded-xl">
          {/* header */}
          <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-white/6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500 text-white font-semibold shadow-sm">
                {initials}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white/95">{client.nome}</h3>
                <p className="text-xs text-white/70">Detalhes das notas e conferência</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={openInNewTab}
                className="hidden sm:inline-flex items-center gap-2 rounded-md px-3 py-1 text-sm bg-white/6 hover:bg-white/10 transition cursor-pointer"
                aria-label="Abrir em nova aba"
              >
                Abrir em aba <FaExternalLinkAlt className="text-xs" />
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-md text-white/80 hover:bg-white/8 transition cursor-pointer"
                aria-label="Fechar"
              >
                <FaTimes />
              </button>
            </div>
          </div>

          {/* body */}
          <div className="px-5 py-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 mb-4">
              <div className="rounded-md border border-white/6 bg-slate-800/60 p-3">
                <div className="text-xs text-white/70">Soma das notas</div>
                <div className="mt-1 text-sm font-semibold">R$ {somaNotas.toLocaleString('pt-BR')}</div>
              </div>

              <div className={`rounded-md border border-white/6 p-3 ${Math.abs(diff) > 0.01 ? 'bg-red-900/30' : 'bg-emerald-900/30'}`}>
                <div className="text-xs text-white/70">Diferença</div>
                <div className={`mt-1 text-sm font-semibold ${Math.abs(diff) > 0.01 ? 'text-red-400' : 'text-emerald-300'}`}>
                  {diff === 0 ? 'OK' : `R$ ${diff.toLocaleString('pt-BR')}`}
                </div>
              </div>

              <div className="rounded-md border border-white/6 bg-slate-800/60 p-3">
                <div className="text-xs text-white/70">Última emissão</div>
                <div className="mt-1 text-sm font-semibold">{new Date(client.notaServico.dataEmissao).toLocaleDateString('pt-BR')}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {/* Nota de Serviço */}
              <div className="rounded-md border border-white/6 p-4 bg-slate-800/60">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm font-medium text-white/95">Nota de Serviço</div>
                    <div className="text-xs text-white/70">{client.notaServico.numero}</div>
                  </div>
                  <div className={`inline-flex items-center gap-2 rounded-md px-2 py-1 text-sm ${statusColor(client.notaServico.statusNota)}`}>
                    {client.notaServico.statusNota}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="text-xs text-white/70">Valor</div>
                  <div className="text-sm font-semibold">R$ {client.notaServico.valor.toLocaleString('pt-BR')}</div>
                  <div className="text-xs text-white/50 mt-1">Categoria: Serviço (20%)</div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button className="text-sm inline-flex items-center gap-2 rounded-md px-3 py-1 bg-white/5 hover:bg-white/10 transition cursor-pointer">Baixar XML</button>
                  <button className="text-sm inline-flex items-center gap-2 rounded-md px-3 py-1 bg-white/5 hover:bg-white/10 transition cursor-pointer">Reenviar</button>
                </div>
              </div>

              {/* Nota de Produto */}
              <div className="rounded-md border border-white/6 p-4 bg-slate-800/60">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm font-medium text-white/95">Nota de Produto</div>
                    <div className="text-xs text-white/70">{client.notaProduto.numero}</div>
                  </div>
                  <div className={`inline-flex items-center gap-2 rounded-md px-2 py-1 text-sm ${statusColor(client.notaProduto.statusNota)}`}>
                    {client.notaProduto.statusNota}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="text-xs text-white/70">Valor</div>
                  <div className="text-sm font-semibold">R$ {client.notaProduto.valor.toLocaleString('pt-BR')}</div>
                  <div className="text-xs text-white/50 mt-1">Categoria: Produto (80%)</div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button className="text-sm inline-flex items-center gap-2 rounded-md px-3 py-1 bg-white/5 hover:bg-white/10 transition cursor-pointer">Baixar XML</button>
                  <button className="text-sm inline-flex items-center gap-2 rounded-md px-3 py-1 bg-white/5 hover:bg-white/10 transition cursor-pointer">Reenviar</button>
                </div>
              </div>
            </div>

            {/* Observações */}
            <div className="mt-4 rounded-md border border-white/6 bg-slate-800/60 p-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-white/95">Observações</div>
                  <div className="text-xs text-white/70">Notas internas sobre ações tomadas</div>
                </div>
                <div className="text-xs text-white/60">Histórico: --</div>
              </div>

              <textarea
                placeholder="Registrar observação..."
                className="mt-2 w-full resize-none rounded-md border border-white/6 p-2 text-sm bg-slate-900/60 text-white"
                rows={3}
              />
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button onClick={onClose} className="px-3 py-1 rounded-md border border-white/6 text-sm text-white/90 hover:bg-white/6 transition cursor-pointer">Fechar</button>
              <button className="px-3 py-1 rounded-md bg-emerald-600 text-white text-sm hover:bg-emerald-700 transition cursor-pointer">Salvar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
// ...existing code...


export default function Home() {
  

  
  const [selectedClient, setSelectedClient] = useState<Cliente | null>(null);

  const totalFaturado = clientesMock.reduce((s, c) => s + c.valorCompra, 0);
  const totalNotasServicoCount = clientesMock.length;
  const totalNotasProdutoCount = clientesMock.length;
  const totalNotasServicoValue = clientesMock.reduce((s, c) => s + c.notaServico.valor, 0);
  const totalNotasProdutoValue = clientesMock.reduce((s, c) => s + c.notaProduto.valor, 0);

  const divergentes = clientesMock.filter(c => {
    const somaNotas = +(c.notaServico.valor + c.notaProduto.valor).toFixed(2);
    return Math.abs(somaNotas - c.valorCompra) > 0.01;
  });
  const divergentesCount = divergentes.length;
  const differenceTotal = totalFaturado - (totalNotasServicoValue + totalNotasProdutoValue);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-700 text-white">
      <header className="container mx-auto p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="">
            <Image src={LogoSmile} alt="Logo" className="h-10" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Sistema de Controle e Automação de Notas Fiscais</h1>
            <p className="text-sm text-white/70">Controle de faturamento e notas fiscais</p>
          </div>
        </div>

        <nav className="flex items-center gap-3">
          <Link href="" className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-md backdrop-blur-sm border border-white/10">Dashboard</Link>
        </nav>
      </header>

      <section className="container mx-auto p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white/5 p-5 rounded-xl shadow-md border border-white/6 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-emerald-600/20">
              <FaBoxOpen className="text-2xl text-emerald-300" />
            </div>
            <div>
              <div className="text-sm text-white/80">Notas de Produto</div>
              <div className="text-2xl font-semibold">{totalNotasProdutoCount}</div>
              <div className="text-xs text-white/70">Total R$ {totalNotasProdutoValue.toLocaleString('pt-BR')}</div>
            </div>
          </div>

          <div className="bg-white/5 p-5 rounded-xl shadow-md border border-white/6 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-blue-600/20">
              <FaReceipt className="text-2xl text-blue-300" />
            </div>
            <div>
              <div className="text-sm text-white/80">Notas de Serviço</div>
              <div className="text-2xl font-semibold">{totalNotasServicoCount}</div>
              <div className="text-xs text-white/70">Total R$ {totalNotasServicoValue.toLocaleString('pt-BR')}</div>
            </div>
          </div>

          <div className="bg-white/5 p-5 rounded-xl shadow-md border border-white/6 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-indigo-600/20">
              <FaMoneyBillWave className="text-2xl text-indigo-300" />
            </div>
            <div>
              <div className="text-sm text-white/80">Total Faturado</div>
              <div className="text-2xl font-semibold">R$ {totalFaturado.toLocaleString('pt-BR')}</div>
              <div className="text-xs text-white/70">Clientes: {clientesMock.length}</div>
            </div>
          </div>

          <div className="bg-white/5 p-5 rounded-xl shadow-md border border-white/6 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-red-600/20">
              <FaExclamationTriangle className="text-2xl text-red-300" />
            </div>
            <div>
              <div className="text-sm text-white/80">Divergentes</div>
              <div className="text-2xl font-semibold">{divergentesCount}</div>
              <div className={`text-xs ${differenceTotal > 0 ? 'text-red-300' : 'text-green-300'}`}>
                Diferença total R$ {Math.abs(differenceTotal).toLocaleString('pt-BR')}
              </div>
            </div>
          </div>
        </div>

<div className="bg-white/5 rounded-xl shadow-md border border-white/6 overflow-auto">
  <div className="px-6 py-4 border-b border-white/8">
    <div className="flex items-center justify-between">
      <div>
        <h2 className="text-lg font-semibold">Lista de Clientes / Notas</h2>
        <p className="text-sm text-white/70">Clique em um cliente para ver detalhes</p>
      </div>
      
      <div className="flex items-center gap-3">
        <button 
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-indigo-600/80 hover:bg-indigo-600 transition-colors duration-200 text-sm font-medium cursor-pointer"
          onClick={() => {
            // Adicione aqui a lógica para reenviar notas
            console.log('Reenviar notas');
          }}
        >
          <FaReceipt className="text-lg" />
          Reenviar Notas
        </button>
        
        <button 
          className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-md bg-emerald-600/80 hover:bg-emerald-600 transition-colors duration-200 text-sm font-medium"
          onClick={() => {
            // Adicione aqui a lógica para atualizar dados
            console.log('Atualizar dados');
          }}
        >
          <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Atualizar Dados
        </button>
      </div>
    </div>
  </div>

          <table className="min-w-full divide-y divide-white/6">
            <thead className="bg-white/3">
              <tr>
                <th className="px-6 py-3 text-left text-xs text-white/80">Cliente</th>
                <th className="px-6 py-3 text-left text-xs text-white/80">Valor Compra</th>
                <th className="px-6 py-3 text-left text-xs text-white/80">Nota Serviço</th>
                <th className="px-6 py-3 text-left text-xs text-white/80">Nota Produto</th>
                <th className="px-6 py-3 text-left text-xs text-white/80">Diferença</th>
                <th className="px-6 py-3 text-left text-xs text-white/80">Data</th>
              </tr>
            </thead>

            <tbody className="bg-transparent divide-y divide-white/6">
              {clientesMock.map(c => {
                const somaNotas = +(c.notaServico.valor + c.notaProduto.valor).toFixed(2);
                const diff = +(somaNotas - c.valorCompra).toFixed(2);
                return (
                  <tr
                    key={c.id}
                    className="hover:bg-white/2 cursor-pointer"
                    onClick={() => setSelectedClient(c)}
                  >
                    <td className="px-6 py-4">{c.nome}</td>
                    <td className="px-6 py-4">R$ {c.valorCompra.toLocaleString('pt-BR')}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div>R$ {c.notaServico.valor.toLocaleString('pt-BR')}</div>
                          <div className="text-xs text-white/60">{c.notaServico.numero}</div>
                        </div>
                        <StatusBadge status={c.notaServico.statusNota} />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div>R$ {c.notaProduto.valor.toLocaleString('pt-BR')}</div>
                          <div className="text-xs text-white/60">{c.notaProduto.numero}</div>
                        </div>
                        <StatusBadge status={c.notaProduto.statusNota} />
                      </div>
                    </td>
                    <td className={`px-6 py-4 font-medium ${Math.abs(diff) > 0.01 ? 'text-red-300' : 'text-green-300'}`}>
                      {diff === 0 ? 'OK' : `R$ ${diff.toLocaleString('pt-BR')}`}
                    </td>
                    <td className="px-6 py-4 text-sm text-white/60">{new Date(c.notaServico.dataEmissao).toLocaleDateString('pt-BR')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="container mx-auto p-6 text-center text-white/60">
        © {new Date().getFullYear()} SmileUniversity — Controle e Automação de NFs
      </footer>

      {/* modal */}
      <ClientDetailModal client={selectedClient} onClose={() => setSelectedClient(null)} />
    </main>
  );
}
// ...existing code...