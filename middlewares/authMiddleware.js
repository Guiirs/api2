// middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');

// 1. O módulo agora exporta uma função que recebe a chave secreta como dependência.
//    Isso evita que a chave seja escrita diretamente no código.
module.exports = (secretKey) => {
    
    // 2. Retornamos a função de middleware que o Express usará.
    return (req, res, next) => {
        const authHeader = req.headers.authorization;

        // 3. Verificação mais robusta: garante que o cabeçalho existe E está no formato correto.
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Token de autenticação ausente ou mal formatado.' });
        }

        // Extrai o token da string "Bearer <token>"
        const token = authHeader.split(' ')[1];

        try {
            // Usa a 'secretKey' que foi passada como parâmetro para verificar o token.
            const decodedPayload = jwt.verify(token, secretKey);

            // Anexa os dados decodificados do token (ex: id do usuário) ao objeto 'req',
            // para que as próximas rotas e controllers possam usá-lo.
            req.user = decodedPayload;

            // Se o token for válido, passa para a próxima etapa (outro middleware ou a rota final).
            next();
        } catch (err) {
            // Se a verificação falhar (token inválido, expirado, etc.), retorna um erro.
            return res.status(401).json({ message: 'Token inválido ou expirado.' });
        }
    };
};