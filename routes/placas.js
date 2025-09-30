const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

// O módulo exporta uma função que recebe a instância 'db' do banco de dados
module.exports = (db) => {
    
    // 1. O controller é inicializado PRIMEIRO, passando a instância 'db' para ele.
    const placaController = require('../controllers/placaController')(db);

    // 2. AGORA, as definições das rotas são criadas, usando o controller que já existe.

    // Rota para buscar todas as placas (ex: GET /placas?page=1&limit=10)
    router.get('/', placaController.getAllPlacas);

    // Rota para buscar uma placa específica pelo ID (ex: GET /placas/5)
    router.get('/:id', placaController.getPlacaById);

    // Rota para criar uma nova placa (ex: POST /placas)
    router.post(
        '/',
        [ // Regras de validação para os dados enviados no corpo da requisição
            body('numero_placa').notEmpty().withMessage('O número da placa é obrigatório.'),
            body('coordenadas').notEmpty().withMessage('As coordenadas são obrigatórias.'),
            body('nomeDaRua').notEmpty().withMessage('O nome da rua é obrigatório.'),
            body('tamanho').notEmpty().withMessage('O tamanho é obrigatório.'),
            body('regiao_id').isInt({ gt: 0 }).withMessage('A região é obrigatória.')
        ],
        placaController.createPlaca
    );

    // Rota para atualizar uma placa existente (ex: PUT /placas/5)
    router.put('/:id', placaController.updatePlaca);

    // Rota para deletar uma placa (ex: DELETE /placas/5)
    router.delete('/:id', placaController.deletePlaca);

    // 3. A função retorna o router já completamente configurado.
    return router;
};