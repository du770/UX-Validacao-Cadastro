import { useState } from "react";
import "./App.css";

// Funções de validação e máscara (iguais às suas)
function validateCPF(cpf: string) {
  cpf = cpf.replace(/[^\d]+/g, "");
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  let sum = 0, rest;
  for (let i = 1; i <= 9; i++)
    sum += parseInt(cpf.substring(i - 1, i)) * (11 - i);
  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(cpf.substring(9, 10))) return false;
  sum = 0;
  for (let i = 1; i <= 10; i++)
    sum += parseInt(cpf.substring(i - 1, i)) * (12 - i);
  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(cpf.substring(10, 11))) return false;
  return true;
}
function maskCPF(value: string) {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
    .slice(0, 14);
}
function maskPhone(value: string) {
  return value
    .replace(/\D/g, "")
    .replace(/^(\d{2})(\d)/g, "($1) $2")
    .replace(/(\d{5})(\d{1,4})$/, "$1-$2")
    .slice(0, 15);
}
function maskCEP(value: string) {
  return value
    .replace(/\D/g, "")
    .replace(/^(\d{2})(\d)/g, "$1.$2")
    .replace(/(\d{3})(\d{1,3})$/, "$1-$2")
    .slice(0, 10);
}
function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function validatePassword(senha: string, confirmarSenha: string) {
  if (senha.length < 8) return "A senha deve ter pelo menos 8 caracteres.";
  if (senha !== confirmarSenha) return "As senhas não coincidem.";
  return "";
}

function App() {
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    cpf: "",
    telefone: "",
    cep: "",
    endereco: "",
    senha: "",
    confirmarSenha: "",
  });

  const [errors, setErrors] = useState({
    nome: "",
    email: "",
    cpf: "",
    telefone: "",
    cep: "",
    endereco: "",
    senha: "",
    confirmarSenha: "",
  });

  const [successMsg, setSuccessMsg] = useState("");
  const [submitError, setSubmitError] = useState("");

  // Validação em tempo real
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    let { name, value } = e.target;

    // Máscaras
    if (name === "cpf") value = maskCPF(value);
    if (name === "telefone") value = maskPhone(value);
    if (name === "cep") value = maskCEP(value);

    setFormData({
      ...formData,
      [name]: value,
    });

    // Validação individual
    let error = "";
    if (name === "email" && value) {
      if (!validateEmail(value)) error = "E-mail inválido.";
    }
    if (name === "cpf" && value) {
      if (value.length === 14 && !validateCPF(value)) error = "CPF inválido.";
    }
    if (name === "telefone" && value) {
      if (!/^(\(\d{2}\) \d{5}-\d{4})$/.test(value)) error = "Telefone inválido.";
    }
    if (name === "cep" && value) {
      if (!/^(\d{2}\.\d{3}-\d{3})$/.test(value)) error = "CEP inválido.";
    }
    if (name === "senha" || name === "confirmarSenha") {
      const senhaError = validatePassword(
        name === "senha" ? value : formData.senha,
        name === "confirmarSenha" ? value : formData.confirmarSenha
      );
      if (senhaError) error = senhaError;
    }

    setErrors({
      ...errors,
      [name]: error,
      // Limpa erro de senha/confirmarSenha se o outro campo mudou
      ...(name === "senha" && { confirmarSenha: "" }),
      ...(name === "confirmarSenha" && { senha: "" }),
    });

    setSuccessMsg("");
    setSubmitError("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    let valid = true;
    let newErrors = {
      nome: "",
      email: "",
      cpf: "",
      telefone: "",
      cep: "",
      endereco: "",
      senha: "",
      confirmarSenha: "",
    };

    if (!formData.nome) {
      newErrors.nome = "Preencha o nome.";
      valid = false;
    }
    if (!validateEmail(formData.email)) {
      newErrors.email = "Por favor, insira um e-mail válido.";
      valid = false;
    }
    if (!validateCPF(formData.cpf)) {
      newErrors.cpf = "CPF inválido. Verifique o número digitado.";
      valid = false;
    }
    if (!/^(\(\d{2}\) \d{5}-\d{4})$/.test(formData.telefone)) {
      newErrors.telefone = "Telefone deve ser no formato (99) 99999-9999.";
      valid = false;
    }
    if (!/^(\d{2}\.\d{3}-\d{3})$/.test(formData.cep)) {
      newErrors.cep = "CEP deve ser no formato 99.999-999.";
      valid = false;
    }
    if (!formData.endereco) {
      newErrors.endereco = "Preencha o endereço.";
      valid = false;
    }
    const senhaError = validatePassword(formData.senha, formData.confirmarSenha);
    if (senhaError) {
      newErrors.senha = senhaError;
      valid = false;
    }

    setErrors(newErrors);

    if (valid) {
      setSuccessMsg("Cadastro realizado com sucesso! 🎉");
      setSubmitError("");
      setFormData({
        nome: "",
        email: "",
        cpf: "",
        telefone: "",
        cep: "",
        endereco: "",
        senha: "",
        confirmarSenha: "",
      });
    } else {
      setSuccessMsg("");
      setSubmitError("Por favor, corrija os erros acima.");
    }
  }

  return (
    <div className="container">
      <h1>Cadastro</h1>
      <form onSubmit={handleSubmit} className="form" autoComplete="off">
        <label htmlFor="nome" className="full-width">
          Nome:
          <input
            id="nome"
            type="text"
            name="nome"
            value={formData.nome}
            onChange={handleChange}
            placeholder="Digite seu nome"
            required
            aria-label="Nome"
            aria-invalid={!!errors.nome}
          />
          {errors.nome && <span className="error-msg">{errors.nome}</span>}
        </label>

        <label htmlFor="email" className="full-width">
          E-mail:
          <input
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Digite seu e-mail"
            required
            aria-label="E-mail"
            aria-invalid={!!errors.email}
          />
          {errors.email && <span className="error-msg">{errors.email}</span>}
        </label>

        <label htmlFor="cpf" className="half-width">
          CPF:
          <input
            id="cpf"
            type="text"
            name="cpf"
            value={formData.cpf}
            onChange={handleChange}
            placeholder="999.999.999-99"
            required
            aria-label="CPF"
            aria-invalid={!!errors.cpf}
            maxLength={14}
            inputMode="numeric"
          />
          {errors.cpf && <span className="error-msg">{errors.cpf}</span>}
        </label>

        <label htmlFor="telefone" className="half-width">
          Telefone celular:
          <input
            id="telefone"
            type="text"
            name="telefone"
            value={formData.telefone}
            onChange={handleChange}
            placeholder="(99) 99999-9999"
            required
            aria-label="Telefone celular"
            aria-invalid={!!errors.telefone}
            maxLength={15}
            inputMode="numeric"
          />
          {errors.telefone && <span className="error-msg">{errors.telefone}</span>}
        </label>

        <label htmlFor="cep" className="half-width">
          CEP:
          <input
            id="cep"
            type="text"
            name="cep"
            value={formData.cep}
            onChange={handleChange}
            placeholder="99.999-999"
            required
            aria-label="CEP"
            aria-invalid={!!errors.cep}
            maxLength={10}
            inputMode="numeric"
          />
          {errors.cep && <span className="error-msg">{errors.cep}</span>}
        </label>

        <label htmlFor="endereco" className="half-width">
          Endereço:
          <input
            id="endereco"
            type="text"
            name="endereco"
            value={formData.endereco}
            onChange={handleChange}
            placeholder="Digite seu endereço"
            required
            aria-label="Endereço"
            aria-invalid={!!errors.endereco}
          />
          {errors.endereco && <span className="error-msg">{errors.endereco}</span>}
        </label>

        <label htmlFor="senha" className="full-width">
          Senha:
          <input
            id="senha"
            type="password"
            name="senha"
            value={formData.senha}
            onChange={handleChange}
            placeholder="Digite sua senha"
            required
            aria-label="Senha"
            minLength={8}
            aria-invalid={!!errors.senha}
          />
        </label>

        <label htmlFor="confirmarSenha" className="full-width">
          Confirmar senha:
          <input
            id="confirmarSenha"
            type="password"
            name="confirmarSenha"
            value={formData.confirmarSenha}
            onChange={handleChange}
            placeholder="Confirme sua senha"
            required
            aria-label="Confirmar senha"
            minLength={8}
            aria-invalid={!!errors.senha}
          />
          {errors.senha && <span className="error-msg">{errors.senha}</span>}
        </label>

        <button
          type="submit"
          className="btn-principal"
          tabIndex={0}
          aria-label="Cadastrar"
        >
          Cadastrar
        </button>

        {successMsg && (
          <div className="success-msg" role="status">{successMsg}</div>
        )}
        {submitError && (
          <div className="error-msg" role="alert">{submitError}</div>
        )}
      </form>
    </div>
  );
}

export default App;