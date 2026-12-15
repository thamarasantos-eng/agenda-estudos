-- Banco de dados da Agenda de Estudos
-- Rodar no MySQL:  mysql -u root -p < database.sql

CREATE DATABASE IF NOT EXISTS agenda_estudos
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE agenda_estudos;

-- Usuários que fazem login no sistema
CREATE TABLE IF NOT EXISTS usuarios (
  id INT NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  senha VARCHAR(200) NOT NULL,          -- guardada como hash (nunca a senha pura)
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_usuarios_email (email)
) ENGINE=InnoDB;

-- Disciplinas de cada usuário
CREATE TABLE IF NOT EXISTS disciplinas (
  id INT NOT NULL AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  nome VARCHAR(100) NOT NULL,
  professor VARCHAR(100),
  cor VARCHAR(7) DEFAULT '#3b82f6',     -- cor usada na interface (#RRGGBB)
  PRIMARY KEY (id),
  CONSTRAINT fk_disciplinas_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuarios (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Tarefas de estudo (provas, trabalhos, leituras...)
CREATE TABLE IF NOT EXISTS tarefas (
  id INT NOT NULL AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  disciplina_id INT NULL,
  titulo VARCHAR(120) NOT NULL,
  descricao TEXT,
  tipo ENUM('prova','trabalho','leitura','exercicio','outro') NOT NULL DEFAULT 'outro',
  data_entrega DATE NOT NULL,
  concluida TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  CONSTRAINT fk_tarefas_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuarios (id) ON DELETE CASCADE,
  CONSTRAINT fk_tarefas_disciplina FOREIGN KEY (disciplina_id)
    REFERENCES disciplinas (id) ON DELETE SET NULL
) ENGINE=InnoDB;
