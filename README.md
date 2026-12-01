# QuadraJá

MVP de uma plataforma de reserva de quadras de society e organização de partidas. Projeto da disciplina de Engenharia de Software (FACOM31501, UFU, 2026/2).

- **Abrir o MVP:** https://gustavofmaia7.github.io/quadraja/
- **Vídeo de apresentação:** https://gustavofmaia7.github.io/quadraja/video.html
- **Rastreabilidade (história → código e código → história):** [docs/rastreabilidade.md](docs/rastreabilidade.md)

Todos os dados são fictícios e ficam gravados só no navegador de quem abre.

## O que ele faz

1. O proprietário cadastra quadra, fotos, horários, preços e bloqueios e pede a publicação.
2. O administrador aprova ou recusa com justificativa.
3. O jogador busca, reserva (o horário fica retido por 10 minutos) e paga com Pix ou cartão de teste.
4. O organizador cria a partida, convida os amigos e sorteia dois times equilibrados.
5. O jogador cancela com a regra de reembolso e avalia; o proprietário acompanha reservas e o resumo financeiro.

## Contas de teste (senha `demo123`)

| Perfil | E-mail |
|---|---|
| Jogador e organizador | `rafael@quadraja.demo` |
| Jogadora convidada | `camila@quadraja.demo` |
| Proprietário (quadras 1 a 3) | `antonio@quadraja.demo` |
| Proprietária (Society Centro) | `lucia@quadraja.demo` |
| Administradora | `marina@quadraja.demo` |

Cartões de teste: `4111 1111 1111 1111` (aprovado) e `4000 0000 0000 0002` (recusado). Cada aba do navegador tem a sua sessão: dá para abrir duas abas com usuários diferentes.

A barra **Modo demonstração** adianta o relógio (para ver a pré-reserva vencer e o jogo acontecer), tira o gateway de pagamento do ar, mostra os e-mails simulados e restaura os dados.

## Como está organizado

| Camada | Arquivos | Conteúdo |
|---|---|---|
| Modelo | [`js/modelo/`](js/modelo), [`js/servicos.js`](js/servicos.js) | As mesmas classes, atributos e métodos do diagrama de classes |
| Persistência | [`js/repositorio.js`](js/repositorio.js) | Classe `Repositorio` (armazenamento do navegador) |
| Visão | [`js/telas.js`](js/telas.js), [`css/estilo.css`](css/estilo.css) | `V.<tela>` devolve o HTML de cada tela |
| Controle | [`js/controle.js`](js/controle.js), [`js/app.js`](js/app.js) | `A.<ação>` (cliques) e `F.<formulário>` chamam o modelo |

Não há instalação nem dependências: abra o `index.html` em qualquer navegador atual.

## Modelo de classes de projeto

O arquivo [`docs/modelo.mjs`](docs/modelo.mjs) é a fonte única do diagrama. O teste de conformidade compara esse modelo com o código.

![Diagrama geral](docs/diagramas/geral.png)

Detalhe por módulo: [usuários](docs/diagramas/usuarios.png), [quadra e agenda](docs/diagramas/quadras.png), [reserva e pagamento](docs/diagramas/reservas.png), [partida e times](docs/diagramas/partidas.png), [serviços](docs/diagramas/servicos.png).

## Testes

Precisam de Node 22 ou mais novo e do Google Chrome. Não instalam nada.

```
node testes/e2e.mjs               # percorre as 20 histórias e as 10 regras de negócio na tela
node testes/conformidade.mjs      # o código tem as classes, atributos, métodos e associações do modelo?
node testes/rastreabilidade.mjs   # toda história tem código e teste; todo método de domínio tem requisito?
```

Se o Chrome estiver em outro lugar, informe em `CHROME=/caminho/do/chrome`.

## Limitações assumidas

- Sem servidor: os dados ficam no navegador, então um convite só abre no navegador em que a partida foi criada, e duas abas que gravem no mesmo milésimo de segundo podem se sobrescrever.
- O gateway de pagamento é simulado (`GatewaySimulado` realiza a interface `PagamentoGateway`); nada é cobrado.
- E-mails não são enviados: aparecem em "E-mails simulados".
- A senha é resumida no navegador só para demonstração; num produto real isso fica no servidor.
