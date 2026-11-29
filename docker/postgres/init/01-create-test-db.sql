-- Se ejecuta solo la primera vez que se crea el volumen de Postgres.
-- Base separada para los tests de la API (se limpia en cada test).
CREATE DATABASE fitplan_test;
