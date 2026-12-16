/**
 * Adaptador Supabase (ainda NÃO está em uso — o site roda em modo demonstração com localStorage).
 *
 * Passo a passo para ligar:
 * 1. npm i @supabase/supabase-js
 * 2. Crie o arquivo .env com:
 *      VITE_SUPABASE_URL=https://xxxx.supabase.co
 *      VITE_SUPABASE_ANON_KEY=...
 * 3. No Supabase: Authentication > Users > crie o usuário da Taiza (e-mail + senha).
 * 4. No SQL Editor:
 *
 *    create table agendamentos (
 *      id uuid primary key default gen_random_uuid(),
 *      created_at timestamptz default now(),
 *      updated_at timestamptz,
 *      date date not null,            -- dia do atendimento
 *      start int not null,            -- minutos desde 0h (ex.: 870 = 14:30)
 *      duration int not null,         -- minutos
 *      services text[] not null,      -- ids dos serviços (src/data/services.js)
 *      total_min int not null,
 *      total_max int not null,
 *      name text not null,
 *      whatsapp text not null default '',
 *      status text not null default 'pendente'
 *        check (status in ('pendente','confirmado','concluido','cancelado')),
 *      origin text not null default 'site'
 *    );
 *    create table bloqueios (
 *      id uuid primary key default gen_random_uuid(),
 *      date date not null,
 *      all_day boolean not null default false,
 *      start int, "end" int,
 *      reason text
 *    );
 *    alter table agendamentos enable row level security;
 *    alter table bloqueios enable row level security;
 *
 *    -- visitante do site: só pode CRIAR pedido pendente
 *    create policy "cliente cria pedido" on agendamentos for insert to anon
 *      with check (status = 'pendente' and origin = 'site');
 *    -- a Taiza (usuária logada): lê e altera tudo
 *    create policy "taiza gerencia" on agendamentos for all to authenticated using (true) with check (true);
 *    create policy "taiza gerencia bloqueios" on bloqueios for all to authenticated using (true) with check (true);
 *
 *    -- horários ocupados SEM dados pessoais, para o site montar a agenda
 *    create view horarios_ocupados as
 *      select date, start, duration from agendamentos where status <> 'cancelado'
 *      union all
 *      select date, coalesce(start, 540), coalesce("end", 1080) - coalesce(start, 540) from bloqueios;
 *    grant select on horarios_ocupados to anon;
 *    grant select on bloqueios to anon;  -- (só datas e horários; não há dado de cliente)
 *
 * 5. Troque `agendaStore` por `supabaseStore` em src/lib/agenda.js e o login de
 *    src/lib/auth.js por supabase.auth.signInWithPassword / signOut / getSession.
 *    Com isso o painel passa a ver, em tempo real, os pedidos feitos de qualquer celular.
 */

// import { createClient } from "@supabase/supabase-js";
//
// export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
//
// const toAppt = (r) => ({ id: r.id, date: r.date, start: r.start, duration: r.duration, services: r.services,
//   totalMin: r.total_min, totalMax: r.total_max, name: r.name, whatsapp: r.whatsapp, status: r.status,
//   origin: r.origin, createdAt: r.created_at });
// const toBlock = (r) => ({ id: r.id, date: r.date, allDay: r.all_day, start: r.start, end: r.end, reason: r.reason });
//
// export const supabaseStore = {
//   // No site (visitante) a lista vem da view sem dados pessoais; no painel, da tabela completa.
//   async listAppointments({ from, to } = {}) {
//     const { data: { session } } = await supabase.auth.getSession();
//     let q = session ? supabase.from("agendamentos").select("*") : supabase.from("horarios_ocupados").select("*");
//     if (from) q = q.gte("date", from);
//     if (to) q = q.lte("date", to);
//     const { data, error } = await q.order("date").order("start");
//     if (error) throw error;
//     return session ? data.map(toAppt) : data.map((r) => ({ ...r, status: "confirmado", services: [] }));
//   },
//   async createAppointment(a) {
//     const { error } = await supabase.from("agendamentos").insert({ date: a.date, start: a.start, duration: a.duration,
//       services: a.services, total_min: a.totalMin, total_max: a.totalMax, name: a.name, whatsapp: a.whatsapp,
//       status: a.status ?? "pendente", origin: a.origin ?? "site" });
//     if (error) throw error;
//     return { ...a, status: a.status ?? "pendente" };
//   },
//   async updateAppointment(id, patch) {
//     const { error } = await supabase.from("agendamentos").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id);
//     if (error) throw error;
//   },
//   async listBlocks({ from } = {}) {
//     let q = supabase.from("bloqueios").select("*");
//     if (from) q = q.gte("date", from);
//     const { data, error } = await q.order("date");
//     if (error) throw error;
//     return data.map(toBlock);
//   },
//   async createBlock(b) {
//     const { error } = await supabase.from("bloqueios").insert({ date: b.date, all_day: b.allDay, start: b.start, end: b.end, reason: b.reason });
//     if (error) throw error;
//   },
//   async deleteBlock(id) {
//     const { error } = await supabase.from("bloqueios").delete().eq("id", id);
//     if (error) throw error;
//   },
//   async clearDemo() {},
//   async resetDemo() {},
//   subscribe(cb) {
//     const ch = supabase.channel("agenda")
//       .on("postgres_changes", { event: "*", schema: "public", table: "agendamentos" }, cb)
//       .on("postgres_changes", { event: "*", schema: "public", table: "bloqueios" }, cb)
//       .subscribe();
//     return () => supabase.removeChannel(ch);
//   },
// };
