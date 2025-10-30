export type NotaStatus = 'Pendente' | 'Autorizada' | 'Rejeitada' | 'Cancelada' ;

export type Nota = {
    valor: number;
    statusNota: NotaStatus;
    external_id: string;
    dataEmissao: string;
};

export type Cliente = {
    external_id: string;
    nome: string;
    valorCompra: number;
    notaServico: Nota;
    notaProduto: Nota;
};

