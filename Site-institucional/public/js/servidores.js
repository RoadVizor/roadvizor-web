function getToken() {
  return sessionStorage.getItem("TOKEN") || localStorage.getItem("TOKEN");
}

let idEmEdicao = null;
let listaServidoresCache = [];

function setTexto(id, valor) {
  const el = document.getElementById(id);
  if (el) el.textContent = valor;
}

function obterCamposFormulario() {
  return {
    modelo: document.getElementById("ipt-modelo"),
    apelido: document.getElementById("ipt-apelido"),
    endereco: document.getElementById("ipt-endereco"),
  };
}

function limparEstadoValidacao() {
  const campos = obterCamposFormulario();
  Object.values(campos).forEach((campo) => {
    if (!campo) return;
    campo.dataset.hasErrors = "";
    const msg = document.getElementById(`${campo.id}-auth-message`);
    if (msg) {
      msg.textContent = "";
      msg.classList.add("hidden");
      msg.classList.remove("flex");
    }
  });
  checkFormFields(document.getElementById("cadastro-servidor"));
}

function mostrarModalServidor() {
  const modal = document.getElementById("modal-servidor");
  if (!modal) return;
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  const primeiroCampo = document.getElementById("ipt-modelo");
  if (primeiroCampo) setTimeout(() => primeiroCampo.focus(), 0);
}

function fecharModalServidor() {
  const modal = document.getElementById("modal-servidor");
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  cancelarEdicao();
}

function configurarModalServidor() {
  const modal = document.getElementById("modal-servidor");
  if (!modal) return;

  modal.addEventListener("click", (event) => {
    if (event.target === modal) fecharModalServidor();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      fecharModalServidor();
    }
  });
}

async function cadastrar(event) {
  event.preventDefault();

  const modelo = String(document.getElementById("ipt-modelo")?.value || "").trim();
  const apelido = String(document.getElementById("ipt-apelido")?.value || "").trim();
  const endereco_mac = String(document.getElementById("ipt-endereco")?.value || "").trim();

  const url = idEmEdicao
    ? `http://localhost:3333/api/servidor/${idEmEdicao}`
    : "http://localhost:3333/api/servidor/cadastrar";
  const method = idEmEdicao ? "PUT" : "POST";

  try {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${getToken()}`
      },
      body: JSON.stringify({
        endereco_id: 1,
        endereco_mac,
        apelido,
        modelo
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `Erro na requisição (${response.status})`);
    }

    toast({
      title: "Sucesso!",
      message: idEmEdicao ? "Servidor atualizado com sucesso." : "Servidor cadastrado com sucesso.",
      variant: "success"
    });

    fecharModalServidor();
    await listarServidores();

  } catch (error) {
    console.error("Erro:", error);
    toast({
      title: idEmEdicao ? "Falha ao Editar" : "Falha no Cadastro",
      message: error.message || "Ocorreu um erro.",
      variant: "destructive"
    });
  }
}

// === LISTAR SERVIDORES (GET) === //
async function listarServidores() {
  try {
    const response = await fetch("http://localhost:3333/api/servidor/", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${getToken()}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Erro ao buscar servidores.");
    }

    listaServidoresCache = Array.isArray(data.result) ? data.result : [];
    atualizarEstatisticas(listaServidoresCache);
    aplicarBuscaServidores();
  } catch (error) {
    console.error("Erro ao listar servidores:", error);
    toast({
      title: "Erro",
      message: error.message || "Não foi possível carregar os servidores.",
      variant: "destructive"
    });
  }
}

function atualizarEstatisticas(servidores) {
  const total = servidores.length;
  const filtrados = obterServidoresFiltrados().length;
  const busca = String(document.getElementById("busca-servidor")?.value || "").trim();

  setTexto("stat-total-servidores", String(total));
  setTexto("stat-exibidos-servidores", String(busca ? filtrados : total));
  setTexto(
    "contador-servidores",
    `${total} ${total === 1 ? "servidor cadastrado" : "servidores cadastrados"}`
  );
}

function obterServidoresFiltrados() {
  const busca = String(document.getElementById("busca-servidor")?.value || "").toLowerCase().trim();
  if (!busca) return [...listaServidoresCache];

  return listaServidoresCache.filter((servidor) => {
    const apelido = String(servidor.apelido || "").toLowerCase();
    const modelo = String(servidor.modelo || "").toLowerCase();
    const mac = String(servidor.endereco_mac || "").toLowerCase();
    return apelido.includes(busca) || modelo.includes(busca) || mac.includes(busca);
  });
}

function aplicarBuscaServidores() {
  const filtrados = obterServidoresFiltrados();
  renderizarServidores(filtrados);
  atualizarEstatisticas(listaServidoresCache);
}

function limparFiltrosServidores() {
  const busca = document.getElementById("busca-servidor");
  if (busca) busca.value = "";
  aplicarBuscaServidores();
}

function criarCelulaTexto(texto, classeExtra = "") {
  const td = document.createElement("td");
  td.className = `px-5 py-4 ${classeExtra}`.trim();
  td.textContent = texto;
  return td;
}

function criarBadgeMac(mac) {
  const td = document.createElement("td");
  td.className = "px-5 py-4";

  const badge = document.createElement("span");
  badge.className = "srv-mac-badge";

  const icone = document.createElement("i");
  icone.className = "ph ph-desktop-tower text-sm";
  icone.setAttribute("aria-hidden", "true");

  const texto = document.createElement("span");
  texto.textContent = mac || "—";

  badge.append(icone, texto);
  td.appendChild(badge);
  return td;
}

function criarBotaoAcao({ classe, titulo, icone, onClick }) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `srv-action-btn ${classe}`;
  btn.title = titulo;
  btn.setAttribute("aria-label", titulo);
  btn.addEventListener("click", onClick);

  const i = document.createElement("i");
  i.className = `${icone} text-lg`;
  i.setAttribute("aria-hidden", "true");
  btn.appendChild(i);
  return btn;
}

// === RENDERIZAR TABELA === //
function renderizarServidores(servidores) {
  const corpo = document.getElementById("lista-servidores");
  if (!corpo) return;

  corpo.innerHTML = "";

  if (!servidores || servidores.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.className = "px-5 py-8 text-center text-muted";
    const buscaAtiva = String(document.getElementById("busca-servidor")?.value || "").trim();
    td.textContent = buscaAtiva
      ? "Nenhum servidor encontrado para a busca."
      : "Nenhum servidor cadastrado.";
    tr.appendChild(td);
    corpo.appendChild(tr);
    return;
  }

  servidores.forEach((servidor) => {
    const tr = document.createElement("tr");
    tr.dataset.id = servidor.id_servidor;

    const tdApelido = document.createElement("td");
    tdApelido.className = "px-5 py-4";
    const nome = document.createElement("strong");
    nome.className = "block font-bold text-foreground";
    nome.textContent = servidor.apelido || "—";
    tdApelido.appendChild(nome);

    const tdModelo = criarCelulaTexto(servidor.modelo || "—", "text-muted font-mono text-sm");
    const tdMac = criarBadgeMac(servidor.endereco_mac);

    const tdAcoes = document.createElement("td");
    tdAcoes.className = "px-5 py-4";
    const acoes = document.createElement("div");
    acoes.className = "flex items-center gap-2";
    acoes.append(
      criarBotaoAcao({
        classe: "edit",
        titulo: "Editar servidor",
        icone: "ph ph-pencil-simple",
        onClick: () => iniciarEdicao(servidor),
      }),
      criarBotaoAcao({
        classe: "delete",
        titulo: "Excluir servidor",
        icone: "ph ph-trash",
        onClick: () => excluirServidor(servidor.id_servidor),
      })
    );
    tdAcoes.appendChild(acoes);

    tr.append(tdApelido, tdModelo, tdMac, tdAcoes);
    corpo.appendChild(tr);
  });
}

// === EDITAR === //
function iniciarEdicao(servidor) {
  idEmEdicao = servidor.id_servidor;

  const { modelo, apelido, endereco } = obterCamposFormulario();
  if (modelo) modelo.value = servidor.modelo || "";
  if (apelido) apelido.value = servidor.apelido || "";
  if (endereco) endereco.value = servidor.endereco_mac || "";

  setTexto("modal-servidor-titulo", "Editar servidor");
  setTexto("modal-servidor-descricao", "Atualize as informações do servidor selecionado.");

  const submitBtn = document.getElementById("register-submit");
  if (submitBtn) {
    const span = submitBtn.querySelector("span");
    if (span) span.textContent = "Salvar Alterações";
  }

  limparEstadoValidacao();
  // Revalida com valores preenchidos
  if (typeof validateModel === "function" && modelo) validateModel(modelo);
  if (typeof validateNickname === "function" && apelido) validateNickname(apelido);
  if (typeof validateAdress === "function" && endereco) validateAdress(endereco);
  checkFormFields(document.getElementById("cadastro-servidor"));

  mostrarModalServidor();
}

function cancelarEdicao() {
  idEmEdicao = null;

  const form = document.getElementById("cadastro-servidor");
  if (form) form.reset();

  setTexto("modal-servidor-titulo", "Adicionar servidor");
  setTexto("modal-servidor-descricao", "Preencha os dados para cadastrar um novo servidor.");

  const submitBtn = document.getElementById("register-submit");
  if (submitBtn) {
    const span = submitBtn.querySelector("span");
    if (span) span.textContent = "Cadastrar Servidor";
  }

  limparEstadoValidacao();
}

function abrirModalServidor() {
  cancelarEdicao();
  mostrarModalServidor();
}

// === EXCLUIR === //
async function excluirServidor(id) {
  const confirmar = confirm("Tem certeza que deseja excluir este servidor?");
  if (!confirmar) return;

  try {
    const response = await fetch(`http://localhost:3333/api/servidor/${id}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${getToken()}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Erro ao excluir servidor.");
    }

    toast({
      title: "Sucesso!",
      message: "Servidor removido com sucesso.",
      variant: "success"
    });

    await listarServidores();
  } catch (error) {
    console.error("Erro ao excluir:", error);
    toast({
      title: "Falha ao Excluir",
      message: error.message || "Erro ao conectar com o servidor.",
      variant: "destructive"
    });
  }
}

async function sair() {
  try {
    const response = await fetch("/api/usuarios/sair", {
      method: "POST",
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(response.message);
    }

    storage.clear();
    toast({
      title: data.message,
      variant: "warn",
    });

    // redireciona usuário após 1s
    new Promise((resolve) => {
      setTimeout(() => {
        window.location.href = "../login.html";
        resolve();
      }, 1000);
    });
  } catch (error) {
    toast({
      title: "Erro ao Sair",
      message: error,
      variant: "destructive",
    });
  }
}

function checkFormFields(form) {
  const submitBtn = document.getElementById("register-submit");
  const fields = form ? form.querySelectorAll(".field-input") : [];
  const hasErrors = Array.from(fields).some(
    (field) => field.dataset.hasErrors !== "false"
  );

  if (!submitBtn) return;
  submitBtn.disabled = hasErrors;
  if (hasErrors) {
    submitBtn.classList.remove("bg-accent");
    submitBtn.classList.add("bg-disabled");
  } else {
    submitBtn.classList.remove("bg-disabled");
    submitBtn.classList.add("bg-accent");
  }
}

window.abrirModalServidor = abrirModalServidor;
window.fecharModalServidor = fecharModalServidor;
window.aplicarBuscaServidores = aplicarBuscaServidores;
window.limparFiltrosServidores = limparFiltrosServidores;
window.checkFormFields = checkFormFields;

document.addEventListener("DOMContentLoaded", () => {
  configurarModalServidor();
  listarServidores();
});
