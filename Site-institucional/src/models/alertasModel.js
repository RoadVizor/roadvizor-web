
var database = require("../database/config");

function buscarQtdAlertas() {
    var instrucaoSql = `
        SELECT
            COUNT(*) AS qtd_alertas,
            SUM(CASE
                WHEN prioridade = 'Crítico' THEN 1
                ELSE 0
            END) AS qtd_criticos,
            SUM(CASE
                WHEN prioridade = 'Alerta' THEN 1
                ELSE 0
            END) AS qtd_atencao
        FROM relatorio_ocorrencia
        WHERE prioridade IN ('Crítico', 'Alerta');
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql)
    .then(function (resultado) {
        resultado[0].qtd_alertas = Number(resultado[0].qtd_alertas);
        resultado[0].qtd_criticos = Number(resultado[0].qtd_criticos);
        resultado[0].qtd_atencao = Number(resultado[0].qtd_atencao);

        return resultado;
    });
}

// Busca todos os alertas que entram na contagem
function buscarTodosAlertas() {
    var instrucaoSql = `
        SELECT
            r.id_relatorio,
            r.servidor_id,
            r.tipo_ocorrencia,
            r.recurso_afetado,
            r.prioridade,
            r.descricao,
            r.status,
            r.data_registro,
            s.apelido AS servidor
        FROM relatorio_ocorrencia r
        LEFT JOIN servidor s
            ON r.servidor_id = s.id_servidor
        WHERE r.prioridade IN ('Crítico', 'Alerta')
        ORDER BY r.data_registro DESC;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);

    return database.executar(instrucaoSql);
}


module.exports = {
    buscarQtdAlertas,
    buscarTodosAlertas
};
