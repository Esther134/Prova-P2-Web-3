# Consulta de CEP e Cadastro de Clientes

Aplicação web desenvolvida para a avaliação prática (P2) da disciplina **Desenvolvimento Web III** (DSM — FATEC Franco da Rocha).

## Objetivo

Permitir a consulta de endereços por CEP utilizando a API pública **ViaCEP** (`fetch`), preencher automaticamente logradouro, bairro, cidade e UF no formulário e cadastrar clientes em uma tabela mantida em memória na própria página.

## Tecnologias Utilizadas

- HTML5
- CSS3
- Bootstrap 5
- JavaScript (ES6+ / Fetch API)
- API pública [ViaCEP](https://viacep.com.br/)

## Estrutura do Projeto

```text
Prova-P2-Web-3/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── README.md
```

## Como Executar

1. Baixe ou clone este repositório.
2. Abra o arquivo `index.html` diretamente no navegador (ou utilize uma extensão como **Live Server**).
3. É necessário acesso à internet para carregar o Bootstrap via CDN e consultar os CEPs na API ViaCEP.

## Como Usar

1. Informe **Nome**, **E-mail** e, opcionalmente, **Telefone**.
2. Digite um **CEP** válido com 8 dígitos (por exemplo, `01001-000`) e clique em **Buscar CEP**.
3. Os campos **Logradouro (Rua)**, **Bairro**, **Cidade** e **UF** serão preenchidos automaticamente.
4. Informe o **Número** e, se desejar, o **Complemento**.
5. Clique em **Cadastrar cliente** para adicionar o registro à tabela abaixo do formulário.
6. Os clientes permanecem listados enquanto a página estiver aberta, com opção de remoção individual.
