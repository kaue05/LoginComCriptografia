const express = require("express");
const https = require("https");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const bcrypt = require("bcrypt");

const app = express();
app.use(cors());
app.use(express.json());

// Banco fake (em memória só p/ teste)
const users = [
  { email: "teste@teste.com", senhaHash: bcrypt.hashSync("123456", 10) }
];

// rota padrão
app.get("/", (req, res) => {
  res.send("Servidor HTTPS com Express e Apache funcionando!");
});

// rota de login
app.post("/login", async (req, res) => {
  const { email, senha } = req.body;
  const user = users.find(u => u.email === email);

  if (!user) {
    return res.status(401).json({ message: "Usuário não encontrado" });
  }

  const senhaCorreta = await bcrypt.compare(senha, user.senhaHash);
  if (!senhaCorreta) {
    return res.status(401).json({ message: "Senha incorreta" });
  }

  return res.json({ message: "Login realizado com sucesso!" });
});

// certificados
const options = {
  key: fs.readFileSync(path.join(__dirname, "certs/key.pem")),
  cert: fs.readFileSync(path.join(__dirname, "certs/cert.pem")),
};

// servir arquivos estáticos (como index.html)
app.use(express.static(path.join(__dirname)));

// inicia servidor
https.createServer(options, app).listen(3001, () => {
  console.log("Servidor HTTPS rodando em https://localhost:3001");
});

