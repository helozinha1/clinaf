-- ============================================================
-- ClinAF — Schema SQL
-- Execute no SQL Editor do Supabase
-- ============================================================

-- Habilitar extensão UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- FUNÇÃO AUXILIAR: atualizar updated_at automaticamente
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 1. TABELA: pacientes_perfil
-- ============================================================
CREATE TABLE IF NOT EXISTS pacientes_perfil (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                     UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nome                        TEXT,
  cpf                         TEXT UNIQUE,
  data_nascimento             DATE,
  telefone                    TEXT,
  email                       TEXT,
  cep                         TEXT,
  logradouro                  TEXT,
  numero                      TEXT,
  complemento                 TEXT,
  bairro                      TEXT,
  cidade                      TEXT,
  estado                      CHAR(2),
  numero_sus                  TEXT,
  tipo_sanguineo              TEXT,
  contato_emergencia_nome     TEXT,
  contato_emergencia_telefone TEXT,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE pacientes_perfil ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own perfil"
  ON pacientes_perfil
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_pacientes_perfil_user_id ON pacientes_perfil(user_id);

CREATE TRIGGER trg_pacientes_perfil_updated_at
  BEFORE UPDATE ON pacientes_perfil
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 2. TABELA: medicamentos
-- ============================================================
CREATE TABLE IF NOT EXISTS medicamentos (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nome            TEXT NOT NULL,
  dosagem         TEXT,
  unidade         TEXT DEFAULT 'comprimido',
  estoque_atual   INTEGER DEFAULT 0,
  estoque_minimo  INTEGER DEFAULT 5,
  horarios        TEXT[],
  instrucoes      TEXT,
  ativo           BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE medicamentos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own medicamentos"
  ON medicamentos
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_medicamentos_user_id ON medicamentos(user_id);
CREATE INDEX IF NOT EXISTS idx_medicamentos_ativo ON medicamentos(user_id, ativo);

CREATE TRIGGER trg_medicamentos_updated_at
  BEFORE UPDATE ON medicamentos
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 3. TABELA: doses_registro
-- ============================================================
CREATE TABLE IF NOT EXISTS doses_registro (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  medicamento_id    UUID NOT NULL REFERENCES medicamentos(id) ON DELETE CASCADE,
  user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  data_hora_tomada  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  confirmado        BOOLEAN DEFAULT TRUE
);

ALTER TABLE doses_registro ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own doses"
  ON doses_registro
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_doses_registro_user_id ON doses_registro(user_id);
CREATE INDEX IF NOT EXISTS idx_doses_registro_medicamento_id ON doses_registro(medicamento_id);
CREATE INDEX IF NOT EXISTS idx_doses_registro_data ON doses_registro(user_id, data_hora_tomada);

-- ============================================================
-- 4. TABELA: documentos
-- ============================================================
CREATE TABLE IF NOT EXISTS documentos (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo           TEXT DEFAULT 'outro' CHECK (tipo IN ('receita', 'exame', 'vacina', 'outro')),
  titulo         TEXT NOT NULL,
  descricao      TEXT,
  medico         TEXT,
  data_emissao   DATE,
  data_validade  DATE,
  arquivo_url    TEXT,
  arquivo_nome   TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE documentos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own documentos"
  ON documentos
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_documentos_user_id ON documentos(user_id);
CREATE INDEX IF NOT EXISTS idx_documentos_tipo ON documentos(user_id, tipo);

-- ============================================================
-- 5. TABELA: consultas
-- ============================================================
CREATE TABLE IF NOT EXISTS consultas (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  especialidade    TEXT NOT NULL,
  medico           TEXT,
  clinica          TEXT,
  endereco_clinica TEXT,
  data_hora        TIMESTAMPTZ NOT NULL,
  status           TEXT DEFAULT 'agendada' CHECK (status IN ('agendada', 'realizada', 'cancelada')),
  observacoes      TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE consultas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own consultas"
  ON consultas
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_consultas_user_id ON consultas(user_id);
CREATE INDEX IF NOT EXISTS idx_consultas_status ON consultas(user_id, status);
CREATE INDEX IF NOT EXISTS idx_consultas_data_hora ON consultas(user_id, data_hora);

CREATE TRIGGER trg_consultas_updated_at
  BEFORE UPDATE ON consultas
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 6. TABELA: alergias
-- ============================================================
CREATE TABLE IF NOT EXISTS alergias (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nome        TEXT NOT NULL,
  severidade  TEXT DEFAULT 'moderada' CHECK (severidade IN ('leve', 'moderada', 'grave')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE alergias ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own alergias"
  ON alergias
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_alergias_user_id ON alergias(user_id);

-- ============================================================
-- 7. TABELA: doencas_cronicas
-- ============================================================
CREATE TABLE IF NOT EXISTS doencas_cronicas (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nome           TEXT NOT NULL,
  cid            TEXT,
  em_tratamento  BOOLEAN DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE doencas_cronicas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own doencas"
  ON doencas_cronicas
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_doencas_cronicas_user_id ON doencas_cronicas(user_id);

-- ============================================================
-- STORAGE: bucket para documentos
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('documentos', 'documentos', false)
ON CONFLICT (id) DO NOTHING;

-- Policy: usuário autenticado pode fazer upload na sua pasta
CREATE POLICY "Authenticated users upload own documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'documentos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Policy: usuário autenticado pode ler seus próprios arquivos
CREATE POLICY "Authenticated users read own documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'documentos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Policy: usuário autenticado pode deletar seus próprios arquivos
CREATE POLICY "Authenticated users delete own documents"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'documentos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
