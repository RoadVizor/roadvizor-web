function buscarQtdAlertas() {

    fetch("/api/alertas/buscarQtdAlertas", {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include"
    })
        .then(function (resposta) {
            if (!resposta.ok) {
                throw new Error("Erro ao buscar quantidade de alertas");
            }

            return resposta.json();
        })
        .then(function (dados) {

            console.log("Quantidade de alertas recebida:", dados);

            var alertas = dados[0];

            document.getElementById("qtdAlertas").textContent = alertas.qtd_alertas;
            document.getElementById("qtdCriticos").textContent = alertas.qtd_criticos;
            document.getElementById("qtdAtencao").textContent = alertas.qtd_atencao;

        })
        .catch(function (erro) {
            console.error("Erro ao carregar alertas:", erro);
        });
}


function buscarTodosAlertas() {

    fetch("/api/alertas/buscarTodosAlertas", {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include"
    })
        .then(function (resposta) {
            if (!resposta.ok) {
                throw new Error("Erro ao buscar todos os alertas");
            }

            return resposta.json();
        })
        .then(function (dados) {

            console.log("Todos os alertas recebidos:", dados);

            var lista = document.getElementById("listaAlertas");

            lista.innerHTML = "";

            if (dados.length == 0) {
                lista.textContent = "Nenhum alerta encontrado.";
            }

            dados.forEach(function (alerta) {

                var item = document.createElement("div");

                item.className = "bg-slate-800 p-3 rounded-lg border border-slate-700";

                item.innerHTML = `
                    <div class="flex justify-between items-center mb-2">
                        <span class="font-semibold text-white">
                            ${alerta.tipo_ocorrencia}
                        </span>

                        <span class="text-sm text-red-400">
                            ${alerta.prioridade}
                        </span>
                    </div>

                    <p class="text-sm text-slate-300">
                        Servidor: ${alerta.servidor || "Não informado"}
                    </p>

                    <p class="text-sm text-slate-300">
                        Recurso: ${alerta.recurso_afetado}
                    </p>

                    <p class="text-sm text-slate-400 mt-1">
                        ${alerta.descricao || ""}
                    </p>
                `;

                lista.appendChild(item);

            });

        })
        .catch(function (erro) {
            console.error("Erro ao carregar lista de alertas:", erro);
        });
}



function buscarClima() {

    if (window.latitudeTecnico == null || window.longitudeTecnico == null) {
        console.log("Aguardando localização do técnico para buscar o clima.");
        return;
    }

    fetch("https://wttr.in/" +
        window.latitudeTecnico + "," +
        window.longitudeTecnico + "?format=j1")

        .then(function (resposta) {
            if (!resposta.ok) {
                throw new Error("Erro ao buscar informações do clima");
            }

            return resposta.json();
        })
        .then(function (dados) {

            console.log("Clima recebido:", dados);

            var clima = dados.current_condition[0];

            
            var temperatura = clima.temp_C;
            var sensacaoTermica = clima.FeelsLikeC;
            var descricao = clima.weatherDesc[0].value;

            if (descricao == "Moderate or heavy rain shower") {
                descricao = "Chuva moderada ou forte";
            } else if (descricao == "Partly cloudy") {
                descricao = "Parcialmente nublado";
            } else if (descricao == "Sunny") {
                descricao = "Ensolarado";
            } else if (descricao == "Clear") {
                descricao = "Céu limpo";
            } else if (descricao == "Cloudy") {
                descricao = "Nublado";
            } else if (descricao == "Overcast") {
                descricao = "Encoberto";
            } else if (descricao == "Light rain shower") {
                descricao = "Chuva fraca";
            } else if (descricao == "Light rain") {
                descricao = "Chuva leve";
            }

            document.getElementById("climaTemp").textContent =
                temperatura + "°C";

            document.getElementById("climaSensacao").textContent =
                "Sensação térmica: " + sensacaoTermica + "°C";

            document.getElementById("climaTipo").textContent =
                descricao;

        })
        .catch(function (erro) {
            console.error("Erro ao carregar clima:", erro);
        });
}

buscarQtdAlertas();
buscarTodosAlertas();

