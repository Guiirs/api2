// routes/regiaoRoutes.js
const express = require('express');
const router = express.Router();

module.exports = (db) => {
    const regiaoController = require('../controllers/regiaoControlle')(db);
    router.get('/', regiaoController.getAllRegioes);
    return router;
};