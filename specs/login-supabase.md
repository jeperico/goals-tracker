# Login, dados na nuvem (Supabase) e deploy (Vercel)

Status: em andamento

## Problema
Os dados do planejamento vivem só no navegador: trocar de aparelho, limpar o navegador ou usar o celular e o computador ao mesmo tempo perde ou separa o ano. O app também não está publicado em lugar nenhum.

## Objetivo
Publicar o app na Vercel com login por e-mail e senha e os dados de cada pessoa salvos no Supabase, isolados por usuário no banco (RLS), sem segredo nenhum no navegador.

## Escopo
- Projeto Supabase `goals-tracker` (sa-east-1, já criado) com uma tabela por usuário protegida por RLS.
- Login por e-mail e senha, com cadastro aberto (criar conta) e "esqueci minha senha". Sem SMTP próprio: confirmação de e-mail desligada.
- Rota protegida: sem sessão, tudo em `/onboarding/*` leva a `/entrar`.
- Dados: o Supabase é a fonte. Salvamento automático com indicador "salvando / salvo / erro".
- Migração: no primeiro login, se a conta está vazia e o navegador tem dados, eles sobem para a conta.
- Conflito entre aparelhos: se a cópia na nuvem mudou desde a última leitura, o app não sobrescreve; avisa e oferece recarregar.
- Sair (logout) e e-mail da conta visíveis no cabeçalho.
- Cabeçalhos de segurança no Next.
- Deploy na Vercel ligado ao GitHub (cada push na `main` publica), com as variáveis de ambiente.
- Revisão de segurança com os advisors do Supabase e testes das políticas.

## Fora de escopo
- Login social (Google etc.), código/link mágico por e-mail e SMTP próprio.
- Confirmação de e-mail no cadastro (exige SMTP; volta quando houver).
- Modo offline com fila de sincronização.
- Compartilhar o plano com outra pessoa.
- Domínio próprio (fica no `*.vercel.app` por enquanto).
- Excluir conta pela interface (dá para fazer no painel do Supabase).

## Comportamento

### Entrar (`/entrar`) e criar conta (`/criar-conta`)
- `/entrar`: marca, título "Entre para planejar o seu ano", e-mail, senha (com mostrar/ocultar) e "Entrar". Links para "Criar conta" e "Esqueci minha senha".
- `/criar-conta`: e-mail, senha e confirmação. Senha com no mínimo 8 caracteres, com letras e números (validado no cliente e configurado igual no Supabase). Ao criar, já entra no app (sem confirmação de e-mail).
- Erros com texto claro: e-mail ou senha incorretos (sem dizer qual dos dois), e-mail já cadastrado, senha fraca, muitas tentativas ("tente de novo em alguns minutos").
- Logado e entrando em `/entrar` ou `/criar-conta`: vai direto para o app.

### Esqueci minha senha
- `/esqueci-senha`: pede o e-mail e mostra sempre a mesma mensagem ("Se houver uma conta com esse e-mail, enviamos um link"), para não revelar quais e-mails existem.
- O link do e-mail passa por `/auth/confirm` e leva a `/nova-senha`, onde se define a senha nova.
- Limite conhecido sem SMTP próprio: o e-mail padrão do Supabase só chega a membros da sua equipe (você). Para outras pessoas, a recuperação só funciona quando houver SMTP.

### Sessão
- `proxy.ts` renova os cookies de sessão do Supabase a cada requisição e redireciona para `/entrar?next=<rota>` quem não tem sessão em `/onboarding/*`.
- Depois do login, volta para `next` (só caminhos internos, para evitar redirecionamento aberto).
- Cabeçalho: e-mail da conta e "Sair".

### Dados
- Ao abrir: mostra o esqueleto até ler a linha do usuário no Supabase.
- Conta vazia + dados no navegador: sobe os dados do navegador (migração), guarda uma cópia local de segurança e avisa "Trouxemos o que estava neste navegador para a sua conta".
- Conta vazia sem dados locais: começa do zero.
- Cada alteração salva com atraso curto (~600ms, agrupando digitação). Indicador discreto no rodapé: "Salvando…", "Salvo", "Não foi possível salvar. Tentar de novo".
- Conflito (outra aba/aparelho salvou antes): não sobrescreve. Mostra "Seu plano mudou em outro aparelho" com "Carregar a versão mais recente".
- Exportar/importar JSON continua; importar grava na nuvem.

## Dados (Supabase)

```sql
create table public.plans (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 262144),
  schema_version smallint not null check (schema_version between 1 and 100),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
```

- RLS ligado. Políticas para `authenticated` apenas, sempre `(select auth.uid()) = user_id`: select, insert, update. Sem política de delete (a exclusão vem em cascata ao apagar o usuário).
- `anon` sem nenhum privilégio na tabela; `authenticated` só select/insert/update.
- Trigger define `updated_at = now()` no servidor (o cliente não escolhe o carimbo).
- Validação completa do conteúdo continua no cliente (zod); o banco garante dono, formato objeto e tamanho máximo.

## Critérios de aceite
- [x] Sem sessão, abrir `/onboarding/fogao` leva a `/entrar?next=/onboarding/fogao`; depois do login, volta para o Fogão.
- [ ] Criar conta com e-mail novo e senha válida: entra direto no app. Senha com menos de 8 caracteres ou sem número: erro claro, nada é criado.
- [x] Entrar com senha errada: "E-mail ou senha incorretos", sem dizer qual dos dois.
- [ ] "Esqueci minha senha" mostra a mesma mensagem para e-mail cadastrado e não cadastrado; o link recebido (no seu e-mail) leva a `/nova-senha` e a senha nova funciona.
- [ ] `next` externo (ex.: `//evil.com`) é ignorado e leva a `/`.
- [x] Usuário A não lê nem altera a linha do usuário B (testado no banco com dois JWTs diferentes).
- [x] Requisição anônima à tabela retorna vazio/erro de permissão.
- [ ] Primeiro login com dados no navegador: os dados aparecem na conta e numa segunda máquina/aba anônima.
- [ ] Alterar algo mostra "Salvando…" e depois "Salvo"; recarregar a página mantém a alteração.
- [ ] Duas abas: salvar na aba 1 e depois alterar na aba 2 mostra o aviso de conflito, sem sobrescrever.
- [ ] "Sair" encerra a sessão e leva a `/entrar`.
- [x] Advisors de segurança do Supabase sem alertas para o schema `public`.
- [x] Deploy na Vercel funcionando no `*.vercel.app` com login de ponta a ponta.
- [x] `npm run lint` e `npm run build` passam.

## Decisões técnicas
- `@supabase/ssr` + `@supabase/supabase-js`. Chave publicável (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) e URL no ambiente; nenhuma chave secreta no app.
- `proxy.ts` (antigo middleware no Next 16) só para sessão e redirecionamento; as páginas continuam estáticas e o estado continua no cliente.
- `OnboardingRepository` vira assíncrono; nova implementação `supabaseRepository`; o localStorage passa a ser só origem da migração e cópia de segurança.
- Conflito por `updated_at`: o update só aplica se `updated_at` for igual ao último lido.
- Rota `/auth/confirm` (Route Handler) troca o `code` do link de recuperação pela sessão e leva a `/nova-senha`.
- Cabeçalhos: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restritiva.

## Configuração que só você pode fazer (painel do Supabase)
Não há ferramenta para mexer nessas opções daqui; eu passo os valores exatos:
1. **Auth → URL Configuration:** Site URL = URL da Vercel; Redirect URLs = Vercel + `http://localhost:3000`.
2. **Auth → Sign In / Providers → Email:** desligar "Confirm email" (sem SMTP, a confirmação não chega a quem não é da equipe).
3. **Auth → Sign In / Providers → Email → senha:** tamanho mínimo 8 e exigir letras e números.
4. **Recomendado com cadastro aberto:** CAPTCHA (Cloudflare Turnstile) no Auth, contra criação de contas por robôs. Se ligar, o app precisa do widget (fica como tarefa extra).

## Tarefas
- [x] 1. Migration: tabela, RLS, políticas, privilégios, trigger; advisors.
- [x] 2. Clientes Supabase (browser e servidor), `proxy.ts`, `/auth/confirm`, variáveis de ambiente.
- [x] 3. Telas `/entrar`, `/criar-conta`, `/esqueci-senha`, `/nova-senha`; logout e e-mail no cabeçalho.
- [x] 4. Repositório assíncrono no Supabase, store com salvamento agrupado, indicador e conflito.
- [x] 5. Migração do localStorage no primeiro login; importar JSON grava na nuvem.
- [x] 6. Cabeçalhos de segurança; testes de RLS com dois usuários.
- [x] 7. Projeto na Vercel ligado ao GitHub, variáveis, deploy e teste de ponta a ponta.

## Perguntas abertas
- Sem confirmação de e-mail, alguém pode criar conta com um e-mail que não é dele. Os dados continuam isolados por conta, então o risco é só de "ocupar" um e-mail; aceitável até haver SMTP?
