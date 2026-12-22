import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  validateYouthApplication,
  type ValidatedYouthApplication,
} from './src/lib/nakotnesValidation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IS_PROD = process.env.NODE_ENV === 'production';
const IS_YOUTH_PUBLIC = process.env.NAKOTNES_RESTARTS_PUBLIC === 'true';

function resolvePort(): number {
  const portFlagIdx = process.argv.indexOf('--port');
  if (portFlagIdx !== -1 && process.argv[portFlagIdx + 1]) {
    const cliPort = Number(process.argv[portFlagIdx + 1]);
    if (Number.isInteger(cliPort) && cliPort > 0 && cliPort < 65536) {
      return cliPort;
    }
  }
  const portEqArg = process.argv.find((arg) => arg.startsWith('--port='));
  if (portEqArg) {
    const cliPort = Number(portEqArg.split('=')[1]);
    if (Number.isInteger(cliPort) && cliPort > 0 && cliPort < 65536) {
      return cliPort;
    }
  }
  if (IS_PROD && process.env.PORT) {
    const envPort = Number(process.env.PORT);
    if (Number.isInteger(envPort) && envPort > 0 && envPort < 65536) {
      return envPort;
    }
  }
  return 3000;
}

function resolveHost(): string {
  const hostFlagIdx = process.argv.indexOf('--host');
  if (hostFlagIdx !== -1 && process.argv[hostFlagIdx + 1] && !process.argv[hostFlagIdx + 1].startsWith('--')) {
    return process.argv[hostFlagIdx + 1];
  }
  const hostEqArg = process.argv.find((arg) => arg.startsWith('--host='));
  if (hostEqArg) {
    const cliHost = hostEqArg.split('=')[1];
    if (cliHost) return cliHost;
  }
  return '0.0.0.0';
}

const PORT = resolvePort();
const HOST = resolveHost();

// Simple in-memory rate-limiting & duplicate submission guard (per server instance)
const ipAttempts = new Map<string, number[]>();
const recentSubmissionHashes = new Map<string, number>();

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 min
const MAX_ATTEMPTS_PER_IP = 8;
const DUPLICATE_COOLDOWN_MS = 60 * 1000; // 60 s

function pruneOldEntries() {
  const now = Date.now();
  for (const [ip, times] of ipAttempts.entries()) {
    const fresh = times.filter((t) => now - t < RATE_WINDOW_MS);
    if (fresh.length === 0) ipAttempts.delete(ip);
    else ipAttempts.set(ip, fresh);
  }
  for (const [hash, ts] of recentSubmissionHashes.entries()) {
    if (now - ts >= DUPLICATE_COOLDOWN_MS) recentSubmissionHashes.delete(hash);
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmailAddress(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/**
 * Modulārs nākotnes CRM pieslēguma punkts.
 * Šajā posmā CRM integrācija nav aktivizēta — tiek sagatavota tikai datu struktūra
 * ar projekta atzīmi "Nākotnes restarts".
 */
interface CrmSubmissionRecord {
  projectTag: 'Nākotnes restarts';
  submittedAt: string;
  application: ValidatedYouthApplication;
}

async function forwardToCrmHook(_record: CrmSubmissionRecord): Promise<void> {
  // Apzināti tukšs — CRM integrāciju pieslēgs nākamajā posmā.
}

interface ResendEmailPayload {
  from: string;
  to: string[];
  reply_to?: string;
  subject: string;
  html: string;
  text: string;
}

async function sendEmailViaResend(apiKey: string, payload: ResendEmailPayload): Promise<void> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Email provider responded with HTTP ${response.status}: ${errText.slice(0, 200)}`);
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  // X-Robots-Tag HTTP header strictly for /nakotnes-restarts while not public
  app.use((req, res, next) => {
    const reqPath = req.path.toLowerCase();
    if (
      !IS_YOUTH_PUBLIC &&
      (reqPath === '/nakotnes-restarts' || reqPath.startsWith('/nakotnes-restarts/'))
    ) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  // POST /api/nakotnes-restarts/apply
  app.post('/api/nakotnes-restarts/apply', async (req, res) => {
    pruneOldEntries();

    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_PAYLOAD',
        message: 'Nederīgs pieprasījuma formāts.',
      });
      return;
    }

    // Honeypot check — silently ignore automated bots filling hidden field
    if (typeof body.website === 'string' && body.website.trim() !== '') {
      res.status(400).json({
        ok: false,
        code: 'SPAM_REJECTED',
        message: 'Pieteikumu neizdevās apstrādāt. Lūdzu, mēģini vēlreiz.',
      });
      return;
    }

    // Rate limiting by IP
    const clientIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : req.ip) || 'unknown';
    const attempts = ipAttempts.get(clientIp) || [];
    if (attempts.length >= MAX_ATTEMPTS_PER_IP) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        message: 'Pārāk daudz mēģinājumu īsā laikā. Lūdzu, uzgaidi dažas minūtes un mēģini vēlreiz.',
      });
      return;
    }
    attempts.push(Date.now());
    ipAttempts.set(clientIp, attempts);

    // Server-side validation (shared rules with client)
    const validation = validateYouthApplication(body as Record<string, unknown>);
    if (!validation.valid || !validation.sanitized) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Lūdzu, pārbaudi atzīmētos laukus un mēģini vēlreiz.',
        errors: validation.errors,
      });
      return;
    }

    const data = validation.sanitized;

    // Duplicate submission protection (same email + motivation within 60s)
    const submissionHash = crypto
      .createHash('sha256')
      .update(`${data.email}|${data.firstName}|${data.lastName}|${data.motivation}`)
      .digest('hex');

    if (recentSubmissionHashes.has(submissionHash)) {
      res.status(409).json({
        ok: false,
        code: 'DUPLICATE_SUBMISSION',
        message: 'Šis pieteikums jau tikko tika iesniegts. Lūdzu, uzgaidi mirkli pirms atkārtotas nosūtīšanas.',
      });
      return;
    }

    // Check required server-side email configuration — NEVER fake delivery
    const recipientEmail = (
      process.env.NAKOTNES_RESTARTS_RECIPIENT_EMAIL || 'latvijasrestarts@gmail.com'
    ).trim();
    const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
    const emailFrom = (process.env.EMAIL_FROM || '').trim();

    const missingConfig: string[] = [];
    if (!recipientEmail || !isValidEmailAddress(recipientEmail)) {
      missingConfig.push('NAKOTNES_RESTARTS_RECIPIENT_EMAIL');
    }
    if (!resendApiKey) {
      missingConfig.push('RESEND_API_KEY');
    }
    if (!emailFrom) {
      missingConfig.push('EMAIL_FROM');
    }

    if (missingConfig.length > 0) {
      res.status(503).json({
        ok: false,
        code: 'EMAIL_NOT_CONFIGURED',
        missingConfig,
        message:
          'Forma ir veiksmīgi validēta, taču pieteikumu nosūtīšana e-pastā vēl nav aktivizēta. Serverī jānorāda saņēmēja e-pasta adrese (NAKOTNES_RESTARTS_RECIPIENT_EMAIL) un e-pasta pakalpojuma piekļuves dati (RESEND_API_KEY, EMAIL_FROM).',
      });
      return;
    }

    const submittedAt = new Date().toISOString();
    const safeFirst = escapeHtml(data.firstName);
    const safeLast = escapeHtml(data.lastName);
    const safeAge = escapeHtml(String(data.age));
    const safePhone = escapeHtml(data.phone);
    const safeEmail = escapeHtml(data.email);
    const safeMotivation = escapeHtml(data.motivation).replace(/\n/g, '<br />');

    const teamText = [
      'Jauns pieteikums — Nākotnes restarts',
      '------------------------------------',
      `Vārds: ${data.firstName}`,
      `Uzvārds: ${data.lastName}`,
      `Vecums: ${data.age}`,
      `Tālrunis: ${data.phone}`,
      `E-pasts: ${data.email}`,
      `Intereses / motivācija:\n${data.motivation}`,
      `Piekrišana datu apstrādei: Apstiprināta (piekrītu)`,
      `Projekta atzīme: ${data.projectTag}`,
      `Iesniegts: ${submittedAt}`,
    ].join('\n');

    const teamHtml = `
      <div style="font-family: Arial, sans-serif; color: #18181b; max-width: 600px;">
        <h2 style="color: #9E1B32; margin-bottom: 16px;">Jauns pieteikums — Nākotnes restarts</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 8px 0; font-weight: bold; width: 180px;">Vārds:</td><td style="padding: 8px 0;">${safeFirst}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">Uzvārds:</td><td style="padding: 8px 0;">${safeLast}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">Vecums:</td><td style="padding: 8px 0;">${safeAge}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">Tālrunis:</td><td style="padding: 8px 0;">${safePhone}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">E-pasts:</td><td style="padding: 8px 0;">${safeEmail}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold; vertical-align: top;">Intereses / motivācija:</td><td style="padding: 8px 0;">${safeMotivation}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">Piekrišana datu apstrādei:</td><td style="padding: 8px 0;">Apstiprināta</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">Projekta atzīme:</td><td style="padding: 8px 0;">${escapeHtml(data.projectTag)}</td></tr>
        </table>
        <p style="margin-top: 20px; font-size: 12px; color: #71717a;">Iesniegts: ${escapeHtml(submittedAt)}</p>
      </div>
    `;

    const applicantText = [
      `Sveiki, ${data.firstName}!`,
      '',
      'Paldies! Tavs pieteikums ir veiksmīgi saņemts. Ar tevi sazināsimies!',
      '',
      'Jauniešu organizācija “Nākotnes restarts”',
      '(biedrības “Latvijas restarts” paspārnē)',
    ].join('\n');

    const applicantHtml = `
      <div style="font-family: Arial, sans-serif; color: #18181b; max-width: 600px;">
        <h2 style="color: #9E1B32; margin-bottom: 12px;">Nākotnes restarts</h2>
        <p style="font-size: 16px; line-height: 1.5;">Sveiki, ${safeFirst}!</p>
        <p style="font-size: 16px; line-height: 1.5;">Paldies! Tavs pieteikums ir veiksmīgi saņemts. Ar tevi sazināsimies!</p>
        <p style="margin-top: 24px; font-size: 13px; color: #52525b;">Jauniešu organizācija “Nākotnes restarts”<br />Biedrības “Latvijas restarts” paspārnē</p>
      </div>
    `;

    try {
      // 1. Send application to team recipient email
      await sendEmailViaResend(resendApiKey, {
        from: emailFrom,
        to: [recipientEmail],
        reply_to: data.email,
        subject: 'Jauns pieteikums — Nākotnes restarts',
        html: teamHtml,
        text: teamText,
      });

      // 2. Send confirmation email to applicant
      await sendEmailViaResend(resendApiKey, {
        from: emailFrom,
        to: [data.email],
        subject: 'Pieteikums saņemts — Nākotnes restarts',
        html: applicantHtml,
        text: applicantText,
      });

      // 3. Modular CRM extension point (currently inactive)
      await forwardToCrmHook({
        projectTag: 'Nākotnes restarts',
        submittedAt,
        application: data,
      });

      recentSubmissionHashes.set(submissionHash, Date.now());

      res.status(200).json({
        ok: true,
        message: 'Paldies! Tavs pieteikums ir veiksmīgi saņemts. Ar tevi sazināsimies!',
      });
    } catch (error) {
      console.error('Failed to send Nakotnes Restarts application email:', error);
      res.status(502).json({
        ok: false,
        code: 'EMAIL_SEND_FAILED',
        message:
          'Neizdevās nosūtīt pieteikuma e-pastu. Lūdzu, pārbaudi servera e-pasta konfigurāciju un mēģini vēlreiz.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (fs.existsSync(indexHtml)) {
        const reqPath = req.path.toLowerCase();
        if (
          !IS_YOUTH_PUBLIC &&
          (reqPath === '/nakotnes-restarts' || reqPath.startsWith('/nakotnes-restarts/'))
        ) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
