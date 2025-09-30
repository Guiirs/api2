// controllers/userController.js
const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const saltRounds = 10;

module.exports = (db) => {
    const controller = {};

    controller.getUserProfile = async (req, res, next) => {
        const userId = req.user.id;
        
        try {
            const user = await db('users')
                .where({ id: userId })
                .select('id', 'username', 'email', 'nome', 'sobrenome', 'avatar_url')
                .first();

            if (!user) {
                const error = new Error('Usuário não encontrado.');
                error.status = 404;
                return next(error);
            }
            res.status(200).json(user);
        } catch (err) {
            next(err);
        }
    };

    controller.updateUserProfile = async (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const userId = req.user.id;
        const { username, email, nome, sobrenome, password, avatar_url } = req.body;

        const updateData = {};
        if (username) updateData.username = username;
        if (email) updateData.email = email;
        if (nome || nome === '') updateData.nome = nome;
        if (sobrenome || sobrenome === '') updateData.sobrenome = sobrenome;
        if (avatar_url || avatar_url === '') updateData.avatar_url = avatar_url;

        try {
            if (password) {
                updateData.password = await bcrypt.hash(password, saltRounds);
            }

            const updatedUserArray = await db('users')
                .where({ id: userId })
                .update(updateData)
                .returning(['id', 'username', 'email', 'nome', 'sobrenome', 'avatar_url']);

            if (!updatedUserArray || updatedUserArray.length === 0) {
                const error = new Error('Usuário não encontrado para atualização.');
                error.status = 404;
                return next(error);
            }
            
            res.status(200).json({ 
                message: 'Dados do usuário atualizados com sucesso.',
                user: updatedUserArray[0]
            });
        } catch (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                const error = new Error('Nome de usuário ou email já está em uso.');
                error.status = 409;
                return next(error);
            }
            next(err);
        }
    };

    return controller;
};