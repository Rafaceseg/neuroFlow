import { Router } from "express";
import nodemailer from "nodemailer";
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

const ADMIN_EMAIL = "joao.souza@aluno.cps.sp.gov.br";

function getBaseUrl(): string {
  const domains = process.env["REPLIT_DOMAINS"];
  if (domains) return `https://${domains.split(",")[0]}`;
  const devDomain = process.env["REPLIT_DEV_DOMAIN"];
  if (devDomain) return `https://${devDomain}`;
  return `http://localhost:${process.env["PORT"] ?? 8080}`;
}

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env["SMTP_HOST"] ?? "smtp.gmail.com",
    port: Number(process.env["SMTP_PORT"] ?? "587"),
    secure: (process.env["SMTP_PORT"] ?? "587") === "465",
    auth: {
      user: process.env["SMTP_USER"],
      pass: process.env["SMTP_PASS"],
    },
  });
}

const TIPO_LABEL: Record<string, string> = {
  Paciente: "Paciente",
  Responsavel: "Responsável",
  Clinico: "Clínico",
};

router.post(
  "/registrar-notificacao",
  async (req, res): Promise<void> => {
    const {
      userId,
      nome,
      email,
      tipoUsuario,
      dataNascimento,
      diagnostico,
      registroProfissional,
      especialidade,
    } = req.body as Record<string, string | null>;

    if (!userId || !nome || !email || !tipoUsuario) {
      res.status(400).json({ error: "Dados incompletos" });
      return;
    }

    try {
      const baseUrl = getBaseUrl();
      const confirmarUrl = `${baseUrl}/api/confirmar/${userId}`;
      const rejeitarUrl = `${baseUrl}/api/rejeitar/${userId}`;
      const tipoLabel = TIPO_LABEL[tipoUsuario] ?? tipoUsuario;

      const extraRows = [
        dataNascimento
          ? `<tr><td>Data de nascimento</td><td>${dataNascimento}</td></tr>`
          : "",
        diagnostico
          ? `<tr><td>Diagnóstico</td><td>${diagnostico}</td></tr>`
          : "",
        registroProfissional
          ? `<tr><td>Registro profissional</td><td>${registroProfissional}</td></tr>`
          : "",
        especialidade
          ? `<tr><td>Especialidade</td><td>${especialidade}</td></tr>`
          : "",
      ]
        .filter(Boolean)
        .join("\n");

      const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <style>
    body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f4f0f9;margin:0;padding:24px}
    .card{background:#fff;border-radius:20px;max-width:520px;margin:0 auto;padding:36px;box-shadow:0 4px 20px rgba(124,106,174,.12)}
    .logo{text-align:center;font-size:22px;font-weight:700;margin-bottom:24px}
    .logo .flow{color:#9C7AC7}
    h2{color:#1a1a2e;font-size:18px;margin:0 0 8px}
    p{color:#6b7280;font-size:14px;line-height:1.6;margin:0 0 20px}
    table{width:100%;border-collapse:collapse;margin-bottom:24px}
    td{padding:10px 12px;font-size:14px;border-bottom:1px solid #f0eaf8}
    td:first-child{color:#9C7AC7;font-weight:600;width:44%}
    td:last-child{color:#1a1a2e}
    .actions{display:flex;gap:12px}
    .btn{flex:1;text-decoration:none;text-align:center;padding:14px 8px;border-radius:12px;font-weight:700;font-size:15px;display:block}
    .btn-ok{background:linear-gradient(135deg,#9ED0C9,#C5B4E3);color:#fff}
    .btn-no{background:#FFF0F0;color:#C0392B;border:1.5px solid #FFCCCC}
    .footer{text-align:center;margin-top:24px;color:#b0b0b0;font-size:11px}
  </style>
</head>
<body>
  <div class="card">
    <div class="logo">Neuro<span class="flow">Flow</span></div>
    <h2>Novo cadastro aguardando aprovação</h2>
    <p>Um usuário se cadastrou e aguarda sua aprovação para acessar o NeuroFlow.</p>
    <table>
      <tr><td>Nome</td><td><strong>${nome}</strong></td></tr>
      <tr><td>E-mail</td><td>${email}</td></tr>
      <tr><td>Perfil</td><td>${tipoLabel}</td></tr>
      ${extraRows}
    </table>
    <div class="actions">
      <a href="${confirmarUrl}" class="btn btn-ok">✓&nbsp;&nbsp;Confirmar acesso</a>
      <a href="${rejeitarUrl}" class="btn btn-no">✕&nbsp;&nbsp;Rejeitar</a>
    </div>
    <div class="footer">NeuroFlow · Sistema de Saúde Mental</div>
  </div>
</body>
</html>`;

      const transporter = createTransporter();
      await transporter.sendMail({
        from: `"NeuroFlow" <${process.env["SMTP_USER"]}>`,
        to: ADMIN_EMAIL,
        subject: `[NeuroFlow] Novo cadastro: ${nome} (${tipoLabel})`,
        html,
      });

      req.log.info({ userId, email, tipoUsuario }, "Notificação de cadastro enviada");
      res.json({ ok: true });
    } catch (err) {
      req.log.error({ err }, "Falha ao enviar e-mail de notificação");
      res.status(500).json({ error: "Falha ao enviar notificação por e-mail" });
    }
  },
);

router.get("/confirmar/:userId", async (req, res): Promise<void> => {
  const { userId } = req.params;
  try {
    await db.execute(
      sql`UPDATE public.usuarios SET status = 'ativo' WHERE id = ${userId}::uuid`,
    );
    req.log.info({ userId }, "Usuário confirmado pelo admin");
    res.send(responseHtml("✓ Conta confirmada!", "O usuário agora tem acesso ao NeuroFlow.", "#C0F8C9", "#1E6B35"));
  } catch (err) {
    req.log.error({ err }, "Falha ao confirmar usuário");
    res.status(500).send(responseHtml("Erro", "Não foi possível confirmar esta conta. Tente novamente.", "#FAE565", "#6B4D00"));
  }
});

router.get("/rejeitar/:userId", async (req, res): Promise<void> => {
  const { userId } = req.params;
  try {
    await db.execute(
      sql`UPDATE public.usuarios SET status = 'rejeitado' WHERE id = ${userId}::uuid`,
    );
    req.log.info({ userId }, "Usuário rejeitado pelo admin");
    res.send(responseHtml("✕ Registro rejeitado", "A conta foi rejeitada. O usuário não terá acesso ao sistema.", "#E2CEF1", "#5C3A8A"));
  } catch (err) {
    req.log.error({ err }, "Falha ao rejeitar usuário");
    res.status(500).send(responseHtml("Erro", "Não foi possível rejeitar esta conta. Tente novamente.", "#FAE565", "#6B4D00"));
  }
});

function responseHtml(title: string, msg: string, bgColor: string, textColor: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title>
  <style>
    *{box-sizing:border-box}
    body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f4f0f9;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px}
    .card{background:#fff;border-radius:20px;padding:40px 32px;max-width:380px;width:100%;text-align:center;box-shadow:0 4px 20px rgba(124,106,174,.12)}
    .badge{width:72px;height:72px;border-radius:36px;background:${bgColor};display:flex;align-items:center;justify-content:center;margin:0 auto 20px;font-size:30px}
    h2{color:#1a1a2e;font-size:20px;margin:0 0 10px}
    p{color:#6b7280;font-size:14px;line-height:1.6;margin:0}
    .logo{color:#9C7AC7;font-weight:700;margin-top:24px;font-size:13px}
  </style>
</head>
<body>
  <div class="card">
    <div class="badge" style="color:${textColor}">⚡</div>
    <h2>${title}</h2>
    <p>${msg}</p>
    <div class="logo">NeuroFlow</div>
  </div>
</body>
</html>`;
}

export default router;
