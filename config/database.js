const knex = require('knex');
const knexConfig = require('../knexfile'); // Importa a configuração

// Inicializa o Knex com as configurações de 'development'
const db = knex(knexConfig.development);

module.exports = db;