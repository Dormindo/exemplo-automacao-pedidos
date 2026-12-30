'use strict';

/*
 * Painel demonstrativo de pedidos.
 * Todos os dados são fictícios e ficam apenas no localStorage do navegador.
 */

const CHAVE_ARMAZENAMENTO = 'exemplo-automacao-pedidos:v1';

const STATUS = {
  recebido: 'Recebido',
  em_preparo: 'Em preparo',
  pronto: 'Pronto',
  entregue: 'Entregue',
  cancelado: 'Cancelado'
};

const STATUS_EM_ANDAMENTO = ['recebido', 'em_preparo', 'pronto'];

const elementos = {
  dataHoje: document.getElementById('data-hoje'),
  totalPedidos: document.getElementById('total-pedidos'),
  detalheCancelados: document.getElementById('detalhe-cancelados'),
  totalValor: document.getElementById('total-valor'),
  ticketMedio: document.getElementById('ticket-medio'),
  totalAndamento: document.getElementById('total-andamento'),
  formulario: document.getElementById('form-pedido'),
  cliente: document.getElementById('cliente'),
  item: document.getElementById('item'),
  valor: document.getElementById('valor'),
  canal: document.getElementById('canal'),
  statusInicial: document.getElementById('status-inicial'),
  observacao: document.getElementById('observacao'),
  busca: document.getElementById('busca'),
  filtroStatus: document.getElementById('filtro-status'),
  botaoLimparFiltros: document.getElementById('botao-limpar-filtros'),
  botaoExportar: document.getElementById('botao-exportar'),
  botaoRestaurar: document.getElementById('botao-restaurar'),
  resultadoFiltros: document.getElementById('resultado-filtros'),
  listaPedidos: document.getElementById('lista-pedidos'),
  estadoVazio: document.getElementById('estado-vazio'),
  mensagem: document.getElementById('mensagem')
};

const formatoMoeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});

let pedidos = carregarPedidos();

inicializar();

function inicializar() {
  elementos.dataHoje.textContent = formatarDataExtensa(new Date());

  elementos.formulario.addEventListener('submit', adicionarPedido);
  elementos.busca.addEventListener('input', () => renderizar());
  elementos.filtroStatus.addEventListener('change', () => renderizar());
  elementos.botaoLimparFiltros.addEventListener('click', limparFiltros);
  elementos.botaoExportar.addEventListener('click', exportarCsv);
  elementos.botaoRestaurar.addEventListener('click', restaurarExemplos);
  elementos.listaPedidos.addEventListener('change', alterarStatus);
  elementos.listaPedidos.addEventListener('click', removerPedido);

  renderizar();
}

function criarExemplos() {
  const hoje = dataLocalISO(new Date());

  return [
    {
      id: 'exemplo-1',
      cliente: 'Ana Exemplo',
      item: 'Marmita do dia',
      valor: 32.5,
      canal: 'Retirada',
      status: 'em_preparo',
      observacao: 'Sem cebola',
      data: hoje,
      horario: horarioHaMinutos(18)
    },
    {
      id: 'exemplo-2',
      cliente: 'Bruno Modelo',
      item: 'Sanduíche artesanal + suco natural',
      valor: 41,
      canal: 'Balcão',
      status: 'recebido',
      observacao: '',
      data: hoje,
      horario: horarioHaMinutos(12)
    },
    {
      id: 'exemplo-3',
      cliente: 'Carla Fictícia',
      item: 'Bolo de cenoura (fatia)',
      valor: 14.9,
      canal: 'Entrega local',
      status: 'pronto',
      observacao: 'Embalar para presente',
      data: hoje,
      horario: horarioHaMinutos(35)
    },
    {
      id: 'exemplo-4',
      cliente: 'Diego Simulação',
      item: 'Salada fresca + café coado',
      valor: 29.8,
      canal: 'Balcão',
      status: 'entregue',
      observacao: '',
      data: hoje,
      horario: horarioHaMinutos(70)
    },
    {
      id: 'exemplo-5',
      cliente: 'Elisa Demonstração',
      item: 'Suco natural',
      valor: 12,
      canal: 'Retirada',
      status: 'cancelado',
      observacao: 'Cancelado no exemplo',
      data: hoje,
      horario: horarioHaMinutos(95)
    }
  ];
}

function carregarPedidos() {
  try {
    const conteudoSalvo = window.localStorage.getItem(CHAVE_ARMAZENAMENTO);

    if (!conteudoSalvo) {
      const exemplos = criarExemplos();
      salvarPedidos(exemplos);
      return exemplos;
    }

    const dados = JSON.parse(conteudoSalvo);

    if (!Array.isArray(dados)) {
      return criarExemplos();
    }

    return dados.filter(pedidoValido);
  } catch (erro) {
    // Se o navegador bloquear o armazenamento ou os dados estiverem corrompidos,
    // o painel continua funcionando apenas durante a sessão atual.
    console.warn('Não foi possível carregar os pedidos salvos.', erro);
    return criarExemplos();
  }
}

function pedidoValido(pedido) {
  return Boolean(
    pedido &&
    typeof pedido.id === 'string' &&
    typeof pedido.cliente === 'string' &&
    typeof pedido.item === 'string' &&
    Number.isFinite(Number(pedido.valor)) &&
    Number(pedido.valor) > 0 &&
    typeof pedido.canal === 'string' &&
    Object.hasOwn(STATUS, pedido.status) &&
    typeof pedido.data === 'string' &&
    typeof pedido.horario === 'string'
  );
}

function salvarPedidos(lista = pedidos) {
  try {
    window.localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(lista));
  } catch (erro) {
    console.warn('Não foi possível salvar os pedidos neste navegador.', erro);
    mostrarMensagem('A alteração foi feita, mas o navegador não permitiu salvá-la.');
  }
}

function adicionarPedido(evento) {
  evento.preventDefault();

  const cliente = elementos.cliente.value.trim();
  const item = elementos.item.value.trim();
  const valor = Number(elementos.valor.value);
  const observacao = elementos.observacao.value.trim();

  if (!cliente || !item || !Number.isFinite(valor) || valor <= 0) {
    mostrarMensagem('Preencha cliente, item e um valor maior que zero.');
    return;
  }

  const agora = new Date();
  const novoPedido = {
    id: criarId(),
    cliente,
    item,
    valor: Math.round(valor * 100) / 100,
    canal: elementos.canal.value,
    status: elementos.statusInicial.value,
    observacao,
    data: dataLocalISO(agora),
    horario: formatarHorario(agora)
  };

  pedidos = [novoPedido, ...pedidos];
  salvarPedidos();
  elementos.formulario.reset();
  elementos.statusInicial.value = 'recebido';
  renderizar();
  mostrarMensagem(`Pedido fictício de ${cliente} adicionado com sucesso.`);
  elementos.cliente.focus();
}

function alterarStatus(evento) {
  const seletor = evento.target.closest('.seletor-status');

  if (!seletor) {
    return;
  }

  const pedido = pedidos.find((item) => item.id === seletor.dataset.id);

  if (!pedido || !Object.hasOwn(STATUS, seletor.value)) {
    return;
  }

  pedido.status = seletor.value;
  salvarPedidos();
  renderizar({ focoNoStatusId: pedido.id });
  mostrarMensagem(
    `Status do pedido de ${pedido.cliente} alterado para ${STATUS[pedido.status]}.`
  );
}

function removerPedido(evento) {
  const botao = evento.target.closest('[data-acao="remover"]');

  if (!botao) {
    return;
  }

  const pedido = pedidos.find((item) => item.id === botao.dataset.id);

  if (!pedido) {
    return;
  }

  const confirmou = window.confirm(
    `Remover o pedido fictício de ${pedido.cliente}?`
  );

  if (!confirmou) {
    return;
  }

  pedidos = pedidos.filter((item) => item.id !== pedido.id);
  salvarPedidos();
  renderizar();
  mostrarMensagem(`Pedido fictício de ${pedido.cliente} removido.`);
  elementos.busca.focus();
}

function limparFiltros() {
  elementos.busca.value = '';
  elementos.filtroStatus.value = 'todos';
  renderizar();
  mostrarMensagem('Filtros limpos.');
  elementos.busca.focus();
}

function restaurarExemplos() {
  const confirmou = window.confirm(
    'Restaurar os pedidos de exemplo? As alterações salvas neste navegador serão substituídas.'
  );

  if (!confirmou) {
    return;
  }

  pedidos = criarExemplos();
  elementos.busca.value = '';
  elementos.filtroStatus.value = 'todos';
  salvarPedidos();
  renderizar();
  mostrarMensagem('Pedidos de exemplo restaurados.');
}

function obterPedidosFiltrados() {
  const termo = normalizarTexto(elementos.busca.value.trim());
  const statusSelecionado = elementos.filtroStatus.value;

  return pedidos.filter((pedido) => {
    const correspondeStatus =
      statusSelecionado === 'todos' || pedido.status === statusSelecionado;

    if (!correspondeStatus) {
      return false;
    }

    if (!termo) {
      return true;
    }

    const textoPesquisavel = normalizarTexto([
      pedido.cliente,
      pedido.item,
      pedido.canal,
      pedido.observacao || '',
      STATUS[pedido.status]
    ].join(' '));

    return textoPesquisavel.includes(termo);
  });
}

function renderizar(opcoes = {}) {
  renderizarTotais();

  const pedidosFiltrados = obterPedidosFiltrados();
  elementos.listaPedidos.replaceChildren(
    ...pedidosFiltrados.map(criarLinhaPedido)
  );

  elementos.estadoVazio.hidden = pedidosFiltrados.length > 0;
  elementos.botaoExportar.disabled = pedidosFiltrados.length === 0;
  elementos.resultadoFiltros.textContent = descreverResultado(pedidosFiltrados.length);

  if (opcoes.focoNoStatusId) {
    const seletor = elementos.listaPedidos.querySelector(
      `.seletor-status[data-id="${CSS.escape(opcoes.focoNoStatusId)}"]`
    );

    if (seletor) {
      seletor.focus();
    }
  }
}

function renderizarTotais() {
  const hoje = dataLocalISO(new Date());
  const pedidosDeHoje = pedidos.filter((pedido) => pedido.data === hoje);
  const pedidosValidos = pedidosDeHoje.filter((pedido) => pedido.status !== 'cancelado');
  const cancelados = pedidosDeHoje.length - pedidosValidos.length;
  const valorTotal = pedidosValidos.reduce(
    (soma, pedido) => soma + Number(pedido.valor),
    0
  );
  const ticketMedio = pedidosValidos.length > 0
    ? valorTotal / pedidosValidos.length
    : 0;
  const emAndamento = pedidosDeHoje.filter((pedido) =>
    STATUS_EM_ANDAMENTO.includes(pedido.status)
  ).length;

  elementos.totalPedidos.textContent = String(pedidosDeHoje.length);
  elementos.detalheCancelados.textContent = cancelados === 0
    ? 'Nenhum cancelado'
    : `${cancelados} ${cancelados === 1 ? 'cancelado' : 'cancelados'}`;
  elementos.totalValor.textContent = formatoMoeda.format(valorTotal);
  elementos.ticketMedio.textContent = formatoMoeda.format(ticketMedio);
  elementos.totalAndamento.textContent = String(emAndamento);
}

function criarLinhaPedido(pedido) {
  const linha = document.createElement('tr');

  linha.append(
    criarCelulaCliente(pedido),
    criarCelulaTexto('Item', pedido.item),
    criarCelulaHorario(pedido),
    criarCelulaTexto('Canal', pedido.canal),
    criarCelulaValor(pedido),
    criarCelulaStatus(pedido),
    criarCelulaAcoes(pedido)
  );

  return linha;
}

function criarCelulaCliente(pedido) {
  const celula = criarCelula('Cliente');
  const nome = document.createElement('span');
  nome.className = 'cliente-nome';
  nome.textContent = pedido.cliente;
  celula.append(nome);

  if (pedido.observacao) {
    const observacao = document.createElement('span');
    observacao.className = 'detalhe';
    observacao.textContent = pedido.observacao;
    celula.append(observacao);
  }

  return celula;
}

function criarCelulaTexto(rotulo, texto) {
  const celula = criarCelula(rotulo);
  celula.textContent = texto;
  return celula;
}

function criarCelulaHorario(pedido) {
  const celula = criarCelula('Horário');
  const horario = document.createElement('span');
  horario.textContent = pedido.horario;

  const data = document.createElement('span');
  data.className = 'detalhe';
  data.textContent = formatarDataCurta(pedido.data);

  celula.append(horario, data);
  return celula;
}

function criarCelulaValor(pedido) {
  const celula = criarCelula('Valor');
  celula.className = 'valor';
  celula.textContent = formatoMoeda.format(Number(pedido.valor));
  return celula;
}

function criarCelulaStatus(pedido) {
  const celula = criarCelula('Status');
  const idSeletor = `status-${pedido.id}`;

  const rotulo = document.createElement('label');
  rotulo.className = 'somente-leitor';
  rotulo.htmlFor = idSeletor;
  rotulo.textContent = `Status do pedido de ${pedido.cliente}`;

  const seletor = document.createElement('select');
  seletor.id = idSeletor;
  seletor.className = 'seletor-status';
  seletor.dataset.id = pedido.id;
  seletor.dataset.status = pedido.status;
  seletor.setAttribute(
    'aria-label',
    `Status do pedido de ${pedido.cliente}: ${STATUS[pedido.status]}`
  );

  Object.entries(STATUS).forEach(([valor, texto]) => {
    const opcao = document.createElement('option');
    opcao.value = valor;
    opcao.textContent = texto;
    opcao.selected = valor === pedido.status;
    seletor.append(opcao);
  });

  celula.append(rotulo, seletor);
  return celula;
}

function criarCelulaAcoes(pedido) {
  const celula = criarCelula('Ações');
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'botao botao--perigo';
  botao.dataset.acao = 'remover';
  botao.dataset.id = pedido.id;
  botao.textContent = 'Remover';
  botao.setAttribute('aria-label', `Remover pedido fictício de ${pedido.cliente}`);
  celula.append(botao);
  return celula;
}

function criarCelula(rotulo) {
  const celula = document.createElement('td');
  celula.dataset.rotulo = rotulo;
  return celula;
}

function descreverResultado(quantidade) {
  if (quantidade === 0) {
    return 'Nenhum pedido corresponde aos filtros atuais.';
  }

  if (quantidade === pedidos.length) {
    return `Mostrando ${quantidade} ${quantidade === 1 ? 'pedido' : 'pedidos'}.`;
  }

  return `Mostrando ${quantidade} de ${pedidos.length} pedidos.`;
}

function exportarCsv() {
  const pedidosFiltrados = obterPedidosFiltrados();

  if (pedidosFiltrados.length === 0) {
    mostrarMensagem('Não há pedidos visíveis para exportar.');
    return;
  }

  const cabecalho = [
    'ID',
    'Data',
    'Horário',
    'Cliente fictício',
    'Item',
    'Canal',
    'Observação',
    'Status',
    'Valor (R$)'
  ];

  const linhas = pedidosFiltrados.map((pedido) => [
    pedido.id,
    formatarDataCurta(pedido.data),
    pedido.horario,
    pedido.cliente,
    pedido.item,
    pedido.canal,
    pedido.observacao || '',
    STATUS[pedido.status],
    Number(pedido.valor).toFixed(2).replace('.', ',')
  ]);

  const conteudo = [cabecalho, ...linhas]
    .map((linha) => linha.map(escaparCsv).join(';'))
    .join('\r\n');

  // O BOM ajuda planilhas a reconhecerem acentos em UTF-8.
  const arquivo = new Blob([`\uFEFF${conteudo}`], {
    type: 'text/csv;charset=utf-8'
  });
  const endereco = URL.createObjectURL(arquivo);
  const link = document.createElement('a');

  link.href = endereco;
  link.download = `pedidos-exemplo-${dataLocalISO(new Date())}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(endereco);

  mostrarMensagem(
    `${pedidosFiltrados.length} ${pedidosFiltrados.length === 1 ? 'pedido exportado' : 'pedidos exportados'} em CSV.`
  );
}

function escaparCsv(valor) {
  let texto = String(valor ?? '');

  // Evita que uma célula comece como fórmula ao abrir o CSV em uma planilha.
  if (/^[=+\-@\t\r]/.test(texto)) {
    texto = `'${texto}`;
  }

  if (/[";\r\n]/.test(texto)) {
    texto = `"${texto.replaceAll('"', '""')}"`;
  }

  return texto;
}

function mostrarMensagem(texto) {
  elementos.mensagem.textContent = texto;
}

function criarId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }

  return `pedido-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizarTexto(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function dataLocalISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function formatarHorario(data) {
  const horas = String(data.getHours()).padStart(2, '0');
  const minutos = String(data.getMinutes()).padStart(2, '0');
  return `${horas}:${minutos}`;
}

function horarioHaMinutos(minutos) {
  const data = new Date(Date.now() - minutos * 60 * 1000);
  return formatarHorario(data);
}

function formatarDataCurta(dataISO) {
  const [ano, mes, dia] = String(dataISO).split('-');

  if (!ano || !mes || !dia) {
    return dataISO;
  }

  return `${dia}/${mes}/${ano}`;
}

function formatarDataExtensa(data) {
  const texto = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(data);

  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
