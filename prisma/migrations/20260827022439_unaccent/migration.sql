-- Búsqueda insensible a acentos.
--
-- `terminos()` en src/lib/agente/conocimiento.ts normaliza la consulta del
-- cliente quitando acentos; sin esta extensión el LIKE compara "camison"
-- contra "Camisón" y nunca encuentra nada. En español eso deja al agente sin
-- catálogo delante de casi cualquier pregunta escrita sin tildes.
--
-- Requiere permiso para crear extensiones. En un Postgres gestionado que no lo
-- permita, hay que habilitarla desde su consola antes de desplegar.
CREATE EXTENSION IF NOT EXISTS unaccent;
