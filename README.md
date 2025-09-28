# Projeto: Sistema de Login Criptografado com HTTPS e CORS

Este projeto demonstra um sistema simples de **login e cadastro de usuários** utilizando:

- **Express.js** para o backend
- **Bcrypt** para criptografia de senhas
- **CORS** para controle de origem
- **HTTPS** com certificados locais
- **Interface simples em HTML/JS**

A ideia é apresentar os conceitos básicos de segurança em aplicações web: **armazenamento seguro de senhas, restrição de origens, e uso de HTTPS**.

---

## Estrutura de Pastas

```bash
login_criptografado_aula_08_09_2025/
├── certs/
│ ├── key.pem
│ └── cert.pem
├── index.html
├── package.json
├── serverapache.js
```

---

## Passo 1 – Criar o Projeto e Instalar Dependências

```bash
mkdir login_criptografado_aula_08_09_2025
cd login_criptografado_aula_08_09_2025
npm init -y
npm install express cors bcrypt dotenv helmet express-rate-limit nodemon
```

- express → framework para criar o servidor.
- cors → middleware para liberar origens específicas.
- bcrypt → criptografia de senhas.
- dotenv → variáveis de ambiente.
- helmet → segurança de headers HTTP.
- express-rate-limit → limita requisições contra ataques de força bruta.
- nodemon → reinicia automaticamente o servidor durante o desenvolvimento.

## Passo 2 – Gerar Certificados de Teste (autoassinados)
No Linux Debian, dentro da pasta certs:

```bash
mkdir certs
cd certs
openssl req -x509 -newkey rsa:4096 -nodes -out cert.pem -keyout key.pem -days 365
```

Esse comando gera:

- key.pem → chave privada.
- cert.pem → certificado público.

## Passo 3 – Backend (serverapache.js)
```js

// serverapache.js
const express = require("express");
const https = require("https");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// "Banco de dados" fake em memória
let usuarios = [];

// Cadastro de usuários
app.post("/register", async (req, res) => {
  const { username, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  usuarios.push({ username, password: hashedPassword });
  res.json({ message: "Usuário cadastrado com sucesso!" });
});

// Login de usuários
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = usuarios.find(u => u.username === username);
  if (!user) return res.status(401).json({ error: "Usuário não encontrado" });

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) return res.status(401).json({ error: "Senha incorreta" });

  res.json({ message: "Login realizado com sucesso!" });
});

// Servir arquivos estáticos (index.html e outros)
app.use(express.static(path.join(__dirname)));

// Carregar certificados
const options = {
  key: fs.readFileSync(path.join(__dirname, "certs/key.pem")),
  cert: fs.readFileSync(path.join(__dirname, "certs/cert.pem")),
};

// Iniciar servidor HTTPS
https.createServer(options, app).listen(3001, () => {
  console.log("Servidor rodando em https://localhost:3001");
});
```

## Passo 4 – Interface Web (index.html)
```html
<!DOCTYPE html>
<html lang="pt-br">
  <head>
    <meta charset="UTF-8" />
    <title>Login Simples</title>
  </head>
  <body>
    <h1>Tela de Login</h1>

    <h2>Cadastro</h2>
    <input id="usernameReg" placeholder="Usuário" />
    <input id="passwordReg" type="password" placeholder="Senha" />
    <button onclick="register()">Cadastrar</button>

    <h2>Login</h2>
    <input id="usernameLogin" placeholder="Usuário" />
    <input id="passwordLogin" type="password" placeholder="Senha" />
    <button onclick="login()">Entrar</button>

    <script>
      const API = "https://localhost:3001";

      async function register() {
        const res = await fetch(API + "/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: document.getElementById("usernameReg").value,
            password: document.getElementById("passwordReg").value,
          }),
        });
        alert((await res.json()).message);
      }

      async function login() {
        const res = await fetch(API + "/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: document.getElementById("usernameLogin").value,
            password: document.getElementById("passwordLogin").value,
          }),
        });
        const data = await res.json();
        alert(data.message || data.error);
      }
    </script>
  </body>
</html>
```

## Passo 5 – Executar o Servidor

Na raiz do projeto:

```bash
node serverapache.js
```

Saída esperada:

```less
Servidor rodando em https://localhost:3001
```

No navegador, acesse:

```bash
https://localhost:3001/index.html
```

⚠️ Como o certificado é autoassinado, o navegador exibirá um aviso de segurança. Clique em "Avançado" → "Aceitar o risco".

Observações Importantes
O "banco de dados" é apenas um array em memória, logo os dados se perdem ao reiniciar o servidor.

Em produção, deve-se usar banco real (PostgreSQL, MongoDB, MySQL, etc.).

Para certificados reais, recomenda-se Let's Encrypt em servidores com domínio válido.

O objetivo deste projeto é didático: entender como integrar criptografia de senhas, CORS e HTTPS em um sistema simples.