const ambiente_processo = process.env.AMBIENTE_PROCESSO || "desenvolvimento";
const caminho_env = ambiente_processo === "producao" ? ".env" : ".env.dev";

require("dotenv").config({ path: caminho_env });

const express = require("express");
const cors = require("cors");
const path = require("path");
const cookieParser = require("cookie-parser");

const PORTA_APP = process.env.APP_PORT;
const HOST_APP = process.env.APP_HOST;

const app = express();
const router = require("./src/routes/router");
const indexRouter = require("./src/routes/index");
const servidorRouter = require("./src/routes/servidor");
const equipe = require("./src/routes/equipe")
const flowpredictRouter = require("./src/routes/flowpredict");
const iaRouter = require("./src/routes/ia");
const logRouter = require("./src/routes/log");



app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(cors());
app.use(cookieParser());

app.use(express.static(path.join(__dirname, "public")));

app.use("/equipe", equipe);

app.use(
    '/libs/chart.js',
    express.static('node_modules/chart.js/dist')
);

app.use("/", indexRouter);
app.use("/api", router);
app.use("/api/servidor", servidorRouter);
app.use("/api/flowpredict", flowpredictRouter);
app.use("/api/ia", iaRouter);
app.use("/api/log", logRouter);


app.listen(PORTA_APP, function () {
  console.log(
    `Servidor Rodando em: http://${HOST_APP}:${PORTA_APP} | ambiente: ${ambiente_processo}`,
  );
});
