// dentro de data/seeds/01_regioes.js

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  // 1. Deleta TODOS os registros existentes na tabela 'regioes'.
  // Isso garante que, se rodarmos o seed várias vezes, não teremos regiões duplicadas.
  await knex('regioes').del();
  
  // 2. Insere os novos registros de regiões.
  await knex('regioes').insert([
    { nome: 'Caucaia' },
    { nome: 'Fortaleza' },
    { nome: 'Maracanaú' },
    { nome: 'São Gonçalo' },
    { nome: 'Eusébio' },
    { nome: 'Maranguape' }
    // Adicione outras regiões aqui se precisar
  ]);
};