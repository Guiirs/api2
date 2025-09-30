// routes/user.js
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

module.exports = (db, secretKey) => {
    const userController = require('../controllers/userController')(db);
    const authenticateToken = require('../middlewares/authMiddleware')(secretKey);

    router.get(
        '/me',
        authenticateToken, 
        userController.getUserProfile
    );

    router.put(
        '/me',
        authenticateToken,
        [ 
            body('email').optional().isEmail().withMessage('O e-mail fornecido não é válido.'),
            body('username').optional().isLength({ min: 3 }).withMessage('O nome de usuário precisa ter no mínimo 3 caracteres.'),
            body('password').optional().isLength({ min: 6 }).withMessage('A nova senha precisa ter no mínimo 6 caracteres.')
        ],
        userController.updateUserProfile
    );

    return router;
};