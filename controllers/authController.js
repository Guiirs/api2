// controllers/authController.js
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

// O módulo continua recebendo a instância 'db' do Knex e a 'secretKey'
module.exports = (db, secretKey) => {
    const controller = {};
    const saltRounds = 10;

    controller.register = async (req, res, next) => {
        const { username, password, email, nome, sobrenome } = req.body;

        try {
            const hashedPassword = await bcrypt.hash(password, saltRounds);
            const newUser = { username, password: hashedPassword, email, nome, sobrenome };

            // ANTES: db.run('INSERT ...', [...], callback)
            // DEPOIS: Knex usa o método .insert() com async/await
            await db('users').insert(newUser);
            
            res.status(201).json({ message: 'Usuário registrado com sucesso!' });
        } catch (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                const uniqueErr = new Error('Usuário ou email já existe.');
                uniqueErr.status = 409;
                return next(uniqueErr);
            }
            return next(err);
        }
    };

    controller.login = async (req, res, next) => {
        const { username, password } = req.body;
        
        try {
            // ANTES: db.get('SELECT ...', [...], callback)
            // DEPOIS: Knex usa .where() para filtrar e .first() para pegar apenas um resultado
            const user = await db('users').where({ username }).first();

            if (!user) {
                return res.status(401).json({ message: 'Credenciais inválidas.' });
            }
            
            const match = await bcrypt.compare(password, user.password);

            if (match) {
                const token = jwt.sign({ id: user.id, username: user.username }, secretKey, { expiresIn: '1h' });
                return res.status(200).json({ message: 'Login bem-sucedido!', token });
            } else {
                return res.status(401).json({ message: 'Credenciais inválidas.' });
            }
        } catch(error) {
            return next(error);
        }
    };

    controller.forgotPassword = async (req, res, next) => {
        const { username } = req.body;

        try {
            const user = await db('users').where({ username }).first();

            if (user) {
                const resetToken = crypto.randomBytes(32).toString('hex');
                const tokenExpiry = Date.now() + 3600000;

                // ANTES: db.run('UPDATE ...', [...], callback)
                // DEPOIS: Knex usa .where() para filtrar e .update() para atualizar
                await db('users').where({ id: user.id }).update({ resetToken, tokenExpiry });
                
                console.log(`[AMBIENTE DE DESENVOLVIMENTO] Token de redefinição para ${username}: ${resetToken}`);
            }
            
            res.status(200).json({ message: 'Se uma conta com este nome de usuário existir, um e-mail de redefinição foi enviado.' });
        } catch (err) {
            return next(err);
        }
    };

    controller.resetPassword = async (req, res, next) => {
        const { token } = req.params;
        const { newPassword } = req.body;

        try {
            const user = await db('users')
                .where({ resetToken: token })
                .andWhere('tokenExpiry', '>', Date.now()) // Knex permite construir queries complexas
                .first();

            if (!user) {
                return res.status(400).json({ message: 'Token de redefinição inválido ou expirado.' });
            }

            const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
            
            await db('users').where({ id: user.id }).update({
                password: hashedPassword,
                resetToken: null,
                tokenExpiry: null
            });

            res.status(200).json({ message: 'Senha redefinida com sucesso!' });
        } catch(error) {
            return next(error);
        }
    };

    return controller;
};