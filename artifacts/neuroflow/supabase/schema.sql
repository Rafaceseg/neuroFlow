-- NeuroFlow — Schema do Banco de Dados
-- Use reset.sql para apagar tudo e recriar do zero.
-- Este arquivo cria apenas o schema (sem dados de seed).

-- ─────────────────────────────────────────────────────────────
-- Tipos
-- ─────────────────────────────────────────────────────────────
CREATE TYPE public.tipo_usuario   AS ENUM ('Paciente', 'Responsavel', 'Clinico');
CREATE TYPE public.status_plano   AS ENUM ('Ativo', 'Concluído', 'Suspenso');
CREATE TYPE public.status_usuario AS ENUM ('pendente', 'ativo', 'rejeitado');

-- ─────────────────────────────────────────────────────────────
-- Tabelas
-- ─────────────────────────────────────────────────────────────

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
-- Row Level Security
-- ─────────────────────────────────────────────────────────────

ALTER TABLE public.usuarios          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.responsavel       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paciente          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinico           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diario_emocoes    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plano_terapeutico ENABLE ROW LEVEL SECURITY;

-- usuarios: próprio usuário lê e edita seu perfil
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
