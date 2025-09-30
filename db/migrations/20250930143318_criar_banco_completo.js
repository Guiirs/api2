/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  // 1. Cria a tabela 'regioes' primeiro, pois 'placas' depende dela.
  await knex.schema.createTable('regioes', (table) => {
    table.increments('id').primary();
    table.string('nome').notNullable().unique();
  });

  // 2. Cria a tabela 'users'.
  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('username').notNullable().unique();
    table.string('email').notNullable().unique();
    table.string('password').notNullable();
    table.string('nome');
    table.string('sobrenome');
    table.string('avatar_url');
    table.timestamps(true, true);
  });

  // 3. Cria a tabela 'placas' já com a coluna 'regiao_id' e a chave estrangeira.
  await knex.schema.createTable('placas', (table) => {
    table.increments('id').primary();
    table.string('id_placa').notNullable().unique();
    table.string('numero_placa').notNullable().unique();
    table.string('coordenadas').notNullable();
    table.string('nomeDaRua').notNullable();
    table.string('tamanho').notNullable();
    table.string('imagem');
    table.integer('regiao_id').unsigned().references('id').inTable('regioes'); // Chave estrangeira
    table.timestamps(true, true);
  });
};

exports.down = async function(knex) {
  // Para desfazer, a ordem é a inversa da criação.
  await knex.schema.dropTableIfExists('placas');
  await knex.schema.dropTableIfExists('users');
  await knex.schema.dropTableIfExists('regioes');
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  
};
