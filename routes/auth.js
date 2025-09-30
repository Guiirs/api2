// routes/auth.js
const express = require('express');
const rateLimit = require('express-rate-limit');
const { registerValidationRules, loginValidationRules, handleValidationErrors } = require('../validators/authValidator');

module.exports = (db, secretKey) => {
    const router = express.Router();
    
    // Injeta as dependências no controller
    const authController = require('../controllers/authController')(db, secretKey);

    // Cria um limitador específico para as rotas sensíveis
    const authLimiter = rateLimit({
        windowMs: 10 * 60 * 1000, // 10 minutos
        max: 5, // Limita cada IP a 5 tentativas a cada 10 minutos
        message: { message: 'Muitas tentativas de autenticação deste IP, por favor, tente novamente após 10 minutos.' }
    });

    // --- Definição das Rotas ---

    // Rota de Registro: com validação
    router.post(
        '/register',
        registerValidationRules(),
        handleValidationErrors,
        authController.register
    );

    // Rota de Login: com rate limit e validação
    router.post(
        '/login',
        authLimiter,
        loginValidationRules(),
        handleValidationErrors,
        authController.login
    );

    // Rota de Esqueci a Senha: protegida por rate limit
    router.post('/forgot-password', authLimiter, authController.forgotPassword);
    
    // Rota de Reset de Senha: protegida por rate limit
    router.post('/reset-password/:token', authLimiter, authController.resetPassword);

    return router;
};