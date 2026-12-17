if (typeof profile !== 'undefined') {
const $=s=>document.querySelector(s), d=profile, root=document.documentElement
function add(parent,tag,value='',cls=''){
 const e=document.createElement(tag);e.textContent=value;e.className=cls;parent.append(e);return e
}
function link(parent,label,url){
 if(!/^(https?:\/\/|mailto:|tel:)/i.test(url))return
 const a=add(parent,'a',label+'','outline');a.href=url;a.target='_blank';a.rel='noopener'
}
try{root.classList.toggle('dark',localStorage.theme==='dark')}catch{}
const themeButton=$('#theme')
function syncTheme(){
 themeButton.setAttribute('aria-label',root.classList.contains('dark')?'Switch to light mode':'Switch to dark mode')
}
syncTheme()
themeButton.onclick=()=>{
 const dark=root.classList.toggle('dark')
 syncTheme()
 try{localStorage.theme=dark?'dark':'light'}catch{}
}

const menu=$('#menu'),nav=$('nav')
function setMenu(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
 if(open)nav.querySelector('a').focus({preventScroll:true})
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'))
nav.onclick=()=>setMenu(false)
document.addEventListener('click',event=>{
 if(!nav.contains(event.target)&&!menu.contains(event.target))setMenu(false)
})
document.addEventListener('focusin',event=>{
 if(!event.target.closest('header'))setMenu(false)
})
addEventListener('keydown',event=>{
 if(event.key==='Escape'&&nav.classList.contains('open')){
  setMenu(false)
  menu.focus()
 }
})
addEventListener('resize',()=>{if(innerWidth>800)setMenu(false)})

const sections=document.querySelectorAll('main section')
const navLinks=nav.querySelectorAll('a')
let activeHash
function highlightSection(){
 let hash='#home'
 for(const section of sections){
  if(!section.hidden&&section.getBoundingClientRect().top<innerHeight*.45)hash='#'+section.id
 }
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)hash='#contact'
 if(hash===activeHash)return
 activeHash=hash
 for(const link of navLinks){
  const active=link.hash===hash
  link.classList.toggle('active',active)
  if(active)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 }
}
addEventListener('scroll',highlightSection,{passive:true})
addEventListener('resize',highlightSection)
addEventListener('load',highlightSection)
if(d.name)$('#name').textContent=d.name
if(d.title)$('#label').textContent=d.title
if(d.summary)$('#summary').textContent=d.intro||d.summary
if(d.portrait){
 const photo=new Image()
 photo.className='portrait';photo.alt=d.name;photo.fetchPriority='high'
 $('.identity').prepend(photo)
 photo.src=d.portrait
}
for(const work of d.showcase||[]){
 $('#showcase').hidden=false
 const card=add($('#gallery'),'article','','campaign')
 card.setAttribute('aria-label',work.title)
 card.setAttribute('aria-roledescription','carousel')
 add(card,'small',work.kind)
 add(card,'h3',work.title)
 const stage=add(card,'div','','stage')
 const controls=add(card,'div','','pager')
 controls.hidden=work.slides.length<2
 const prev=add(controls,'button','←'), status=add(controls,'output'), next=add(controls,'button','→')
 prev.setAttribute('aria-label','Previous slide in '+work.title)
 next.setAttribute('aria-label','Next slide in '+work.title)
 add(card,'p',work.description)
 let pos=0,start,near
 function display(delta){
  pos=(pos+delta+work.slides.length)%work.slides.length
  const item=work.slides[pos]
  near?.disconnect()
  stage.querySelector('video')?.pause()
  stage.replaceChildren()
  if(item.video){
   const video=add(stage,'video')
   video.controls=true;video.playsInline=true;video.preload='none';
   const poster=()=>{video.poster="assets/work/photo1.webp"}
   if(delta||!window.IntersectionObserver)poster()
   else{
    near=new IntersectionObserver(([entry])=>{
     if(entry.isIntersecting){poster();near.disconnect()}
    },{rootMargin:"300px"})
    near.observe(video)
   }
   video.addEventListener('error',()=>{
    if(!stage.contains(video))return
    stage.replaceChildren()
    add(stage,'p','Video unavailable.','media-error')
    add(stage,'button','Retry video','outline').onclick=()=>{
     display(0)
     stage.querySelector('video')?.play().catch(()=>{})
    }
   },{once:true})
   video.src=item.video;video.setAttribute('aria-label',item.label)
  }else{
   const zoom=add(stage,'button','','zoom')
   const img=add(zoom,'img')
   img.onerror=()=>{
    if(!stage.contains(img))return
    stage.replaceChildren()
    add(stage,'p','Image unavailable.','media-error')
    add(stage,'button','Retry image','outline').onclick=()=>display(0)
   }
   img.loading='lazy';img.alt=item.label;img.src=item.image
   zoom.setAttribute('aria-label','Enlarge '+item.label)
   zoom.onclick=()=>{show(item.label);const big=add(detail,'img','','large');big.alt=item.label;big.src=item.image}
  }
  if(delta)stage.firstElementChild?.classList.add("slide-in")
  status.textContent=(pos+1)+' / '+work.slides.length+'  ·  '+item.label
 }
 prev.onclick=()=>display(-1)
 next.onclick=()=>display(1)
 card.onkeydown=e=>{
  if(e.target.tagName==='VIDEO'||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();display(e.key==='ArrowLeft'?-1:1)
  if(!card.contains(document.activeElement))next.focus()
 }
 stage.ontouchcancel=()=>{start=null}
 stage.ontouchstart=e=>{
  const touch=e.touches[0]
  const inControls=e.target.tagName==='VIDEO'&&touch.clientY>stage.getBoundingClientRect().bottom-72
  start=!inControls&&e.touches.length===1?touch:null
 }
 stage.ontouchend=e=>{
  if(!start)return
  const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY
  start=null
  if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.5)display(x<0?1:-1)
 }
 display(0)
}
$('#credit').textContent='© '+new Date().getFullYear()+' '+(d.name||'Portfolio preview')
const dialog=$('dialog'),detail=$('#detail')
$('#close').onclick=()=>dialog.close()
dialog.addEventListener('close',()=>{if(!dialog.open)detail.replaceChildren()})
function show(title){detail.replaceChildren();add(detail,'h3',title).id='dialog-title';dialog.showModal();dialog.scrollTop=0}
const groups=['projects','experience','internships','education','certifications','achievements']
const heading=k=>k==='internships'?'Internships and training':k==='certifications'?'Certifications and competitions':k==='achievements'?'School sports and leadership':k[0].toUpperCase()+k.slice(1)
function references(parent,item){
 if(!Object.keys(item.links||{}).length)return
 const row=add(parent,'div','','actions')
 for(const [label,url] of Object.entries(item.links||{}))link(row,label,url)
}
if(!d.projects.length)add($('#cards'),'p','Project previews will appear here once you add your work.')
for(const item of d.projects){
 const a=add($('#cards'),'article')
 if(item.image){const img=add(a,'img');img.alt=item.name;img.loading='lazy';img.src=item.image}else add(a,'div','','cover')
 if(item.tools){
  const meta=add(a,'small')
  if(item.status)add(meta,'span',item.status,'project-state')
  meta.append(item.tools)
 }
 const title=add(a,'h3')
 if(item.url&&/^https:\/\//i.test(item.url)){
  a.id='portfolio-project'
  a.tabIndex=-1
  const live=add(title,'a',item.name)
  live.href=item.url
  live.target='_blank'
  live.rel='noopener noreferrer'
  live.title='Open live portfolio in a new tab'
 }else title.textContent=item.name
 add(a,'p',item.description)
 if(item.details) add(a,'button','View details','outline').onclick=()=>{show(item.name);add(detail,'p',item.details||item.description);if(item.tools)add(detail,'p',item.tools);references(detail,item)}
 references(a,item)
}
const bio=$('#bio')
add(bio,'p',d.about||d.summary||'Profile details pending.')
if(d.interests)add(bio,'p',d.interests)
if(d.creative){add(bio,'h3','Creative interests');add(bio,'p',d.creative)}
if(d.skills.length){
 add(bio,'h3','Skills and tools')
 const list=add(bio,'dl','','skills')
 for(const skill of d.skills){
  add(list,'dt',skill.category)
  add(list,'dd',skill.description)
 }
}
for(const key of groups.slice(1))if(d[key].length){
 const block=add(bio,'article','',key);add(block,'h3',heading(key))
 for(const item of d[key]){add(block,'strong',item.name);add(block,'p',item.description);references(block,item)
 if(item.certificate){
 const a=add(block,'a','View certificate (PDF)','outline')
 a.href='assets/certificates/'+item.certificate+'.pdf'
 a.setAttribute('aria-label','View certificate (PDF) for '+item.name);a.target='_blank';a.rel='noopener';a.style.display='inline-block';a.style.marginBottom='24px'
 }}
}
const contactInfo=document.createElement('div')
$('#links').before(contactInfo)
if(d.location)add(contactInfo,'strong',d.location)
if(d.languages?.length)add(contactInfo,'p','Languages: '+d.languages.join(' and '))
if(d.availability)add(contactInfo,'p',d.availability)
if(/^https:\/\/www\.linkedin\.com\/in\//i.test(d.links.LinkedIn)){
 for(const parent of [$('.intro .actions'),$('#links')]){
  const linkedin=add(parent,'a','','outline linkedin')
  linkedin.href=d.links.LinkedIn
  linkedin.target='_blank'
  linkedin.rel='noopener noreferrer'
  linkedin.title='Rahul Raushan on LinkedIn'
  linkedin.setAttribute('aria-label','LinkedIn (opens in a new tab)')
  linkedin.innerHTML='<svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24"><rect width="24" height="24" rx="4" fill="#0a66c2"/><circle cx="5.4" cy="5.6" r="1.9" fill="white"/><path fill="white" d="M3.75 9h3.3v11h-3.3zM9.3 9h3.2v1.5h.05c.45-.86 1.55-1.8 3.25-1.8 3.5 0 4.2 2.24 4.2 5.2V20h-3.35v-5.4c0-1.28-.03-2.98-1.85-2.98-1.86 0-2.15 1.42-2.15 2.88V20H9.3z"/></svg>'
 }
}
if(d.email){
 const gmail=add($('#links'),'a','','outline gmail')
 gmail.href='mailto:'+d.email
 gmail.title='Email '+d.email
 gmail.setAttribute('aria-label',gmail.title)
 gmail.innerHTML=`<svg width="26" height="22" viewBox="0 0 24 20" aria-hidden="true">
  <path fill="#4285f4" d="M0 3h4.5v16H2a2 2 0 0 1-2-2Z"/>
  <path fill="#34a853" d="M19.5 3H24v14a2 2 0 0 1-2 2h-2.5Z"/>
  <path fill="#ea4335" d="M4.5 2 12 7.6 19.5 2v6L12 13.6 4.5 8Z"/>
  <path fill="#c5221f" d="M0 4.6V3.8A2.8 2.8 0 0 1 4.5 2v6Z"/>
  <path fill="#fbbc04" d="M24 4.6v-.8A2.8 2.8 0 0 0 19.5 2v6Z"/>
 </svg>`
 const copy=add($('#links'),'button','Copy email','outline')
 const address=add($('#links'),'input','','manual-copy')
 address.value=d.email
 address.readOnly=true
 address.setAttribute('aria-label','Email address to copy')
 address.hidden=true
 let reset
 copy.onclick=async()=>{
  clearTimeout(reset)
  try{
   await navigator.clipboard.writeText(d.email)
   address.hidden=true
   copy.textContent='Copied'
  }catch{
   address.hidden=false
   address.focus()
   address.select()
   copy.textContent='Copy manually'
  }
  reset=setTimeout(()=>{copy.textContent='Copy email'},2200)
 }
 $('#direct').remove()
}else if(!Object.keys(d.links).length)add($('#links'),'p','Contact details pending.')
const scripts=new Map()
async function bounded(task,delay){
 let timer
 try{
  return await Promise.race([task,new Promise((_,reject)=>{
   timer=setTimeout(()=>reject(new Error('Request timed out. Please try again.')),delay)
  })])
 }finally{clearTimeout(timer)}
}
function loadScript(src){
 if(!scripts.has(src)){
  scripts.set(src,new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src=src
   const timer=setTimeout(()=>script.onerror(),12000)
   script.onload=()=>{clearTimeout(timer);resolve()}
   script.onerror=()=>{
    clearTimeout(timer)
    scripts.delete(src)
    script.remove()
    reject(new Error('Download unavailable. Check your connection and try again.'))
   }
   document.head.append(script)
  }))
 }
 return scripts.get(src)
}
const form=$('form'),cfg=d.emailjs
if(cfg.service&&cfg.template&&cfg.publicKey){
 form.hidden=false
 const send=form.querySelector('button'),notice=form.querySelector('output')
 form.oninput=e=>{e.target.setCustomValidity('');notice.value=''}
 form.onsubmit=async e=>{
  e.preventDefault()
  if(send.disabled||form.elements.website.value)return
  if(!form.reportValidity())return
  for(const field of form.querySelectorAll('[required]')){
   field.value=field.value.trim()
   if(!field.value){field.setCustomValidity('Please fill out this field.');field.reportValidity();return}
  }
  send.disabled=true
  const fields=form.querySelectorAll('[required]')
  fields.forEach(field=>field.readOnly=true)
  notice.value='Sending…'
  try{
   if(!navigator.onLine)throw new Error('Offline')
   if(!window.emailjs)await loadScript('email.min.js')
   await bounded(emailjs.sendForm(cfg.service,cfg.template,form,{publicKey:cfg.publicKey,blockHeadless:true,limitRate:{throttle:10000}}),20000)
   form.reset()
   notice.value='Message sent. Thank you!'
  }catch(error){
   notice.value=!navigator.onLine?'You are offline. Reconnect and try again.':error?.status===429?'Please wait 10 seconds before trying again.':'Could not confirm sending. Please use the email link above.'
  }finally{
   fields.forEach(field=>field.readOnly=false)
   send.disabled=false
  }
 }
}
// Both views use the same sections, links and short descriptions.
function renderResume(line,section,size,gap=()=>{}){
 function urls(item){for(const [label,url] of Object.entries(item.links||{}))if(/^https?:/.test(url))line(label+' - '+url,9,false,url)}
 line(d.name,21,true);line(d.title,13);line([d.location,d.languages?.join(' and ')].filter(Boolean).join(' | '));line(d.email,size,false,'mailto:'+d.email);urls(d)
 if(d.summary){section('Summary');line(d.summary)}
 if(d.skills.length){section('Skills');for(const s of d.skills)line(s.category+' - '+s.description)}
 for(const key of ['education','projects','experience','internships','certifications','achievements']){
 const items=d[key].filter(i=>i.resume!==false);if(items.length)section(heading(key))
 for(const item of items){
 if(['internships','certifications','achievements'].includes(key)){
  line(item.name+' - '+(item.short||item.description));urls(item);continue
 }
 if(item.url)line(item.name+' - '+item.url,size,true,item.url);else line(item.name,size,true);line(item.short||item.description);line(item.tools);urls(item);gap()}
 }
}

function resume(){
 show('Resume')
 const toolbar=add(detail,'div','','resume-tools')
 const download=add(toolbar,'button','Download PDF ↓','solid')
 const feedback=add(toolbar,'output')
 feedback.setAttribute('role','status')
 const page=add(detail,'div','','resume-sheet')
 page.tabIndex=0;page.setAttribute('role','region');page.setAttribute('aria-label','Resume content')
 function text(value,size,bold,url){
  if(!value)return
  const node=add(page,bold?'strong':'p')
  if(size===21)node.className='resume-name'
  if(url&&/^(https:\/\/|mailto:)/i.test(url)){
   const anchor=add(node,'a',value.split(' - https://')[0])
   anchor.href=url
   anchor.target='_blank'
   anchor.rel='noopener noreferrer'
  }else node.textContent=value
 }
 renderResume(text,title=>add(page,'h4',title),11)
 download.onclick=async()=>{
  download.disabled=true
  feedback.value='Preparing PDF…'
  try{
   if(!window.jspdf)await loadScript('jspdf.umd.min.js')
   if(!dialog.open||!toolbar.isConnected)return
   makePDF().save(d.name.replace(/\s+/g,'_')+'_Resume.pdf')
   feedback.value=''
  }catch{
   feedback.value='Cannot generate the PDF right now. '
   const backup=add(feedback,'a','Open saved PDF')
   backup.href='assets/Rahul-Raushan.pdf'
   backup.target='_blank'
   backup.rel='noopener'
  }finally{
   download.disabled=false
  }
 }
}
document.querySelectorAll('.resume').forEach(b=>b.onclick=resume)
function makePDF(){
 for(const size of [11,10,9]){
 const pdf=new jspdf.jsPDF({unit:'pt',format:'a4'});let y=46
 function line(value,n=size,bold=false,url){
 if(!value)return
 if(/[^\x20-\x7e\n]/.test(value))throw Error('Use English ASCII resume text or embed a matching font first.')
 pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(n);pdf.setTextColor(url?'#2347cb':'#151620')
 for(const t of pdf.splitTextToSize(value,510)){if(url)pdf.textWithLink(t,42,y,{url});else pdf.text(t,42,y);y+=n*1.36}
 }
 function section(title){y+=14;line(title.toUpperCase(),size+1,true)}
 renderResume(line,section,size,()=>{y+=3})
 if(y<818)return pdf
 }
 throw Error('One page exceeded. Shorten descriptions or select fewer entries.')
}
// Animate each block once. Content stays readable without JavaScript or motion.
$('#fallback').remove()
document.documentElement.classList.add('ready')
if(window.gsap && window.IntersectionObserver){
 gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', context=>{
  context.add('rise',node=>{
   const dial=node.matches('.schedule')
   const second=node.matches('.grid > :nth-child(2)') && innerWidth>800
   gsap.from(node,{opacity:0,y:dial?50:34,scale:dial?.92:.985,
    delay:dial?.12:second?.09:0,duration:dial?1.1:.86,ease:'power2.out',
    clearProps:'opacity,transform'})
  })
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue
    observer.unobserve(entry.target)
    if(!entry.target.matches(':focus-within'))context.rise(entry.target)
   }
  })
  document.querySelectorAll('.identity,#summary,.intro .actions,.schedule,section:not(#contact)>small,section:not(#contact)>h2,.grid>*,#bio>*,#contact').forEach(el=>observer.observe(el))
  return ()=>observer.disconnect()
 })
}

// A brief release animation also covers touch, keyboard and dynamic controls.
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
document.addEventListener('click',event=>{
 const control=event.target.closest('button,a')
 if(!control?.animate||reduceMotion.matches)return
 control.animate([{scale:'.93'},{scale:'1.035',offset:.65},{scale:'1'}],
  {duration:260,easing:'ease-out'})
},true)

}
