-- ============================================================
-- NeuroFlow — Reset Completo do Banco de Dados
-- Execute no SQL Editor do Supabase Dashboard
-- ATENÇÃO: apaga TODOS os dados e recria o schema do zero
-- ============================================================


-- ─────────────────────────────────────────────────────────────
-- 1. Remover usuários de teste do auth (limpa em cascata)
-- ─────────────────────────────────────────────────────────────
DELETE FROM auth.users
WHERE email IN (
  'lucas@neuroflow.app',
  'ana@neuroflow.app',
  'rafael@neuroflow.app'
);


-- ─────────────────────────────────────────────────────────────
-- 2. Remover tabelas na ordem correta (FK inversa)
-- ─────────────────────────────────────────────────────────────
DROP TABLE IF EXISTS public.diario_emocoes    CASCADE;
DROP TABLE IF EXISTS public.plano_terapeutico CASCADE;
DROP TABLE IF EXISTS public.paciente          CASCADE;
DROP TABLE IF EXISTS public.clinico           CASCADE;
DROP TABLE IF EXISTS public.responsavel       CASCADE;
DROP TABLE IF EXISTS public.usuarios          CASCADE;


-- ─────────────────────────────────────────────────────────────
-- 3. Remover tipos customizados
-- ─────────────────────────────────────────────────────────────
DROP TYPE IF EXISTS public.status_usuario CASCADE;
DROP TYPE IF EXISTS public.status_plano   CASCADE;
DROP TYPE IF EXISTS public.tipo_usuario   CASCADE;


-- ─────────────────────────────────────────────────────────────
-- 4. Criar tipos
-- ─────────────────────────────────────────────────────────────
CREATE TYPE public.tipo_usuario AS ENUM ('Paciente', 'Responsavel', 'Clinico');
CREATE TYPE public.status_plano AS ENUM ('Ativo', 'Concluído', 'Suspenso');
CREATE TYPE public.status_usuario AS ENUM ('pendente', 'ativo', 'rejeitado');


-- ─────────────────────────────────────────────────────────────
-- 5. Criar tabelas
-- ─────────────────────────────────────────────────────────────

-- Perfil público vinculado ao auth.users
CREATE TABLE public.usuarios (
  id              UUID          PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome            VARCHAR(100)  NOT NULL,
  email           TEXT          NOT NULL,
  data_nascimento DATE,
  tipo_usuario    public.tipo_usuario   NOT NULL DEFAULT 'Paciente',
  foto_url        TEXT,
  status          public.status_usuario NOT NULL DEFAULT 'pendente',
  created_at      TIMESTAMPTZ   DEFAULT NOW()
);

CREATE TABLE public.responsavel (
  id UUID PRIMARY KEY REFERENCES public.usuarios(id) ON DELETE CASCADE
);

CREATE TABLE public.paciente (
  id             UUID    PRIMARY KEY REFERENCES public.usuarios(id) ON DELETE CASCADE,
  id_responsavel UUID    REFERENCES public.responsavel(id),
  diagnostico    TEXT,
  pontuacao_game INTEGER DEFAULT 0
);

CREATE TABLE public.clinico (
  id                    UUID         PRIMARY KEY REFERENCES public.usuarios(id) ON DELETE CASCADE,
  registro_profissional VARCHAR(50),
  especialidade         VARCHAR(100)
);

CREATE TABLE public.diario_emocoes (
  id            BIGSERIAL    PRIMARY KEY,
  id_paciente   UUID         NOT NULL REFERENCES public.paciente(id) ON DELETE CASCADE,
  data_registro TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  sentimento    VARCHAR(50),
  descricao     TEXT
);

CREATE TABLE public.plano_terapeutico (
  id          BIGSERIAL PRIMARY KEY,
  id_clinico  UUID NOT NULL REFERENCES public.clinico(id),
  id_paciente UUID NOT NULL REFERENCES public.paciente(id),
  objetivos   TEXT,
  data_inicio DATE,
  status      public.status_plano
);


-- ─────────────────────────────────────────────────────────────
-- 6. Row Level Security
-- ─────────────────────────────────────────────────────────────

ALTER TABLE public.usuarios          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.responsavel       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paciente          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinico           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diario_emocoes    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plano_terapeutico ENABLE ROW LEVEL SECURITY;

-- usuarios: cada usuário lê e edita o próprio perfil
CREATE POLICY "usuarios_select_own"
  ON public.usuarios FOR SELECT
  USING (auth.uid() = id);

-- usuarios: qualquer autenticado pode ver perfis de clínicos (listagem de profissionais)
CREATE POLICY "usuarios_select_clinicos"
  ON public.usuarios FOR SELECT
  TO authenticated
  USING (tipo_usuario = 'Clinico');

CREATE POLICY "usuarios_insert_own"
  ON public.usuarios FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "usuarios_update_own"
  ON public.usuarios FOR UPDATE
  USING (auth.uid() = id);

-- responsavel
CREATE POLICY "responsavel_all_own"
  ON public.responsavel FOR ALL
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- paciente: próprio, seu responsável, ou clínico com plano vinculado
CREATE POLICY "paciente_select"
  ON public.paciente FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id
    OR auth.uid() = id_responsavel
    OR auth.uid() IN (
      SELECT id_clinico FROM public.plano_terapeutico WHERE id_paciente = paciente.id
    )
  );

CREATE POLICY "paciente_insert_own"
  ON public.paciente FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "paciente_update_own"
  ON public.paciente FOR UPDATE
  USING (auth.uid() = id);

-- clinico: qualquer autenticado lista; somente o próprio edita
CREATE POLICY "clinico_select_all"
  ON public.clinico FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "clinico_insert_own"
  ON public.clinico FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "clinico_update_own"
  ON public.clinico FOR UPDATE
  USING (auth.uid() = id);

-- diario_emocoes: paciente ou clínico vinculado via plano
CREATE POLICY "diario_access"
  ON public.diario_emocoes FOR ALL
  USING (
    auth.uid() = id_paciente
    OR auth.uid() IN (
      SELECT id_clinico FROM public.plano_terapeutico WHERE id_paciente = diario_emocoes.id_paciente
    )
  );

-- plano_terapeutico: paciente ou clínico envolvido
CREATE POLICY "plano_select"
  ON public.plano_terapeutico FOR SELECT
  TO authenticated
  USING (auth.uid() = id_paciente OR auth.uid() = id_clinico);

CREATE POLICY "plano_clinico_insert"
  ON public.plano_terapeutico FOR INSERT
  WITH CHECK (auth.uid() = id_clinico);

CREATE POLICY "plano_clinico_update"
  ON public.plano_terapeutico FOR UPDATE
  USING (auth.uid() = id_clinico);


-- ─────────────────────────────────────────────────────────────
-- 7. Seed: 3 usuários de teste
--    lucas@neuroflow.app  → Paciente     (senha: Senha@123)
--    ana@neuroflow.app    → Responsável  (senha: Senha@123)
--    rafael@neuroflow.app → Clínico      (senha: Senha@123)
-- ─────────────────────────────────────────────────────────────

INSERT INTO auth.users (
  instance_id, id, aud, role,
  email, encrypted_password,
  email_confirmed_at, last_sign_in_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES
  (
    '00000000-0000-0000-0000-000000000000',
    'aaaaaaaa-0000-0000-0000-000000000001',
    'authenticated', 'authenticated',
    'lucas@neuroflow.app',
    crypt('Senha@123', gen_salt('bf')),
    NOW(), NOW(),
    '{"provider":"email","providers":["email"]}', '{}',
    NOW(), NOW(), '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'aaaaaaaa-0000-0000-0000-000000000002',
    'authenticated', 'authenticated',
    'ana@neuroflow.app',
    crypt('Senha@123', gen_salt('bf')),
    NOW(), NOW(),
    '{"provider":"email","providers":["email"]}', '{}',
    NOW(), NOW(), '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'aaaaaaaa-0000-0000-0000-000000000003',
    'authenticated', 'authenticated',
    'rafael@neuroflow.app',
    crypt('Senha@123', gen_salt('bf')),
    NOW(), NOW(),
    '{"provider":"email","providers":["email"]}', '{}',
    NOW(), NOW(), '', '', '', ''
  );

INSERT INTO auth.identities (
  id, user_id, provider_id, identity_data, provider,
  last_sign_in_at, created_at, updated_at
) VALUES
  (
    'aaaaaaaa-0000-0000-0000-000000000001',
    'aaaaaaaa-0000-0000-0000-000000000001',
    'lucas@neuroflow.app',
    '{"sub":"aaaaaaaa-0000-0000-0000-000000000001","email":"lucas@neuroflow.app"}',
    'email', NOW(), NOW(), NOW()
  ),
  (
    'aaaaaaaa-0000-0000-0000-000000000002',
    'aaaaaaaa-0000-0000-0000-000000000002',
    'ana@neuroflow.app',
    '{"sub":"aaaaaaaa-0000-0000-0000-000000000002","email":"ana@neuroflow.app"}',
    'email', NOW(), NOW(), NOW()
  ),
  (
    'aaaaaaaa-0000-0000-0000-000000000003',
    'aaaaaaaa-0000-0000-0000-000000000003',
    'rafael@neuroflow.app',
    '{"sub":"aaaaaaaa-0000-0000-0000-000000000003","email":"rafael@neuroflow.app"}',
    'email', NOW(), NOW(), NOW()
  );

INSERT INTO public.usuarios (id, nome, email, data_nascimento, tipo_usuario, foto_url, status) VALUES
  (
    'aaaaaaaa-0000-0000-0000-000000000001',
    'Lucas Mendes',
    'lucas@neuroflow.app',
    '2005-03-12',
    'Paciente',
    'https://i.pravatar.cc/150?img=12',
    'ativo'
  ),
  (
    'aaaaaaaa-0000-0000-0000-000000000002',
    'Ana Souza',
    'ana@neuroflow.app',
    '1982-07-24',
    'Responsavel',
    'https://i.pravatar.cc/150?img=47',
    'ativo'
  ),
  (
    'aaaaaaaa-0000-0000-0000-000000000003',
    'Dr. Rafael Costa',
    'rafael@neuroflow.app',
    '1978-11-05',
    'Clinico',
    'https://i.pravatar.cc/150?img=68',
    'ativo'
  );

INSERT INTO public.responsavel (id) VALUES
  ('aaaaaaaa-0000-0000-0000-000000000002');

INSERT INTO public.paciente (id, id_responsavel, diagnostico, pontuacao_game) VALUES
  (
    'aaaaaaaa-0000-0000-0000-000000000001',
    'aaaaaaaa-0000-0000-0000-000000000002',
    'TDAH Combinado',
    340
  );

INSERT INTO public.clinico (id, registro_profissional, especialidade) VALUES
  (
    'aaaaaaaa-0000-0000-0000-000000000003',
    'CRM-SP 183452',
    'Neuropsicologia'
  );

INSERT INTO public.plano_terapeutico (id_clinico, id_paciente, objetivos, data_inicio, status) VALUES
  (
    'aaaaaaaa-0000-0000-0000-000000000003',
    'aaaaaaaa-0000-0000-0000-000000000001',
    'Melhorar foco e concentração, reduzir impulsividade e desenvolver rotina estruturada com auxílio de ferramentas digitais.',
    '2026-01-15',
    'Ativo'
  );

INSERT INTO public.diario_emocoes (id_paciente, sentimento, descricao, data_registro) VALUES
  (
    'aaaaaaaa-0000-0000-0000-000000000001',
    'Bem',
    'Consegui me concentrar por 45 minutos seguidos hoje. Me senti muito orgulhoso!',
    NOW() - INTERVAL '1 day'
  ),
  (
    'aaaaaaaa-0000-0000-0000-000000000001',
    'Cansado',
    'Tive muita lição de casa e me senti sobrecarregado à noite.',
    NOW() - INTERVAL '3 days'
  ),
  (
    'aaaaaaaa-0000-0000-0000-000000000001',
    'Melhorando',
    'Usei o temporizador da sessão e consegui terminar todas as tarefas.',
    NOW() - INTERVAL '5 days'
  );
