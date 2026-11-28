
// Inicializando o mapa em São Paulo
var mapa = L.map('mapa').setView([-23.5505, -46.6333], 11);

// Adicionando o mapa do OpenStreetMap
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(mapa);

// Calcula a distância entre dois pontos geográficos
function calcularDistancia(lat1, lon1, lat2, lon2) {
    var raioTerra = 6371;

    var diferencaLatitude = (lat2 - lat1) * Math.PI / 180;
    var diferencaLongitude = (lon2 - lon1) * Math.PI / 180;

    var a = Math.sin(diferencaLatitude / 2) * Math.sin(diferencaLatitude / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(diferencaLongitude / 2) * Math.sin(diferencaLongitude / 2);

    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return raioTerra * c;
}

// Busca o servidor mais próximo da localização do técnico
function buscarServidorMaisProximo(servidores) {
    navigator.geolocation.getCurrentPosition(
        function (posicao) {
            var latitudeTecnico = posicao.coords.latitude;
            var longitudeTecnico = posicao.coords.longitude;

            window.latitudeTecnico = latitudeTecnico;
            window.longitudeTecnico = longitudeTecnico;

            if (typeof buscarClima === "function") {
                buscarClima();
            }

            var menorDistancia = Infinity;
            var servidorProximo = null;

            servidores.forEach(function (servidor) {
                var latitudeServidor = Number(servidor.latitude);
                var longitudeServidor = Number(servidor.longitude);

                if (!Number.isFinite(latitudeServidor) || !Number.isFinite(longitudeServidor)) {
                    return;
                }

                var distancia = calcularDistancia(
                    latitudeTecnico,
                    longitudeTecnico,
                    latitudeServidor,
                    longitudeServidor
                );

                if (distancia < menorDistancia) {
                    menorDistancia = distancia;
                    servidorProximo = servidor;
                }
            });

            if (servidorProximo != null) {
                console.log("Dados do servidor mais próximo:", servidorProximo);

                document.getElementById("proximoNome").textContent =
                    servidorProximo.apelido;

                document.getElementById("proximoLocal").textContent =
                    servidorProximo.numero + " - " +
                    servidorProximo.bairro + ", " +
                    servidorProximo.localidade + " - " +
                    servidorProximo.uf;

                document.getElementById("proximoMac").textContent =
                    servidorProximo.endereco_mac;

                document.getElementById("proximoDistancia").textContent =
                    menorDistancia.toFixed(2) + " km";

                // Buscando os alertas do servidor mais próximo
                var alertasProximo = window.alertasMapa.filter(function (alerta) {
                    return Number(alerta.servidor_id) === Number(servidorProximo.id_servidor);
                });

                var problema = "Nenhum problema identificado";

                var alertaCritico = alertasProximo.find(function (alerta) {
                    return alerta.prioridade == "Crítico";
                });

                var alertaAtencao = alertasProximo.find(function (alerta) {
                    return alerta.prioridade == "Alerta";
                });

                if (alertaCritico != null) {
                    problema = "Crítico: " + alertaCritico.tipo_ocorrencia;
                } else if (alertaAtencao != null) {
                    problema = "Atenção: " + alertaAtencao.tipo_ocorrencia;
                }

                document.getElementById("proximoProblema").textContent = problema;
            }
        },
        function (erro) {
            console.error("Não foi possível acessar a localização do técnico:", erro);
        }
    );
}

// Buscando os alertas
function buscarAlertasMapa() {
    return fetch("/api/alertas/buscarTodosAlertas", {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include"
    })
        .then(function (resposta) {
            if (!resposta.ok) {
                throw new Error("Erro ao buscar alertas do mapa");
            }

            return resposta.json();
        })
        .then(function (dados) {
            console.log("Alertas recebidos para o mapa:", dados);
            return dados;
        });
}

// Buscando os servidores no backend
function buscarServidores() {
    fetch("/api/servidor/mapa", {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include"
    })
        .then(function (resposta) {
            if (!resposta.ok) {
                throw new Error("Erro ao buscar servidores");
            }

            return resposta.json();
        })
        .then(function (dados) {
            console.log("Servidores recebidos:", dados);

            var servidores = dados.result;
            buscarServidorMaisProximo(servidores);

            servidores.forEach(function (servidor) {
                var latitude = Number(servidor.latitude);
                var longitude = Number(servidor.longitude);

                // Verificando se as coordenadas são válidas
                if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
                    return;
                }

                // Buscando os alertas relacionados a este servidor
                var alertasServidor = window.alertasMapa.filter(function (alerta) {
                    return Number(alerta.servidor_id) === Number(servidor.id_servidor);
                });

                // Definindo a situação do servidor
                var situacao = "Normal";

                if (alertasServidor.some(function (alerta) {
                    return alerta.prioridade == "Crítico";
                })) {
                    situacao = "Crítico";
                } else if (alertasServidor.some(function (alerta) {
                    return alerta.prioridade == "Alerta";
                })) {
                    situacao = "Atenção";
                }

                // Criando marcador no mapa
                var marcador = L.marker([latitude, longitude]).addTo(mapa);

                // Informações exibidas ao passar o mouse
                marcador.bindTooltip(servidor.logradouro);

                // Informações exibidas ao clicar no marcador
                marcador.bindPopup(`
                    <div style="min-width: 180px;">
                        <h3 style="font-weight: bold; font-size: 15px; margin-bottom: 8px;">
                            ${servidor.apelido}
                        </h3>

                        <p><b>Modelo:</b> ${servidor.modelo}</p>
                        <p><b>Endereço:</b> ${servidor.logradouro}, ${servidor.numero}</p>
                        <p><b>Bairro:</b> ${servidor.bairro}</p>
                        <p><b>Cidade:</b> ${servidor.localidade}/${servidor.uf}</p>
                        <p><b>KM:</b> ${servidor.km}</p>
                        <p><b>Sentido:</b> ${servidor.sentido}</p>
                        <p><b>MAC:</b> ${servidor.endereco_mac}</p>

                        <p style="margin-top: 10px;">
                            <b>Situação:</b>
                            <span style="
                                font-weight: bold;
                                color: ${situacao == "Crítico" ? "#ef4444" : situacao == "Atenção" ? "#d97706" : "#16a34a"};
                            ">
                                ${situacao}
                            </span>
                        </p>
                    </div>
                `);
            });
        })
        .catch(function (erro) {
            console.error("Erro ao carregar servidores:", erro);
        });
}

// Buscando os alertas antes de carregar os servidores
buscarAlertasMapa()
    .then(function (alertas) {
        window.alertasMapa = alertas;
        buscarServidores();
    })
    .catch(function (erro) {
        console.error("Erro ao buscar alertas para o mapa:", erro);
        window.alertasMapa = [];
        buscarServidores();
    });
