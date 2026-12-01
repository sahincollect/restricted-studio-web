import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SupportThreadMessageSchema,
  validateAvatarInput,
} from '../lib/validation.ts';
import {
  DELIVERY_SLA_NOTICE_TR,
  generateOrderReferenceCode,
  generateSupportReferenceCode,
  isSupportThread,
} from '../lib/orders-pure.ts';
import {
  createTelegramAdminBindUrl,
  createTelegramCustomerBindUrl,
  verifyTelegramStartToken,
} from '../lib/telegram-tokens.ts';
import {
  isGenericOrPollutedCustomerName,
  resolveCustomerDisplayName,
} from '../lib/account-pure.ts';

test('validateAvatarInput enforces presets, HTTPS URLs, magic bytes, and size limits', () => {
  assert.deepEqual(validateAvatarInput('preset:Ember'), { ok: true, value: 'preset:ember' });
  assert.deepEqual(validateAvatarInput('https://cdn.example.com/avatar.png'), {
    ok: true,
    value: 'https://cdn.example.com/avatar.png',
  });

  assert.equal(validateAvatarInput('http://cdn.example.com/avatar.png').ok, false);
  assert.equal(validateAvatarInput('https://127.0.0.1/avatar.png').ok, false);
  assert.equal(
    validateAvatarInput('data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+').ok,
    false
  );

  // Spoofed HTML disguised as PNG header
  const fakePng = Buffer.from('<script>alert(1)</script>').toString('base64');
  assert.equal(validateAvatarInput(`data:image/png;base64,${fakePng}`).ok, false);

  // Genuine PNG magic header (>= 12 bytes)
  const validPngHeader = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48,
  ]).toString('base64');
  assert.equal(validateAvatarInput(`data:image/png;base64,${validPngHeader}`).ok, true);

  // Oversized PNG > 262,144 bytes
  const bigBuf = Buffer.alloc(270_000, 0);
  bigBuf[0] = 0x89;
  bigBuf[1] = 0x50;
  bigBuf[2] = 0x4e;
  bigBuf[3] = 0x47;
  assert.equal(validateAvatarInput(`data:image/png;base64,${bigBuf.toString('base64')}`).ok, false);
});

test('generateOrderReferenceCode emits valid unique references and SLA notice includes 2h / 6-24h', () => {
  const a = generateOrderReferenceCode();
  const b = generateOrderReferenceCode();
  assert.match(a, /^RS-ORD-\d{6}-[A-F0-9]{6}$/);
  assert.match(b, /^RS-ORD-\d{6}-[A-F0-9]{6}$/);
  assert.notEqual(a, b);
  assert.ok(DELIVERY_SLA_NOTICE_TR.includes('2 saat'));
  assert.ok(DELIVERY_SLA_NOTICE_TR.includes('6 ila 24 saat'));
});

test('Telegram start token links stay within 64 chars, verify HMAC, and reject tampering/expiry', () => {
  const prevTok = process.env.TELEGRAM_BOT_TOKEN;
  const prevUser = process.env.TELEGRAM_BOT_USERNAME;
  const prevSecret = process.env.TELEGRAM_WEBHOOK_SECRET;

  process.env.TELEGRAM_BOT_TOKEN = '9173303927:AAG_TEST_TOKEN_SECRET_VALUE';
  process.env.TELEGRAM_BOT_USERNAME = 'restrictedstudio_bot';
  process.env.TELEGRAM_WEBHOOK_SECRET = 'telegram-test-signing-key-987654321';

  const uid = 'a1b2c3d4-e5f6-4789-8abc-1234567890ef';
  const custUrl = createTelegramCustomerBindUrl(uid, 600);
  assert.ok(custUrl);
  const custToken = new URL(custUrl).searchParams.get('start');
  assert.ok(custToken && custToken.length <= 64);
  assert.deepEqual(verifyTelegramStartToken(custToken), { role: 'customer', userId: uid });

  const tampered = custToken.slice(0, -1) + (custToken.endsWith('0') ? '1' : '0');
  assert.equal(verifyTelegramStartToken(tampered), null);

  const expiredNow = Math.floor(Date.now() / 1000) + 1200;
  assert.equal(verifyTelegramStartToken(custToken, expiredNow), null);

  const adminUrl = createTelegramAdminBindUrl(600);
  assert.ok(adminUrl);
  const adminToken = new URL(adminUrl).searchParams.get('start');
  assert.ok(adminToken && adminToken.length <= 64);
  assert.deepEqual(verifyTelegramStartToken(adminToken), { role: 'admin' });

  if (prevTok === undefined) delete process.env.TELEGRAM_BOT_TOKEN;
  else process.env.TELEGRAM_BOT_TOKEN = prevTok;
  if (prevUser === undefined) delete process.env.TELEGRAM_BOT_USERNAME;
  else process.env.TELEGRAM_BOT_USERNAME = prevUser;
  if (prevSecret === undefined) delete process.env.TELEGRAM_WEBHOOK_SECRET;
  else process.env.TELEGRAM_WEBHOOK_SECRET = prevSecret;
});

test('resolveCustomerDisplayName recovers real customer identity over polluted Restricted autofill or generic fallbacks', () => {
  assert.equal(
    isGenericOrPollutedCustomerName('RESTRICTED', 'ahmet@gmail.com'),
    true
  );
  assert.equal(
    isGenericOrPollutedCustomerName('Restricted', 'restricted@kullanici.restrictedstudio.shop'),
    false
  );

  assert.equal(
    resolveCustomerDisplayName({
      profileDisplayName: 'RESTRICTED',
      userMetadata: { full_name: 'Ahmet Yılmaz', username: 'ahmety' },
      email: 'ahmet@gmail.com',
    }),
    'Ahmet Yılmaz'
  );

  assert.equal(
    resolveCustomerDisplayName({
      profileDisplayName: 'Kayıtlı Kullanıcı',
      userMetadata: { custom_claims: { global_name: 'EmreDev' }, full_name: 'emre#0' },
      email: 'emre@example.com',
    }),
    'Kayıtlı Kullanıcı'
  );

  assert.equal(
    resolveCustomerDisplayName({
      profileDisplayName: null,
      userMetadata: { custom_claims: { global_name: 'DiscordUserTR' } },
      sessionName: 'Müşteri',
      email: 'user@outlook.com',
    }),
    'DiscordUserTR'
  );

  assert.equal(
    isGenericOrPollutedCustomerName('RESTRICTED', ''),
    true
  );
  assert.equal(
    resolveCustomerDisplayName({
      profileDisplayName: 'Restricted',
      userMetadata: { name: 'RealDiscordName' },
      email: '',
    }),
    'RealDiscordName'
  );
  assert.equal(
    resolveCustomerDisplayName({
      profileDisplayName: 'Restricted',
      userMetadata: null,
      sessionName: 'Restricted',
      email: 'misafir-88af12@anon.restrictedstudio.shop',
    }),
    'misafir-88af12'
  );
});

test('direct support messaging reference codes and schema validation work cleanly', () => {
  const refA = generateSupportReferenceCode();
  const refB = generateSupportReferenceCode();
  assert.match(refA, /^RS-MSG-\d{6}-[A-F0-9]{6}$/);
  assert.notEqual(refA, refB);

  assert.equal(
    isSupportThread({
      referenceCode: refA,
      source: 'support',
      paymentProvider: 'direct',
    }),
    true
  );
  assert.equal(
    isSupportThread({
      referenceCode: 'RS-ORD-261119-ABCDEF',
      source: 'catalog',
      paymentProvider: 'itemsatis',
    }),
    false
  );

  assert.equal(
    SupportThreadMessageSchema.safeParse({
      topic: 'Kurulum & Teknik Destek',
      body: 'Merhaba, kurulum hakkında destek istiyorum.',
    }).success,
    true
  );
  assert.equal(
    SupportThreadMessageSchema.safeParse({
      referenceCode: refA,
      body: 'Ek bilgi paylaşıyorum.',
    }).success,
    true
  );
  assert.equal(
    SupportThreadMessageSchema.safeParse({
      referenceCode: '../bad',
      body: 'test',
    }).success,
    false
  );
  assert.equal(
    SupportThreadMessageSchema.safeParse({
      topic: 'Test',
      body: '   ',
    }).success,
    false
  );
});
