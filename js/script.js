const campoCep = document.getElementById("cep");
const btnBuscarCep = document.getElementById("btn-buscar-cep");
const spinnerCep = document.getElementById("spinner-cep");
const textoBtnCep = document.getElementById("texto-btn-cep");
const statusCep = document.getElementById("status-cep");
const erroCep = document.getElementById("erro-cep");

const campoLogradouro = document.getElementById("logradouro");
const campoNumero = document.getElementById("numero");
const campoBairro = document.getElementById("bairro");
const campoCidade = document.getElementById("cidade");
const campoUf = document.getElementById("uf");

const erroLogradouro = document.getElementById("erro-logradouro");
const erroCidade = document.getElementById("erro-cidade");
const erroUf = document.getElementById("erro-uf");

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

btnBuscarCep.addEventListener("click", buscarCep);
