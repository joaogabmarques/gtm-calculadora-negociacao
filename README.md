# Calculadora de Negociação Comercial — Lastro

App interno (React + TypeScript + Tailwind, sem backend) para o time de Account
Management simular uma condição de negociação e descobrir na hora se pode oferecer
aquilo ao cliente ou se precisa escalar — e para quem.

O output é sempre um dos três vereditos:
1. **Você pode oferecer isso**
2. **Não pode oferecer — escale** (mostra a regra e o(s) nome(s) da alçada certa)
3. **Não pode oferecer — sem alçada que libere** (casos como "não fazemos", ex.: down-sell anual→mensal fora de anti-churn)

## SSO — login com conta Google @lastro.co

O acesso ao app é protegido por Google Sign-In, aceitando apenas contas
verificadas do domínio **@lastro.co**. Para funcionar, é preciso criar um
OAuth Client ID no Google Cloud (é gratuito, leva ~5 minutos):

1. Acesse [console.cloud.google.com](https://console.cloud.google.com) com uma conta @lastro.co.
2. Crie (ou selecione) um projeto — ex.: "calculadora-negociacao".
3. Menu **APIs & Services → OAuth consent screen**: tipo **Internal** (só contas
   da organização Lastro), preencha nome do app e e-mail de contato.
4. Menu **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**
   - Authorized JavaScript origins:
     - `http://localhost:5173` (para desenvolvimento local)
     - `https://SEU-APP.vercel.app` (a URL que o Vercel gerar — dá pra adicionar depois)
5. Copie o **Client ID** gerado (formato `xxxx.apps.googleusercontent.com`).
6. Configure a variável de ambiente `VITE_GOOGLE_CLIENT_ID`:
   - **Local**: crie um arquivo `.env.local` na raiz com `VITE_GOOGLE_CLIENT_ID=seu-client-id`
     (use o `.env.example` como modelo).
   - **Vercel**: Project → Settings → Environment Variables → adicione
     `VITE_GOOGLE_CLIENT_ID` com o mesmo valor e faça redeploy.

Marcar o consent screen como **Internal** já bloqueia contas de fora da
organização no próprio Google; o app ainda valida o domínio do e-mail como
segunda camada.

**Limitação importante**: como o app é 100% estático (sem backend), a validação
acontece no navegador. Isso impede o uso casual por quem não tem conta Lastro,
mas não é segurança forte — o código e as regras do app ficam no bundle público.
Se um dia isso precisar ser blindado de verdade (ex.: dados sensíveis), o caminho
é colocar a checagem num backend/middleware (Vercel Functions, por exemplo).

## Rodar localmente

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`. Sem `VITE_GOOGLE_CLIENT_ID` configurado, a tela de
login mostra um aviso e (apenas em modo dev) um atalho para entrar sem login.

## Publicar no GitHub

```bash
git init
git add .
git commit -m "Calculadora de negociação comercial"
git branch -M main
git remote add origin <URL_DO_SEU_REPO_VAZIO_NO_GITHUB>
git push -u origin main
```

## Publicar no Vercel

1. Em vercel.com, "Add New Project" -> importe o repositório do GitHub.
2. O Vercel detecta Vite automaticamente (build command `npm run build`, output `dist`). Não precisa configurar nada.
3. Deploy. Prontinho — cada push na branch `main` gera um novo deploy.

## Estrutura do código

```
src/
  data/
    pricing.ts   # Tabela de planos e preços (vem da planilha de pricing)
    policy.ts    # Nomes/contatos de alçada e textos das regras
  lib/
    engine.ts    # A lógica de decisão em si — cada função avalia uma situação e devolve um veredito
  components/    # Telas e formulários (um arquivo por situação + primitivos reutilizáveis)
  App.tsx        # Orquestra o fluxo: escolher situação -> formulário -> resultado
```

## Testes

A lógica de decisão tem 26 testes automatizados (`src/lib/engine.test.ts`) cobrindo cada
regra da política, incluindo os casos-limite (margem Enterprise, condições das abordagens
de up-sell, bloqueios do down-sell). Rode com:

```bash
npm test
```

Sempre que a política mudar e o `engine.ts` for editado, atualize os testes junto — eles
são a garantia de que a calculadora continua fiel ao documento.

**Se os preços dos planos mudarem:** edite só `src/data/pricing.ts`.
**Se os nomes de quem aprova cada alçada mudarem:** edite só `src/data/policy.ts` (objeto `CONTATOS`).
**Se a política em si mudar** (novos percentuais, novas condições, etc.): a lógica está em
`src/lib/engine.ts`, uma função por situação (`avaliarMensalDesconto`, `avaliarMigracaoAnual`,
`avaliarUpsell`, `avaliarDownsell`, `avaliarIsencao`). Como você mencionou, o ideal é a gente
alinhar a mudança antes de eu editar esse arquivo.

## Situações cobertas (e onde cada uma está no código)

| Situação no app | Regra da política | Função no `engine.ts` |
|---|---|---|
| Desconto em plano mensal | 1 | `avaliarMensalDesconto` |
| Migração/renovação anual | 2 (+ exceção Enterprise) | `avaliarMigracaoAnual` |
| Up-sell | 3.a / 3.b / 3.c | `avaliarUpsell` |
| Down-sell | 4.a–4.d | `avaliarDownsell` |
| Isenção de cobrança | 5.a–5.d | `avaliarIsencao` |

## Interpretações que fiz ao transformar a política em regras (revisar se necessário)

A política original é um texto de negócio, não uma árvore de decisão — em três pontos precisei
traduzir prosa em regra binária. Vale conferir com o time antes de confiar 100% neles:

1. **Margem bruta mínima de 40% (cliente Enterprise, regra 2).** Calculo como:
   `(Receita − 10% de deduções − R$1,00 x atendimentos/mês − R$1.500 de SLA KAM+) / Receita`.
   Está em `avaliarMigracaoAnual`, no bloco `margemInfo`.
2. **Papel do usuário (Sales / AM / KAM).** A política diz que algumas isenções em up-sell
   (regras 3.b e 3.c) são "liberadas para AM/KAM" — adicionei um campo "sua função" no
   formulário de up-sell pra aplicar isso corretamente, incluindo o caso Sales (que a política
   não libera explicitamente, então tratei como "precisa escalar para AM/KAM").
3. **Isenção de excedentes de 1–2 meses (regra 3.c) em contrato anual antigo.** O texto original
   tem uma sobreposição: o item i fala em "até 1-2 meses" como liberado, e o item ii fala em "2
   ou mais meses" como escalonado para Ju/Di. Tratei 1 mês como liberado e 2+ meses como
   escalonamento, priorizando a regra mais específica e mais restritiva na faixa de sobreposição.
4. **Gatilho da exceção Enterprise.** A exceção de margem da regra 2 fala em "Clientes
   Enterprise (3.000+)" — interpretei o gatilho como volume de atendimentos (3.000+/mês, seja
   pela média do cliente ou pelo plano proposto), e não o nome comercial "Enterprise" dos
   planos (que começa em 1,5k). Um cliente indo pro Enterprise 1,5k não dispara a checagem
   de margem.
5. **Desconto e bônus fora da faixa.** A calculadora aceita qualquer percentual/quantidade de
   meses justamente para pegar propostas fora da política (>25% ou >2 meses) e sinalizá-las
   como violação no veredito. Desconto abaixo de 15% gera só um aviso (não fere margem).

## O que a calculadora não faz (por design, hoje)

- Não puxa dados de CRM/sistema — todos os dados do cliente são informados manualmente pelo
  account, como combinado.
- Não sabe automaticamente quem está logado (Sales/AM/KAM/nome) — cada formulário pergunta o
  que precisa saber pra decidir.
- Não envia nada automaticamente pro Slack/e-mail — só monta um resumo pronto pra copiar e
  colar na hora de escalar (botão "Copiar resumo para escalar" no resultado).
