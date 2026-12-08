-- Roda só na criação do volume do banco. A extensão sustenta a restrição de exclusão
-- de reservas (ADR 0003); a migração da tarefa 2.3 repete o comando com IF NOT EXISTS.
CREATE EXTENSION IF NOT EXISTS btree_gist;
