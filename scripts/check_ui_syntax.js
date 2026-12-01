// Check the homepage's embedded structured data and interactive JavaScript.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const scriptTags = html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi);
const interactiveScripts = [];

for (const [, attributes, content] of scriptTags) {
  if (/\stype\s*=\s*(?:"application\/ld\+json"|'application\/ld\+json'|application\/ld\+json(?=\s|$))/i.test(attributes)) {
    JSON.parse(content);
  } else if (!/\ssrc\s*=/i.test(attributes)) {
    interactiveScripts.push(content);
  }
}

if (interactiveScripts.length !== 1 || !interactiveScripts[0].trim()) {
  throw new Error('Homepage must have exactly one inline interactive script');
}
new vm.Script(interactiveScripts[0]);

if ((html.match(/data-day="[0-6]"/g) || []).length !== 7) {
  throw new Error('Expected 7 tasks');
}
console.log('PASS: homepage structured data and JavaScript parsed, seven tasks present');
