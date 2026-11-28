const express = require("express");
const middlewares = require("../middlewares/auth");

const usuarioRouter = require("./usuarios");
const empresaRouter = require("./empresa");
const servidorRouter = require("./servidor");
var alertasRouter = require("./alertas");



const especificacoesRouter = require("./especificacoes");
const vitoriaRouter = require("./vitoria");

const router = express.Router();

router.use("/usuarios", usuarioRouter);
router.use("/empresas", middlewares.verificarAutenticacao, empresaRouter);
router.use("/servidores", middlewares.verificarAutenticacao, servidorRouter);
router.use("/alertas", alertasRouter);
router.use("/especificacoes", middlewares.verificarAutenticacao, especificacoesRouter);
router.use("/relatorios", require("./relatorios"));
router.use("/vitoria", middlewares.verificarAutenticacao, vitoriaRouter);


module.exports = router;
