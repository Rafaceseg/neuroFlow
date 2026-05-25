-- NeuroFlow — Dados de Teste
-- Execute APÓS o schema.sql (ou use reset.sql que faz os dois juntos)
--
-- Usuários criados:
--   lucas@neuroflow.app   → Paciente     (senha: Senha@123)
--   ana@neuroflow.app     → Responsável  (senha: Senha@123)
--   rafael@neuroflow.app  → Clínico      (senha: Senha@123)

-- ─────────────────────────────────────────────────────────────
-- 1. auth.users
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

-- ─────────────────────────────────────────────────────────────
-- 2. auth.identities
-- ─────────────────────────────────────────────────────────────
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

-- ─────────────────────────────────────────────────────────────
-- 3. public.usuarios
-- ─────────────────────────────────────────────────────────────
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

-- ─────────────────────────────────────────────────────────────
-- 4. Perfis específicos por tipo
-- ─────────────────────────────────────────────────────────────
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

-- ─────────────────────────────────────────────────────────────
-- 5. Plano terapêutico
-- ─────────────────────────────────────────────────────────────
INSERT INTO public.plano_terapeutico (id_clinico, id_paciente, objetivos, data_inicio, status) VALUES
  (
    'aaaaaaaa-0000-0000-0000-000000000003',
    'aaaaaaaa-0000-0000-0000-000000000001',
    'Melhorar foco e concentração, reduzir impulsividade e desenvolver rotina estruturada com auxílio de ferramentas digitais.',
    '2026-01-15',
    'Ativo'
  );

-- ─────────────────────────────────────────────────────────────
-- 6. Diário de emoções de exemplo
-- ─────────────────────────────────────────────────────────────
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
