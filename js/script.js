const formCliente = document.getElementById("form-cliente");
const alertaFormulario = document.getElementById("alerta-formulario");

const campoNome = document.getElementById("nome");
const campoEmail = document.getElementById("email");
const campoTelefone = document.getElementById("telefone");
const campoCep = document.getElementById("cep");
const btnBuscarCep = document.getElementById("btn-buscar-cep");
const spinnerCep = document.getElementById("spinner-cep");
const textoBtnCep = document.getElementById("texto-btn-cep");
const statusCep = document.getElementById("status-cep");

const campoLogradouro = document.getElementById("logradouro");
const campoNumero = document.getElementById("numero");
const campoComplemento = document.getElementById("complemento");
const campoBairro = document.getElementById("bairro");
const campoCidade = document.getElementById("cidade");
const campoUf = document.getElementById("uf");

const erroNome = document.getElementById("erro-nome");
const erroEmail = document.getElementById("erro-email");
const erroCep = document.getElementById("erro-cep");
const erroLogradouro = document.getElementById("erro-logradouro");
const erroNumero = document.getElementById("erro-numero");
const erroCidade = document.getElementById("erro-cidade");
const erroUf = document.getElementById("erro-uf");

const btnLimpar = document.getElementById("btn-limpar");
const contadorClientes = document.getElementById("contador-clientes");
const estadoVazio = document.getElementById("estado-vazio");
const containerTabela = document.getElementById("container-tabela");
const listaClientes = document.getElementById("lista-clientes");

const clientes = [];
let proximoId = 1;
let enderecoValido = false;
let cepConsultado = "";
let buscandoCep = false;

function limparDigitos(valor) {
  return valor.replace(/\D/g, "");
}

function formatarCep(valor) {
  const digitos = limparDigitos(valor).slice(0, 8);
  if (digitos.length > 5) {
    return digitos.slice(0, 5) + "-" + digitos.slice(5);
  }
  return digitos;
}

function formatarTelefone(valor) {
  const digitos = limparDigitos(valor).slice(0, 11);
  if (digitos.length <= 2) {
    return digitos;
  }
  if (digitos.length <= 6) {
    return "(" + digitos.slice(0, 2) + ") " + digitos.slice(2);
  }
  if (digitos.length <= 10) {
    return "(" + digitos.slice(0, 2) + ") " + digitos.slice(2, 6) + "-" + digitos.slice(6);
  }
  return "(" + digitos.slice(0, 2) + ") " + digitos.slice(2, 7) + "-" + digitos.slice(7);
}

function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function exibirErroCampo(campo, elementoErro, mensagem) {
  campo.classList.add("is-invalid");
  if (elementoErro) {
    elementoErro.textContent = mensagem;
  }
}

function limparErroCampo(campo, elementoErro) {
  campo.classList.remove("is-invalid");
  if (elementoErro) {
    elementoErro.textContent = "";
  }
}

function exibirAlertaFormulario(mensagem, tipo) {
  alertaFormulario.textContent = mensagem;
  alertaFormulario.classList.remove("d-none", "alert-success", "alert-danger");
  alertaFormulario.classList.add(tipo === "sucesso" ? "alert-success" : "alert-danger");
}

function ocultarAlertaFormulario() {
  alertaFormulario.textContent = "";
  alertaFormulario.classList.add("d-none");
  alertaFormulario.classList.remove("alert-success", "alert-danger");
}

function exibirStatusCep(mensagem, tipo) {
  statusCep.textContent = mensagem;
  statusCep.classList.remove("d-none", "status-cep-sucesso", "status-cep-erro");
  statusCep.classList.add(tipo === "sucesso" ? "status-cep-sucesso" : "status-cep-erro");
}

function limparStatusCep() {
  statusCep.textContent = "";
  statusCep.classList.add("d-none");
  statusCep.classList.remove("status-cep-sucesso", "status-cep-erro");
}

function definirCarregamentoCep(ativo) {
  buscandoCep = ativo;
  btnBuscarCep.disabled = ativo;
  spinnerCep.classList.toggle("d-none", !ativo);
  textoBtnCep.textContent = ativo ? "Buscando..." : "Buscar CEP";
}

function limparCamposEndereco() {
  campoLogradouro.value = "";
  campoBairro.value = "";
  campoCidade.value = "";
  campoUf.value = "";

  campoLogradouro.readOnly = true;
  campoBairro.readOnly = true;
  campoCidade.readOnly = true;
  campoUf.readOnly = true;

  limparErroCampo(campoLogradouro, erroLogradouro);
  limparErroCampo(campoCidade, erroCidade);
  limparErroCampo(campoUf, erroUf);

  enderecoValido = false;
  cepConsultado = "";
}

function preencherEndereco(dados, cepLimpo) {
  const logradouro = (dados.logradouro || "").trim();
  const bairro = (dados.bairro || "").trim();
  const cidade = (dados.localidade || "").trim();
  const uf = (dados.uf || "").trim().toUpperCase();

  campoLogradouro.value = logradouro;
  campoBairro.value = bairro;
  campoCidade.value = cidade;
  campoUf.value = uf;

  campoLogradouro.readOnly = Boolean(logradouro);
  campoBairro.readOnly = Boolean(bairro);
  campoCidade.readOnly = true;
  campoUf.readOnly = true;

  limparErroCampo(campoCep, erroCep);
  limparErroCampo(campoLogradouro, erroLogradouro);
  limparErroCampo(campoCidade, erroCidade);
  limparErroCampo(campoUf, erroUf);

  enderecoValido = Boolean(cidade && uf);
  cepConsultado = cepLimpo;
}

async function buscarCep() {
  if (buscandoCep) {
    return;
  }

  ocultarAlertaFormulario();
  const cepLimpo = limparDigitos(campoCep.value);

  if (cepLimpo.length !== 8) {
    limparCamposEndereco();
    limparStatusCep();
    exibirErroCampo(campoCep, erroCep, "Informe um CEP válido com 8 dígitos.");
    campoCep.focus();
    return;
  }

  limparErroCampo(campoCep, erroCep);
  limparStatusCep();
  definirCarregamentoCep(true);

  try {
    const resposta = await fetch("https://viacep.com.br/ws/" + cepLimpo + "/json/");

    if (!resposta.ok) {
      throw new Error("Falha na requisição HTTP");
    }

    const dados = await resposta.json();

    if (dados.erro === true || dados.erro === "true") {
      limparCamposEndereco();
      limparStatusCep();
      exibirErroCampo(campoCep, erroCep, "CEP não encontrado. Verifique o número informado.");
      return;
    }

    preencherEndereco(dados, cepLimpo);
    campoCep.value = formatarCep(cepLimpo);
    exibirStatusCep("Endereço encontrado com sucesso.", "sucesso");

    if (!campoLogradouro.value.trim()) {
      campoLogradouro.focus();
    } else {
      campoNumero.focus();
    }
  } catch (erro) {
    limparCamposEndereco();
    limparStatusCep();
    exibirErroCampo(
      campoCep,
      erroCep,
      "Não foi possível consultar o CEP. Verifique sua conexão e tente novamente."
    );
  } finally {
    definirCarregamentoCep(false);
  }
}

function validarFormulario() {
  ocultarAlertaFormulario();

  limparErroCampo(campoNome, erroNome);
  limparErroCampo(campoEmail, erroEmail);
  limparErroCampo(campoCep, erroCep);
  limparErroCampo(campoLogradouro, erroLogradouro);
  limparErroCampo(campoNumero, erroNumero);
  limparErroCampo(campoCidade, erroCidade);
  limparErroCampo(campoUf, erroUf);

  let valido = true;
  let primeiroCampoInvalido = null;

  function marcarInvalido(campo, elementoErro, mensagem) {
    exibirErroCampo(campo, elementoErro, mensagem);
    valido = false;
    if (!primeiroCampoInvalido) {
      primeiroCampoInvalido = campo;
    }
  }

  const nome = campoNome.value.trim();
  if (!nome) {
    marcarInvalido(campoNome, erroNome, "Informe o nome do cliente.");
  }

  const email = campoEmail.value.trim();
  if (!email) {
    marcarInvalido(campoEmail, erroEmail, "Informe o e-mail do cliente.");
  } else if (!validarEmail(email)) {
    marcarInvalido(campoEmail, erroEmail, "Informe um e-mail válido.");
  }

  const cepLimpo = limparDigitos(campoCep.value);
  if (cepLimpo.length !== 8) {
    marcarInvalido(campoCep, erroCep, "Informe um CEP válido com 8 dígitos.");
  } else if (!enderecoValido || cepLimpo !== cepConsultado) {
    marcarInvalido(
      campoCep,
      erroCep,
      "Clique em \"Buscar CEP\" para validar o endereço antes de cadastrar."
    );
  }

  if (enderecoValido && cepLimpo === cepConsultado) {
    if (!campoLogradouro.value.trim()) {
      marcarInvalido(campoLogradouro, erroLogradouro, "Informe o logradouro (rua).");
    }
    if (!campoCidade.value.trim()) {
      marcarInvalido(campoCidade, erroCidade, "Cidade inválida. Consulte o CEP novamente.");
    }
    if (!campoUf.value.trim()) {
      marcarInvalido(campoUf, erroUf, "UF inválida. Consulte o CEP novamente.");
    }
  }

  const numero = campoNumero.value.trim();
  if (!numero) {
    marcarInvalido(campoNumero, erroNumero, "Informe o número do endereço.");
  }

  if (!valido) {
    exibirAlertaFormulario(
      "Preencha todos os campos obrigatórios e consulte um CEP válido antes de cadastrar.",
      "erro"
    );
    if (primeiroCampoInvalido) {
      primeiroCampoInvalido.focus();
    }
  }

  return valido;
}

function montarEnderecoCompleto(cliente) {
  let endereco = cliente.logradouro + ", " + cliente.numero;
  if (cliente.complemento) {
    endereco += " - " + cliente.complemento;
  }

  const partesLocalidade = [];
  if (cliente.bairro) {
    partesLocalidade.push(cliente.bairro);
  }
  partesLocalidade.push(cliente.cidade + " - " + cliente.uf);

  return endereco + " — " + partesLocalidade.join(", ");
}

function removerCliente(id) {
  const indice = clientes.findIndex(function (cliente) {
    return cliente.id === id;
  });

  if (indice !== -1) {
    clientes.splice(indice, 1);
    renderizarClientes();
  }
}

function renderizarClientes() {
  contadorClientes.textContent =
    clientes.length === 1 ? "1 cliente" : clientes.length + " clientes";

  if (clientes.length === 0) {
    estadoVazio.classList.remove("d-none");
    containerTabela.classList.add("d-none");
    listaClientes.textContent = "";
    return;
  }

  estadoVazio.classList.add("d-none");
  containerTabela.classList.remove("d-none");
  listaClientes.textContent = "";

  clientes.forEach(function (cliente) {
    const linha = document.createElement("tr");

    const celulaNome = document.createElement("td");
    celulaNome.className = "fw-medium";
    celulaNome.textContent = cliente.nome;

    const celulaEmail = document.createElement("td");
    celulaEmail.textContent = cliente.email;

    const celulaTelefone = document.createElement("td");
    celulaTelefone.className = "text-nowrap";
    celulaTelefone.textContent = cliente.telefone || "—";

    const celulaCep = document.createElement("td");
    celulaCep.className = "text-nowrap";
    celulaCep.textContent = cliente.cep;

    const celulaEndereco = document.createElement("td");
    celulaEndereco.className = "col-endereco";
    celulaEndereco.textContent = montarEnderecoCompleto(cliente);

    const celulaAcoes = document.createElement("td");
    celulaAcoes.className = "text-end";

    const btnRemover = document.createElement("button");
    btnRemover.type = "button";
    btnRemover.className = "btn btn-outline-danger btn-sm";
    btnRemover.textContent = "Remover";
    btnRemover.addEventListener("click", function () {
      removerCliente(cliente.id);
    });

    celulaAcoes.appendChild(btnRemover);

    linha.appendChild(celulaNome);
    linha.appendChild(celulaEmail);
    linha.appendChild(celulaTelefone);
    linha.appendChild(celulaCep);
    linha.appendChild(celulaEndereco);
    linha.appendChild(celulaAcoes);

    listaClientes.appendChild(linha);
  });
}

function limparFormulario(ocultarAlerta) {
  formCliente.reset();
  limparCamposEndereco();
  limparStatusCep();

  limparErroCampo(campoNome, erroNome);
  limparErroCampo(campoEmail, erroEmail);
  limparErroCampo(campoCep, erroCep);
  limparErroCampo(campoNumero, erroNumero);

  if (ocultarAlerta) {
    ocultarAlertaFormulario();
  }
}

campoNome.addEventListener("input", function () {
  limparErroCampo(campoNome, erroNome);
});

campoEmail.addEventListener("input", function () {
  limparErroCampo(campoEmail, erroEmail);
});

campoTelefone.addEventListener("input", function () {
  campoTelefone.value = formatarTelefone(campoTelefone.value);
});

campoCep.addEventListener("input", function () {
  campoCep.value = formatarCep(campoCep.value);
  limparErroCampo(campoCep, erroCep);

  const cepAtual = limparDigitos(campoCep.value);
  if (cepConsultado && cepAtual !== cepConsultado) {
    limparCamposEndereco();
    limparStatusCep();
  }
});

campoCep.addEventListener("keydown", function (evento) {
  if (evento.key === "Enter") {
    evento.preventDefault();
    buscarCep();
  }
});

campoLogradouro.addEventListener("input", function () {
  limparErroCampo(campoLogradouro, erroLogradouro);
});

campoNumero.addEventListener("input", function () {
  limparErroCampo(campoNumero, erroNumero);
});

btnBuscarCep.addEventListener("click", buscarCep);

btnLimpar.addEventListener("click", function () {
  limparFormulario(true);
  campoNome.focus();
});

formCliente.addEventListener("submit", function (evento) {
  evento.preventDefault();

  if (!validarFormulario()) {
    return;
  }

  const novoCliente = {
    id: proximoId++,
    nome: campoNome.value.trim(),
    email: campoEmail.value.trim(),
    telefone: campoTelefone.value.trim(),
    cep: formatarCep(campoCep.value),
    logradouro: campoLogradouro.value.trim(),
    numero: campoNumero.value.trim(),
    complemento: campoComplemento.value.trim(),
    bairro: campoBairro.value.trim(),
    cidade: campoCidade.value.trim(),
    uf: campoUf.value.trim().toUpperCase()
  };

  clientes.push(novoCliente);
  renderizarClientes();
  limparFormulario(false);
  exibirAlertaFormulario("Cliente cadastrado com sucesso!", "sucesso");
  campoNome.focus();
});
