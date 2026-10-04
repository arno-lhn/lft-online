// No native mail transport: PHP mail() is disabled before loading the endpoint.
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const [php, endpoint] = process.argv.slice(2);
assert(php && endpoint, 'Usage: node test-contact-mail.mjs PHP_EXECUTABLE CONTACT_PHP');
const source = readFileSync(endpoint);
assert.equal(new TextDecoder('utf-8', { fatal: true }).decode(source).includes('\uFFFD'), false);
assert.notEqual(source.subarray(0, 3).toString('hex'), 'efbbbf');
const temp = mkdtempSync(join(tmpdir(), 'lft-mime-neutral-'));
const harness = join(temp, 'harness.php');
writeFileSync(harness, `<?php
if (function_exists('mail')) { throw new RuntimeException('Native mail must be disabled'); }
else {
  function mail($to, $subject, $body, $headers, ...$extra): bool {
    file_put_contents(getenv('LFT_CAPTURE'), json_encode(compact('to', 'subject', 'body', 'headers', 'extra')));
    return getenv('LFT_MAIL_OK') === '1';
  }
}
$_SERVER['REQUEST_METHOD'] = getenv('LFT_METHOD');
$_POST = json_decode(getenv('LFT_POST'), true);
register_shutdown_function(function () { fwrite(STDERR, 'STATUS=' . http_response_code()); });
require getenv('LFT_ENDPOINT');
`);
let cases = 0;
const ids = new Set();
const subjects = {
  contribution: '[LFT] Proposition de contenu pédagogique',
  follow: '[LFT] Inscription au suivi de l’association',
  project: '[LFT] Nouveau projet',
  partnership: '[LFT] Demande de partenariat',
};
const samples = {
  contribution: { contribution_email: 'visitor@example.invalid', content_subject: 'Éducation à l’IA', contribution_message: 'Élève, cœur, français, città, naïve 😊\nDeuxième ligne' },
  follow: { follow_email: 'visitor@example.invalid', follow_consent: 'yes' },
  project: { project_first_name: 'Élodie', project_last_name: 'François', project_email: 'visitor@example.invalid', project_phone: '0000000000', project_profile: 'individual', project_need: 'occasional', project_description: 'Éducation à l’IA, città 😊' },
  partnership: { partnership_first_name: 'Élodie', partnership_last_name: 'François', partnership_email: 'visitor@example.invalid', partnership_message: 'Coopération pédagogique, città 😊' },
};
function run(post, ok = true, method = 'POST') {
  const capture = join(temp, `capture-${cases++}.json`);
  const result = spawnSync(php, ['-d', 'disable_functions=mail', '-d', 'display_errors=0', harness], {
    encoding: 'utf8', windowsHide: true,
    env: { ...process.env, LFT_CAPTURE: capture, LFT_ENDPOINT: resolve(endpoint), LFT_POST: JSON.stringify(post), LFT_MAIL_OK: ok ? '1' : '0', LFT_METHOD: method },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stderr, /^STATUS=\d+$/);
  return { status: Number(result.stderr.slice(7)), payload: JSON.parse(result.stdout), mail: existsSync(capture) ? JSON.parse(readFileSync(capture, 'utf8')) : null };
}
function verifyMail(mail, type, fields) {
  assert.equal(mail.to, 'info@formation-pour-tous.fr');
  assert.deepEqual(mail.extra, []); // No envelope override.
  assert.match(mail.subject, /^[\x20-\x7e\r\n]+$/);
  const decodedSubject = mail.subject.replace(/\?=\r\n[ \t]+(?==\?)/g, '?=').replace(/=\?UTF-8\?B\?([^?]+)\?=/gi, (_, value) => Buffer.from(value, 'base64').toString('utf8'));
  assert.equal(decodedSubject, subjects[type]);
  for (const word of mail.subject.matchAll(/=\?[^?]+\?[BQ]\?[^?]+\?=/gi)) assert(word[0].length <= 75);
  const headers = Object.fromEntries(mail.headers.split('\r\n').map(line => { const i = line.indexOf(':'); return [line.slice(0, i).toLowerCase(), line.slice(i + 1).trim()]; }));
  assert.equal(headers.from, 'La Formation pour tous <no-reply@formation-pour-tous.fr>');
  assert.equal(headers['reply-to'], 'visitor@example.invalid');
  assert.equal(headers['content-type'], 'text/plain; charset=UTF-8');
  assert.equal(headers['content-transfer-encoding'], 'base64');
  assert.equal(headers['mime-version'], '1.0');
  assert(!Number.isNaN(Date.parse(headers.date)));
  assert.match(headers['message-id'], /^<[a-f0-9]{32}@formation-pour-tous\.fr>$/);
  assert(!ids.has(headers['message-id']), 'Message-ID must be unique');
  ids.add(headers['message-id']);
  assert(!('return-path' in headers));
  assert.equal(Object.keys(headers).length, 7);
  assert.match(mail.body, /^[A-Za-z0-9+/=\r\n]+$/);
  assert(mail.body.split('\r\n').every(line => line.length <= 76));
  const decoded = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.from(mail.body, 'base64'));
  for (const [key, value] of Object.entries(fields)) {
    if (/message|description|first_name|last_name|content_subject/.test(key)) assert(decoded.includes(value));
  }
  assert(!decoded.includes('Ã') && !decoded.includes('â€'));
}
try {
  for (const [type, fields] of Object.entries(samples)) {
    for (const ok of [true, false]) {
      const result = run({ contact_type: type, ...fields }, ok);
      assert.equal(result.status, ok ? 200 : 500);
      assert.equal(result.payload.ok, ok);
      verifyMail(result.mail, type, fields);
    }
    const emailKey = Object.keys(fields).find(key => key.endsWith('_email'));
    for (const suffix of ['\r\nBcc: bad@example.invalid', '\nBcc: bad@example.invalid', '\0Bcc: bad@example.invalid']) {
      const result = run({ contact_type: type, ...fields, [emailKey]: `visitor@example.invalid${suffix}` });
      assert.equal(result.status, 422);
      assert.equal(result.payload.ok, false);
      assert.equal(result.mail, null);
    }
  }
  for (const [post, method, status] of [
    [{}, 'GET', 405], [{contact_type: 'unknown'}, 'POST', 422],
    [{contact_type: 'follow', ...samples.follow, website: 'bot'}, 'POST', 400],
    [{contact_type: 'follow', ...samples.follow, follow_consent: 'no'}, 'POST', 422],
  ]) {
    const result = run(post, true, method);
    assert.equal(result.status, status);
    assert.equal(result.payload.ok, false);
    assert.equal(result.mail, null);
  }
  assert.equal(ids.size, 8);
  console.log(`${cases} cases passed; 8 MIME messages inspected; native mail disabled; no real send.`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
