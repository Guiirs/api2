// server.js

// 1. Carrega as variáveis de ambiente do arquivo .env
require('dotenv').config();

// 2. Importa todas as dependências no topo do arquivo
const express = require('express');
const path = require('path');
const fs = require('fs');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// 3. Importa a instância do Knex.
const db = require('./config/database');
console.log('✅ Instância do Knex carregada e pronta para uso.');

// 4. Carrega os módulos de rotas e middlewares
const authMiddleware = require('./middlewares/authMiddleware')(process.env.JWT_SECRET);
const errorHandler = require('./middlewares/errorHandler');
const authRoutes = require('./routes/auth')(db, process.env.JWT_SECRET);
const placasRoutes = require('./routes/placas')(db);
// NOVO: Registra o endpoint da API para regiões (protegido por token)
const regiaoRoutes = require('./routes/regiaoRoutes')(db);


// --- CORREÇÃO AQUI ---
// Agora passamos 'db' e a 'secretKey' para as rotas de usuário
const userRoutes = require('./routes/user')(db, process.env.JWT_SECRET);


// --- Início da Configuração do Servidor ---

const app = express();
const PORT = process.env.PORT || 3000;

// --- A. Middlewares de segurança ---
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "img-src": ["'self'", "*", "data:"],
      },
    },
  })
);
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Muitas requisições enviadas deste IP, por favor, tente novamente após 15 minutos.' }
});
app.use(apiLimiter);

// B. Middleware de parsing
app.use(express.json());

// C. Configuração das Rotas da API
app.use('/auth', authRoutes);
app.use('/placas', authMiddleware, placasRoutes);
app.use('/user', userRoutes); // O authMiddleware já está dentro do userRoutes, então não precisa aqui
app.use('/regioes', authMiddleware, regiaoRoutes);
// D. Middleware para servir arquivos estáticos do front-end
const publicPath = path.resolve(__dirname, 'public');
app.use(express.static(publicPath));
console.log(`✅ Servindo arquivos estáticos da pasta: ${publicPath}`);

// E. Rota de fallback para a SPA
app.use((req, res) => {
    const indexPath = path.join(publicPath, 'index.html');
    if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
    } else {
        res.status(404).send('Arquivo index.html não encontrado.');
    }
});

// F. Middleware de tratamento de erros (SEMPRE POR ÚLTIMO)
app.use(errorHandler);

// G. Inicia o servidor
app.listen(PORT, (err) => {
    if (err) {
        console.error('❌ Erro ao iniciar o servidor:', err);
    } else {
        console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    }
});