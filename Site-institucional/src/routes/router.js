const express = require("express");
const middlewares = require("../middlewares/auth");

const usuarioRouter = require("./usuarios");
const empresaRouter = require("./empresa");
const servidorRouter = require("./servidor");
const saudeRouter = require("./saude");
const jiraRouter = require("./jira");
const alertasRouter = require("./alertas");
const especificacoesRouter = require("./especificacoes");
const vitoriaRouter = require("./vitoria");

const router = express.Router();

// === Rotas da Aplicação === //
// === Rotas Públicas === //
router.use("/usuarios", usuarioRouter);

// === Rotas Protegidas (têm acesso a req.usuario) === //
router.use("/empresas", middlewares.verificarAutenticacao, empresaRouter);
router.use("/servidores", middlewares.verificarAutenticacao, servidorRouter);
router.use("/saude", middlewares.verificarAutenticacao, saudeRouter);

router.use("/alertas", alertasRouter);
router.use("/especificacoes", middlewares.verificarAutenticacao, especificacoesRouter);
router.use("/relatorios", require("./relatorios"));
router.use("/vitoria", middlewares.verificarAutenticacao, vitoriaRouter);

// Rota para o jira
router.use("/jira", middlewares.verificarAutenticacao, jiraRouter);

module.exports = router;
