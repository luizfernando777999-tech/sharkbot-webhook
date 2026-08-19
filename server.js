// Receptor de webhook do Shark Bot (sharkbot.com.br)
// Requer Node.js 18+. Instale as dependências antes de rodar:
//   npm init -y && npm install express

const express = require("express");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

// Preencha com o secret gerado na tela "Novo Webhook" do dashboard do Shark Bot.
const WEBHOOK_SECRET = process.env.SHARKBOT_WEBHOOK_SECRET || "";

// Mantém o corpo bruto disponível para validar a assinatura, além do JSON parseado.
app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);

function isSignatureValid(req) {
  if (!WEBHOOK_SECRET) return true; // sem secret configurado, pula a validação

  const signature = req.header("X-Webhook-Signature"); // confirmado na tela "Novo Webhook" do dashboard
  if (!signature) return false;

  const expected = crypto
    .createHmac("sha256", WEBHOOK_SECRET)
    .update(req.rawBody)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false; // tamanhos diferentes de buffer, por exemplo
  }
}

app.post("/webhook/sharkbot", (req, res) => {
  if (!isSignatureValid(req)) {
    return res.status(401).json({ error: "assinatura inválida" });
  }

  const evento = req.body;
  console.log("Webhook recebido:", JSON.stringify(evento, null, 2));

  // TODO: trate o evento aqui (ex: novo lead, pagamento criado, pagamento aprovado)
  // O formato exato do payload fica documentado no dashboard do Shark Bot
  // em Integrações > Webhooks > Exemplo de Payload.

  res.status(200).json({ recebido: true });
});

app.get("/", (_req, res) => res.send("Servidor de webhook do Shark Bot no ar."));

app.listen(PORT, () => {
  console.log(`Servidor ouvindo na porta ${PORT}`);
});
