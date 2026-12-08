#!/usr/bin/env node
// Script para gerar chave aleatória para INCIDENT_VIEWER_SECRET
// Uso: node scripts/gen-secret.js

const crypto = require("node:crypto");

const LENGTH = 16;

// Caracteres seguros: alfanuméricos, sem caracteres ambíguos (0, O, 1, l, I)
const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

let secret = "";
for (let i = 0; i < LENGTH; i++) {
  secret += CHARS[crypto.randomInt(0, CHARS.length)];
}

console.log("INCIDENT_VIEWER_SECRET=" + secret);
console.log("");
console.log("Copie o valor acima para:");
console.log("  - .env.local (desenvolvimento)");
console.log("  - Environment Variables da Vercel (produção)");
