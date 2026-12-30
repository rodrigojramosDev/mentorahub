# MentoraHub — Portal institucional

Portal estático em HTML, CSS e JavaScript, preparado para publicação no GitHub Pages.

## Objetivos técnicos

- HTML semântico e navegação por teclado.
- Layout responsivo e preferência por movimento reduzido.
- CSS e JavaScript externos, sem bibliotecas de terceiros em tempo de execução.
- Conteúdo institucional separado dos arquivos de apresentação.
- Testes automatizados básicos com Node.js, sem dependências externas.
- Publicação automatizada por GitHub Actions após aprovação dos testes.

## Estrutura

```text
.
├── index.html
├── 404.html
├── assets/
│   ├── css/styles.css
│   ├── js/main.js
│   └── favicon.svg
├── data/
│   ├── impact.json
│   └── team.json
├── docs/
├── tests/site.test.js
└── .github/workflows/pages.yml
```

## Executar localmente

Requer Node.js 20 ou superior.

```bash
npm test
python3 -m http.server 8000
```

Abra `http://localhost:8000` no navegador.

## Publicar no GitHub Pages

1. Crie um repositório GitHub chamado `mentorahub` (ou outro nome escolhido).
2. Envie todo o conteúdo desta pasta para a branch `main`.
3. No GitHub, abra **Settings → Pages**.
4. Em **Build and deployment**, selecione **GitHub Actions** como fonte.
5. Acompanhe a execução em **Actions**. O workflow executa os testes e publica somente após aprovação.
6. A URL publicada aparecerá no ambiente `github-pages` da execução.

O endereço final depende do nome da conta e do repositório. Não há URL presumida neste projeto.

## Conteúdo que exige validação antes da publicação

A versão atual preserva a proposta institucional e a oração do projeto original, mas aplica salvaguardas editoriais:

- Indicadores quantitativos anteriores foram substituídos por aviso de validação. Só devem voltar após comprovação, período de referência, metodologia e responsável pela conferência.
- Perfis pessoais, fotografias e depoimentos não foram migrados. Só devem ser incluídos após confirmação de identidade, função, autorização de uso e revisão do conteúdo.
- Endereço, horário e associação nominal a uma instituição parceira não foram publicados. Reintroduzir apenas após confirmação de autorização institucional e atualidade das informações.
- A descrição de programas foi redigida como frentes de atuação, não como garantia de serviços atualmente disponíveis.
- Os links de formulário e comunidade foram preservados do HTML de origem; confirmar se continuam ativos e adequados antes do lançamento público.

Consulte `docs/RELEASE-CHECKLIST.md` antes de publicar.

## Dados e privacidade

Não armazene neste repositório público dados pessoais de beneficiários, doadores, voluntários, documentos, assinaturas, dados bancários, listas nominais, autorizações individuais ou registros de atendimento. Use armazenamento privado com controle de acesso.

## Licença e marca

Nenhuma licença aberta foi atribuída. Até decisão expressa dos titulares, código, textos, identidade visual e marca permanecem sujeitos aos direitos aplicáveis. Não use uma licença permissiva por padrão.
