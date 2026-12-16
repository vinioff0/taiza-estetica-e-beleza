# Taiza Estética & Beleza — site + agendamento + painel

React + Vite + Tailwind CSS 4 + Framer Motion. Mobile-first.

## Páginas

| Endereço | Para quem | O que é |
|---|---|---|
| `/` | Clientes | Site institucional (serviços, preços, avaliações, contato) |
| `/agendar/` | Clientes | Agendamento em 5 etapas, em tela própria. Aceita `?servico=mao,pe&data=2026-12-18&hora=600` |
| `/painel/` | **Só a Taiza** | Agenda do dia/semana, pedidos para confirmar, bloqueios (folgas), resumo do mês, novo agendamento manual |

## Rodar

```bash
npm install
npm run dev      # http://localhost:4600  (painel em /painel/)
npm run build    # gera dist/ com as 3 páginas, pronta para hospedar
```

## Modo demonstração (agora)

- Tudo fica salvo **no navegador** (localStorage). Um agendamento feito em `/agendar/` aparece em `/painel/`
  **no mesmo navegador** — ótimo para apresentar, mas não sincroniza entre aparelhos.
- O painel cria clientes de **exemplo** para a agenda parecer real. Dá para apagar ou recriar pelo aviso no topo do painel.
- O login do painel é de demonstração (botão "Entrar na demonstração"; credenciais em `src/lib/auth.js`).
  **Não é segurança real** — antes de usar com clientes, ligue o Supabase.

## Ligar de verdade (Supabase)

Passo a passo completo, com SQL das tabelas, regras de acesso (RLS) e o código do adaptador, em
`src/lib/supabaseAdapter.js`. Depois disso: login real da Taiza, pedidos chegando de qualquer celular
e atualização em tempo real no painel.

## Onde mexer

| O quê | Arquivo |
|---|---|
| Serviços, preços, "Mais pedidos", duração (só para calcular horários) | `src/data/services.js` |
| Horário de funcionamento, regras da agenda, mensagens de WhatsApp | `src/lib/agenda.js` |
| Links (WhatsApp, Instagram, Google, Mary Kay, mapa) e fotos | `src/lib/site.js` |
| Logo | componente `Logo` em `src/components/ui.jsx` (salve em `public/logo.svg`) |
| Foto da Taiza | `src/components/Sobre.jsx` (salve em `public/taiza.jpg`) |
| Fotos reais (originais) | coloque em `fotos-originais/` |
| SEO / Open Graph / schema | `index.html`, `agendar/index.html` |
