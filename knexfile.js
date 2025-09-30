// Dentro do novo arquivo na pasta migrations/
// I:\API\knexfile.js

module.exports = {
  development: {
    client: 'sqlite3',
    connection: {
      filename: './db/database/gerenciador_placas.db3' // Salvar o BD na nova pasta 'db'
    },
    useNullAsDefault: true,
    migrations: {
      directory: './db/migrations' // <-- ALTERADO para 'db'
    },
    seeds: {
      directory: './db/seeds' // <-- ALTERADO para 'db'
    }
  },
};

exports.up = function(knex) {
    return knex.schema.createTable('regioes', (table) => {
        table.increments('id').primary();
        table.string('nome').notNullable().unique();
    })
    .then(() => {
        return knex.schema.table('placas', (table) => {
            // Adiciona a nova coluna para a chave estrangeira
            table.integer('regiao_id').unsigned();
            // Cria a referência para a tabela 'regioes'
            table.foreign('regiao_id').references('regioes.id');
            // Remove a coluna antiga que guardava o nome da região
            table.dropColumn('regiao');
        });
    });
};

exports.down = function(knex) {
    return knex.schema.table('placas', (table) => {
        table.dropForeign('regiao_id');
        table.dropColumn('regiao_id');
        table.string('regiao');
    })
    .then(() => {
        return knex.schema.dropTable('regioes');
    });
};