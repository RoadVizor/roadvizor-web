
var alertasModel = require("../models/alertasModel");

function buscarQtdAlertas(req, res) {
    alertasModel.buscarQtdAlertas()
        .then(function (resultado) {
            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}


// Busca todos os alertas para exibir no dashboard
function buscarTodosAlertas(req, res) {
    alertasModel.buscarTodosAlertas()
        .then(function (resultado) {
            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}


module.exports = {
    buscarQtdAlertas,
    buscarTodosAlertas
};
