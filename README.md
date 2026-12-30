# Painel de Pedidos — Exemplo Demonstrativo

Projeto de portfólio feito do zero com **HTML, CSS e JavaScript puro**, sem frameworks, bibliotecas, fontes externas ou imagens de terceiros.

O painel simula a organização de pedidos de um pequeno negócio local fictício. Ele serve para demonstrar interface, manipulação de dados no navegador, filtros, cálculos simples, persistência local e exportação de arquivo.

> **Aviso importante:** todos os nomes, itens, horários e valores são fictícios. Este projeto não foi feito para armazenar dados reais de clientes e não possui backend, login, pagamentos ou qualquer tipo de coleta de informações.

## Funcionalidades

- Adicionar pedidos fictícios com cliente, item, valor, canal, status inicial e observação opcional;
- Alterar o status de cada pedido diretamente na lista;
- Remover um pedido, com confirmação antes da exclusão;
- Filtrar pedidos por status;
- Buscar por cliente, item, canal, observação ou status, ignorando maiúsculas e acentos;
- Limpar os filtros rapidamente;
- Visualizar os totais do dia:
  - quantidade de pedidos;
  - quantidade de pedidos cancelados;
  - valor total, sem contar cancelados;
  - ticket médio dos pedidos válidos;
  - quantidade de pedidos em andamento;
- Exportar em CSV os pedidos visíveis de acordo com os filtros atuais;
- Salvar as alterações no `localStorage` do navegador;
- Restaurar os pedidos de exemplo a qualquer momento;
- Exibir um aviso demonstrativo deixando claro que os dados são fictícios e locais.

## Status disponíveis

| Status | Significado no exemplo |
| --- | --- |
| Recebido | O pedido acabou de entrar no painel |
| Em preparo | O pedido está sendo preparado |
| Pronto | O pedido aguarda retirada ou entrega |
| Entregue | O pedido foi concluído |
| Cancelado | O pedido não entra no valor total nem no ticket médio |

Pedidos com status **Recebido**, **Em preparo** ou **Pronto** são considerados “em andamento” no resumo do dia.

## Como abrir o projeto

Não é necessário instalar nada.

### Opção 1: abrir o arquivo diretamente

Abra o arquivo `index.html` em um navegador moderno.

### Opção 2: usar um servidor local simples

Na pasta do projeto, execute:

```bash
python3 -m http.server 8000
```

Depois, acesse no navegador:

```text
http://localhost:8000
```

Para encerrar o servidor, pressione `Ctrl + C` no terminal.

## Estrutura dos arquivos

```text
exemplo-automacao-pedidos/
├── index.html
├── style.css
├── script.js
└── README.md
```

| Arquivo | Responsabilidade |
| --- | --- |
| `index.html` | Estrutura semântica da página, formulário, filtros, tabela e textos |
| `style.css` | Layout responsivo, cores, estados visuais, modo escuro e estilos de impressão |
| `script.js` | Dados de exemplo, cadastro, filtros, totais, persistência e exportação CSV |
| `README.md` | Documentação do projeto |

## Como os dados funcionam

Na primeira abertura, o JavaScript cria cinco pedidos fictícios com a data do dia atual. Isso permite que o “Resumo do dia” já apareça preenchido durante a demonstração.

As alterações são salvas no navegador com a chave:

```text
exemplo-automacao-pedidos:v1
```

Isso significa que:

- os dados permanecem após recarregar a página no mesmo navegador;
- os dados não são enviados para nenhum servidor;
- outro navegador ou outro computador terá uma cópia separada;
- limpar os dados do navegador pode apagar as alterações;
- o botão **Restaurar exemplos** substitui a lista salva pelos cinco pedidos fictícios originais.

Se o navegador bloquear o `localStorage`, o painel continua funcionando durante a sessão, mas as alterações podem não permanecer após recarregar a página.

## Exportação em CSV

O botão **Exportar CSV** gera um arquivo com os pedidos que estão visíveis no momento. Portanto, se houver uma busca ou um filtro de status ativo, somente os pedidos correspondentes serão exportados.

O arquivo usa:

- separador `;`, comum em planilhas configuradas para português;
- codificação UTF-8 com BOM, para preservar acentos;
- valor monetário com vírgula decimal;
- proteção contra células que começam como fórmula em planilhas.

O nome gerado segue o padrão:

```text
pedidos-exemplo-AAAA-MM-DD.csv
```

## Acessibilidade

O projeto inclui cuidados como:

- HTML semântico com `header`, `main`, `section`, `footer`, tabela e legenda;
- link “Pular para o conteúdo principal”;
- rótulos associados aos campos do formulário e aos filtros;
- rótulos acessíveis nos seletores de status e botões de remoção;
- mensagens de confirmação em região `aria-live`;
- contagem de resultados anunciada para tecnologias assistivas;
- foco visível ao navegar pelo teclado;
- retorno do foco ao seletor após alterar um status;
- áreas de toque e clique com altura mínima confortável;
- suporte a `prefers-reduced-motion` para reduzir animações;
- suporte ao modo escuro do sistema por `prefers-color-scheme`;
- mensagem alternativa quando o JavaScript está desativado.

## Responsividade

O layout se adapta a diferentes tamanhos de tela:

- em telas largas, o formulário fica ao lado da lista de pedidos;
- os cartões de resumo passam de quatro para duas colunas em telas intermediárias;
- em telas pequenas, formulário, filtros e cartões são empilhados;
- no celular, cada linha da tabela vira um bloco legível com o nome de cada campo, sem depender apenas de rolagem horizontal.

## Segurança e privacidade nesta demonstração

Mesmo sendo um exemplo local, o código adota alguns cuidados básicos:

- textos digitados são inseridos na página com `textContent`, reduzindo o risco de injeção de HTML;
- dados lidos do `localStorage` passam por uma validação simples antes de serem exibidos;
- células do CSV são escapadas e protegidas contra início de fórmula;
- não há chaves, senhas, contatos reais ou chamadas para serviços externos;
- não há rastreamento, analytics ou envio de dados.

Esses cuidados não transformam o projeto em um sistema de produção. Um sistema real precisaria de backend, autenticação, autorização, banco de dados, registros de auditoria, backups e uma política adequada de privacidade.

## Limitações

Por ser uma demonstração de front-end, este projeto **não** possui:

- cadastro real de clientes;
- login ou controle de permissões;
- banco de dados compartilhado;
- sincronização entre dispositivos;
- notificações;
- integração com pagamentos;
- controle de estoque;
- impressão de comandas;
- relatórios históricos completos;
- garantia de retenção dos dados salvos no navegador.

## Possíveis evoluções

Algumas ideias para transformar a demonstração em um projeto maior:

1. Criar uma API com autenticação e banco de dados;
2. Separar usuários por função, como atendimento, cozinha e administração;
3. Adicionar histórico de mudanças de status;
4. Criar relatórios por período, canal e produto;
5. Adicionar cadastro de produtos e controle de estoque;
6. Permitir impressão de comanda;
7. Criar testes automatizados para cálculos, filtros e exportação;
8. Adicionar sincronização em tempo real entre dispositivos autorizados.

## Verificação rápida

Para conferir a sintaxe do JavaScript com Node.js, execute na pasta do projeto:

```bash
node --check script.js
```

Se nenhum erro for exibido, o arquivo passou na verificação de sintaxe.

Também vale testar manualmente:

1. Adicionar um pedido fictício;
2. Alterar o status dele;
3. Recarregar a página e confirmar que a alteração permaneceu;
4. Buscar por parte do nome ou do item;
5. Filtrar por um status;
6. Exportar o CSV;
7. Clicar em **Restaurar exemplos**;
8. Reduzir a largura da janela e navegar usando apenas o teclado.

## Tecnologias utilizadas

- HTML5;
- CSS3;
- JavaScript moderno executado no navegador;
- `localStorage`;
- `Blob` e `URL.createObjectURL` para gerar o CSV;
- `Intl.NumberFormat` e `Intl.DateTimeFormat` para formatação em português brasileiro.

## Uso

Projeto criado para fins de estudo e demonstração em portfólio. Adapte livremente a ideia para outros exemplos, mantendo dados reais fora de versões demonstrativas públicas.
