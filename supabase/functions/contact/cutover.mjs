import {readFileSync,writeFileSync} from 'node:fs';
const ref=process.argv[2];
if (ref !== 'jgwnfbbvjepunjrxdkcf') throw Error('Unexpected project ref');
const origin='https://'+ref+'.supabase.co';
const root=new URL('../../../',import.meta.url);
const file=name=>new URL(name,root);
const read=name=>readFileSync(file(name),'utf8');
const html=read('index.html');
const js=read('app.js');
const profile=read('data.js');
const start=js.indexOf('   const result=await emailjs.sendForm');
const end=js.indexOf('   if(result?.status!==200)',start);
if(start<0 || end<start || !html.includes('connect-src https://api.emailjs.com') ||
   !js.includes('const form=$(\'form\'),cfg=d.emailjs')) throw Error('Review changed source before migration');
const data=JSON.parse(profile.trim().slice(14,-1));
delete data.emailjs;
const next=(js.slice(0,start)+`   lastAttempt=Date.now()
   const result=await fetch(contactUrl,{
    method:'POST',redirect:'error',credentials:'omit',
    headers:{'Content-Type':'application/json',apikey:'sb_publishable_vYoHa3IDGNczWd-aIEMQFA_LPmztckm'},
    body:JSON.stringify(Object.fromEntries(new FormData(form)))
   })
`+js.slice(end))
.replace("const form=$('form'),cfg=d.emailjs","const form=$('form'),contactUrl='"+origin+"/functions/v1/contact'\\nlet lastAttempt=0".replace('\\n','\n'))
.replace('if(cfg.service&&cfg.template&&cfg.publicKey){','if(form){')
.replace("   if(!window.emailjs)await loadScript('email.min.js')","   if(Date.now()-lastAttempt<10000)throw {status:429}")
.replace('The form could not load. Please try again or use Gmail.','Please try again or use Gmail.');
if(next.includes('emailjs.sendForm') || !next.includes('let lastAttempt=0'))throw Error('Migration incomplete');
writeFileSync(file('app.js'),next);
writeFileSync(file('data.js'),'const profile='+JSON.stringify(data)+';');
writeFileSync(file('index.html'),html.replace('https://api.emailjs.com',origin).replaceAll('rr-stable-12','rr-contact-server'));
