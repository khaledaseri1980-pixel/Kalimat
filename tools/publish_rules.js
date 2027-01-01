// Publishes firestore.rules to Firebase; the owner's email comes from a secret, never from the repo
const fs = require('fs');
const { initializeApp, cert } = require('firebase-admin/app');
const { getSecurityRules } = require('firebase-admin/security-rules');

const email = (process.env.OWNER_EMAIL || '').trim();
if (!/^[^\s'"\\@]+@[^\s'"\\@]+\.[^\s'"\\@]+$/.test(email)) throw new Error('OWNER_EMAIL is missing or not a valid email');
const src = fs.readFileSync('firestore.rules', 'utf8');
if (!src.includes('OWNER_EMAIL') || !src.includes('service cloud.firestore')) throw new Error('firestore.rules looks wrong');
const rules = src.split('OWNER_EMAIL').join(email);
if (process.env.DRY_RUN) { console.log('ok (dry run)'); process.exit(0); }

initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SA)) });
getSecurityRules().releaseFirestoreRulesetFromSource(rules)
  .then(() => console.log('Rules published'))
  .catch(e => { console.error('Publish failed:', e.code || '', e.message.split(email).join('***')); process.exit(1); });
