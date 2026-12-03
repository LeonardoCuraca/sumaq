// Sincroniza únicamente las credenciales de Mercado Pago y URL oficial en la tabla gateway_config (sin tocar productos/stock).
import { neon } from '@neondatabase/serverless';
import { loadEnv, getDatabaseUrl } from './env.mjs';

loadEnv();

const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
const publicKey = process.env.MERCADOPAGO_PUBLIC_KEY?.trim() || null;
const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET?.trim() || null;
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.sumaqimportaciones.com').trim();

if (!accessToken) {
  console.error('Falta MERCADOPAGO_ACCESS_TOKEN en .env.local');
  process.exit(1);
}

const sql = neon(getDatabaseUrl());

await sql`
  INSERT INTO gateway_config (provider, access_token, public_key, webhook_secret, site_url, updated_at)
  VALUES ('mercadopago', ${accessToken}, ${publicKey}, ${webhookSecret}, ${siteUrl}, NOW())
  ON CONFLICT (provider) DO UPDATE SET
    access_token = EXCLUDED.access_token,
    public_key = EXCLUDED.public_key,
    webhook_secret = EXCLUDED.webhook_secret,
    site_url = EXCLUDED.site_url,
    updated_at = NOW()`;

const [row] = await sql`
  SELECT
    provider,
    left(access_token, 16) AS token_prefix,
    left(public_key, 16) AS pk_prefix,
    left(webhook_secret, 12) AS secret_prefix,
    site_url,
    updated_at
  FROM gateway_config
  WHERE provider = 'mercadopago'`;

console.log('Credenciales de Mercado Pago sincronizadas en Neon:', row);
