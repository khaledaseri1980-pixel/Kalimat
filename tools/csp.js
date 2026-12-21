/* run after every change to index.html: allows exactly the inline scripts that are in the file, and nothing injected */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),f=path.resolve(__dirname,'../index.html');let s=fs.readFileSync(f,'utf8');
const h=[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>"'sha256-"+crypto.createHash('sha256').update(m[1]).digest('base64')+"'");
const n=s.replace(/script-src 'self'(?: 'unsafe-inline'| 'sha256-[^']+')*/,()=>"script-src 'self' "+h.join(' '));
if(process.argv[2]==='--check'){if(n!==s){console.error('csp: run node tools/csp.js');process.exit(1)}console.log('csp ok')}else{fs.writeFileSync(f,n);console.log('csp',h.length)}
