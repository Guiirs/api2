// controllers/regiaoController.js
module.exports = (db) => {
    const controller = {};

    controller.getAllRegioes = async (req, res, next) => {
        try {
            const regioes = await db('regioes').select('*').orderBy('nome', 'asc');
            res.status(200).json(regioes);
        } catch (err) {
            next(err);
        }
    };

    return controller;
};