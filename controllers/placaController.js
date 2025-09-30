// controllers/placaController.js

// Importa o gerador de UUID e o validador de resultados
const { v4: uuidv4 } = require('uuid');
const { validationResult } = require('express-validator');

module.exports = (db) => {
    const controller = {};

    // Busca todas as placas com JOIN para incluir o nome da região
    controller.getAllPlacas = async (req, res, next) => {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const { regiao_id } = req.query; // Filtra por ID da região
        const sortBy = req.query.sortBy || 'id';
        const order = req.query.order || 'desc';

        const allowedSortBy = ['id', 'numero_placa', 'nomeDaRua', 'regiao'];
        const sortColumn = allowedSortBy.includes(sortBy) ? (sortBy === 'regiao' ? 'regioes.nome' : `placas.${sortBy}`) : 'placas.id';
        const sortOrder = (order.toLowerCase() === 'asc') ? 'asc' : 'desc';
        
        const offset = (page - 1) * limit;

        try {
            let query = db('placas')
                .join('regioes', 'placas.regiao_id', 'regioes.id')
                .select(
                    'placas.id', 'placas.id_placa', 'placas.numero_placa', 'placas.coordenadas',
                    'placas.nomeDaRua', 'placas.tamanho', 'placas.imagem', 'regioes.nome as regiao'
                );

            let countQuery = db('placas').count('id as total');

            if (regiao_id && regiao_id !== 'todas') {
                query.where('placas.regiao_id', regiao_id);
                countQuery.where({ regiao_id });
            }

            const countResult = await countQuery.first();
            const totalItems = parseInt(countResult.total, 10);
            
            const placas = await query
                .orderBy(sortColumn, sortOrder)
                .limit(limit)
                .offset(offset);

            const totalPages = Math.ceil(totalItems / limit);

            res.status(200).json({
                data: placas,
                pagination: { totalItems, totalPages, currentPage: page, itemsPerPage: limit }
            });
        } catch (err) {
            next(err);
        }
    };

    // Busca uma placa específica com JOIN
    controller.getPlacaById = async (req, res, next) => {
        const { id } = req.params;
        try {
            const placa = await db('placas')
                .join('regioes', 'placas.regiao_id', 'regioes.id')
                .select('placas.*', 'regioes.nome as regiao')
                .where('placas.id', id)
                .first();

            if (!placa) {
                const error = new Error('Placa não encontrada.');
                error.status = 404;
                return next(error);
            }
            res.status(200).json(placa);
        } catch (err) {
            next(err);
        }
    };

    // Cria uma placa usando UUID e recebendo regiao_id
    controller.createPlaca = async (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        
        const { numero_placa, coordenadas, nomeDaRua, tamanho, imagem, regiao_id } = req.body;
        
        try {
            const placaExistente = await db('placas').where({ numero_placa }).first();
            if (placaExistente) {
                return res.status(409).json({ message: 'Já existe uma placa cadastrada com este número.' });
            }

            const newIdPlaca = uuidv4();

            const novaPlaca = { 
                id_placa: newIdPlaca,
                numero_placa, coordenadas, nomeDaRua, 
                tamanho, imagem: imagem || null, regiao_id 
            };

            const [insertedId] = await db('placas').insert(novaPlaca);
            
            const placaCriada = await db('placas').where({ id: insertedId }).first();
            res.status(201).json(placaCriada);
        } catch (err) {
            next(err);
        }
    };

    // Atualiza uma placa
    controller.updatePlaca = async (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { id } = req.params;
        const placaAtualizada = req.body;
        
        try {
            const count = await db('placas').where({ id }).update(placaAtualizada);

            if (count === 0) {
                const error = new Error('Placa não encontrada para atualização.');
                error.status = 404;
                return next(error);
            }

            const placaRetorno = await db('placas')
                .join('regioes', 'placas.regiao_id', 'regioes.id')
                .select('placas.*', 'regioes.nome as regiao')
                .where('placas.id', id).first();
                
            res.status(200).json(placaRetorno);
        } catch (err) {
            next(err);
        }
    };

    // Deleta uma placa
    controller.deletePlaca = async (req, res, next) => {
        const { id } = req.params;
        try {
            const count = await db('placas').where({ id }).del();

            if (count === 0) {
                const error = new Error('Placa não encontrada para exclusão.');
                error.status = 404;
                return next(error);
            }
            res.status(204).send();
        } catch (err) {
            next(err);
        }
    };

    return controller;
};