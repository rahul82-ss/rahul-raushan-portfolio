if (typeof profile !== 'undefined') {
const $=s=>document.querySelector(s), d=profile, root=document.documentElement
function add(parent,tag,value='',cls=''){
 const e=document.createElement(tag);e.textContent=value;e.className=cls;parent.append(e);return e
}
function link(parent,label,url){
 if(!/^(https?:\/\/|mailto:|tel:)/i.test(url))return
 const a=add(parent,'a',label+'','outline');a.href=url;a.target='_blank';a.rel='noopener noreferrer'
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

const header=$('header')
const menu=$('#menu'), nav=$('#navigation')
const navLinks=Array.from(nav.querySelectorAll('a'))
const sections=navLinks.slice(1).map(link=>$(link.hash))
const mobileNav=matchMedia('(max-width:800px)')
let activeLink, headerHeight, pendingHash, scrollTimer, frame

function setMenu(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
 if(open) (activeLink||navLinks[0]).focus({preventScroll:true})
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'))
document.addEventListener('click',event=>{
 if(!menu.contains(event.target))setMenu(false)
 const anchor=event.target.closest('a[href^="#"]')
 if(!anchor||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
 const target=document.getElementById(anchor.hash.slice(1))
 if(!target)return
 pendingHash=target.closest('section')?.id||target.id
 selectLink('#'+pendingHash)
 settleScroll()
})
document.addEventListener('focusin',event=>{
 if(!header.contains(event.target))setMenu(false)
})
addEventListener('keydown',event=>{
 if(event.key==='Escape'&&nav.classList.contains('open')){
  setMenu(false)
  menu.focus()
 }
})
function positionIndicator(){
 if(mobileNav.matches||!activeLink)return
 nav.style.setProperty('--start',activeLink.offsetLeft+'px')
 nav.style.setProperty('--length',activeLink.offsetWidth+'px')
}
function selectLink(hash){
 const link=navLinks.find(a=>a.hash===hash)
 if(!link||activeLink===link)return
 activeLink?.classList.remove('active')
 activeLink?.removeAttribute('aria-current')
 activeLink=link
 link.classList.add('active')
 link.setAttribute('aria-current','location')
 positionIndicator()
}
function highlightSection(){
 frame=0
 if(pendingHash)return
 const threshold=headerHeight+Math.min(100,innerHeight*.18)
 let hash='#home'
 for(const section of sections){
  if(!section.hidden&&section.getBoundingClientRect().top<=threshold)hash='#'+section.id
 }
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)hash='#contact'
 selectLink(hash)
}
// Keep the selected destination highlighted while native smooth scrolling crosses sections.
function settleScroll(){
 clearTimeout(scrollTimer)
 scrollTimer=setTimeout(()=>{pendingHash=null;highlightSection()},170)
}
function measureNav(){
 if(!mobileNav.matches)setMenu(false)
 headerHeight=header.offsetHeight
 root.style.setProperty('--nav-height',headerHeight+'px')
 positionIndicator()
 highlightSection()
}
addEventListener('scroll',()=>{
 if(pendingHash)settleScroll()
 else if(!frame)frame=requestAnimationFrame(highlightSection)
},{passive:true})
addEventListener('resize',measureNav)
addEventListener('load',measureNav)
if(document.fonts)document.fonts.ready.then(measureNav)
if(d.name)$('#name').textContent=d.name

if(d.summary)$('#summary').textContent=d.intro||d.summary

const players=new Map()
function pauseOthers(except){
 for(const {video} of players.values())if(video!==except&&!video.paused)video.pause()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOthers()})
window.addEventListener('pagehide',()=>pauseOthers())
function floating(v){
 return document.pictureInPictureElement===v||document.fullscreenElement===v||
  v.webkitDisplayingFullscreen||v.webkitPresentationMode==='picture-in-picture'
}
function checkVisibility(v){
 if(v.paused||floating(v))return
 const r=v.getBoundingClientRect()
 const height=Math.min(innerHeight,r.bottom)-Math.max(0,r.top)
 if(height<Math.min(innerHeight,r.height)*0.2)v.pause()
}
const visibility=window.IntersectionObserver?new IntersectionObserver(entries=>{
 for(const entry of entries)checkVisibility(entry.target)
},{threshold:[0,0.1,0.2]}):null
if(!visibility)window.addEventListener('scroll',()=>players.forEach(p=>checkVisibility(p.video)),{passive:true})

function mountPlayer(stage,src,poster,label,caption){
 let player=players.get(src)
 if(!player){
  const video=document.createElement('video')
  video.preload='none'
  video.playsInline=true
  video.poster=poster
  video.setAttribute('aria-label',label)
  const play=add(stage,'button','Play '+caption,'play-media')
  const note=add(stage,'span','','media-note')
  note.setAttribute('role','status')
  let timer,position=0
  function clear(){
   clearTimeout(timer)
   note.textContent=''
  }
  function restore(label='Play '+caption){
   video.controls=false
   play.textContent=label
   play.hidden=false
  }
  video.onended=()=>{
   clear()
   position=0
   restore()
   if(document.activeElement===video)play.focus({preventScroll:true})
  }
  function failed(){
   clear()
   note.textContent=video.error?.code===4?'Video unavailable or unsupported in this browser.':'Playback interrupted.'
   restore('Retry video')
  }
  video.onwaiting=()=>{
   clear()
   timer=setTimeout(()=>{
    if(!video.paused&&!video.error&&video.readyState<3)note.textContent='Buffering…'
   },450)
  }
  video.onerror=()=>{if(video.error&&video.error.code!==1)failed()}
  video.onpause=()=>{if(!video.error)clear()}
  video.ontimeupdate=()=>{if(!video.error&&!video.ended)position=video.currentTime}
  video.onloadedmetadata=()=>{if(position>0&&position<video.duration)video.currentTime=position}
  video.onplay=()=>{
   if(document.hidden||!video.isConnected){video.pause();return}
   pauseOthers(video)
   play.hidden=true
   checkVisibility(video)
  }
  video.onplaying=clear
  video.onleavepictureinpicture=video.onwebkitendfullscreen=()=>checkVisibility(video)
  play.onclick=async()=>{
   clear()
   pauseOthers(video)
   if(!video.hasAttribute('src')||video.error)video.src=src
   play.hidden=true
   video.controls=true
   video.focus({preventScroll:true})
   try{await video.play()}catch(error){
    if(video.error&&video.error.code!==1)failed()
    else if(video.paused)restore()
   }
  }
  player={video,play,note}
  players.set(src,player)
 }
 stage.append(player.video,player.play,player.note)
 visibility?.observe(player.video)
}
function instagram(group,url,language){
 const link=add(group,'a','','outline reel')
 link.href=url
 link.target='_blank'
 link.rel='noopener noreferrer'
 link.setAttribute('aria-label','Watch '+language+' advertisement on Instagram (opens in a new tab)')
 link.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".5"/></svg>Watch on Instagram'
 link.onclick=link.onauxclick=()=>pauseOthers()
 add(group,'span',"Published on SafeSociety's Instagram")
}

for(const work of d.showcase||[]){
 $('#showcase').hidden=false
 const card=add($('#gallery'),'article','','campaign')
 card.setAttribute('aria-label',work.title)
 card.setAttribute('aria-roledescription','carousel')
 add(card,'h3',work.title)
 add(card,'small',work.kind)
 const stage=add(card,'div','','stage')
 const controls=add(card,'div','','pager')
 controls.hidden=work.slides.length<2
 const prev=add(controls,'button','←'), status=add(controls,'output'), next=add(controls,'button','→')
 prev.setAttribute('aria-label','Previous slide in '+work.title)
 next.setAttribute('aria-label','Next slide in '+work.title)
 add(card,'p',work.description)
 let pos=0,start,language='English'
 const choices=add(card,'div','','audio-choice')
 controls.after(choices)
 choices.setAttribute('role','group')
 choices.setAttribute('aria-label','Advertisement language')
 function languages(item){
  instagram(choices,item.reels[language],language)
  for(const label of ['English','Hindi']){
   const button=add(choices,'button',label)
   choices.insertBefore(button,choices.querySelector('a'))
   button.setAttribute('aria-pressed',String(label===language))
   button.onclick=()=>{
    if(language===label)return
    language=label
    display(0)
    choices.querySelector('[aria-pressed=true]').focus()
   }
  }
 }

 function display(delta){
  pos=(pos+delta+work.slides.length)%work.slides.length
  const item=work.slides[pos]
  choices.hidden=!item.hindi
  choices.replaceChildren()
  const previous=stage.querySelector('video')
  if(previous){
   previous.pause()
   visibility?.unobserve(previous)
  }
  stage.replaceChildren()
  if(item.video){
   const src=item.hindi&&language==='Hindi'?item.hindi:item.video
   const poster=item.subtitle?work.slides[0].image:'assets/work/photo1.webp'
   const caption=item.hindi?language+' Ad':item.subtitle?'Tutorial':'Ad'
   mountPlayer(stage,src,poster,item.alt+(item.hindi?' in '+language:''),caption)
   if(item.hindi)languages(item)
  }else{
   const zoom=add(stage,'button','','zoom')
   const img=add(zoom,'img')
   img.onerror=()=>{
    if(!stage.contains(img))return
    stage.replaceChildren()
    add(stage,'p','Image unavailable.','media-error')
    add(stage,'button','Retry image','outline').onclick=()=>display(0)
   }
   img.loading='lazy';img.alt=item.alt||work.title+' — '+item.label;img.src=item.image
   zoom.setAttribute('aria-label','Enlarge '+item.label)
   zoom.onclick=()=>{show(item.label);const big=add(detail,'img','','large');big.alt=img.alt;big.src=item.image}
  }
  if(delta)stage.firstElementChild?.classList.add("slide-in")
  status.textContent=(pos+1)+' / '+work.slides.length+'  ·  '+item.label
  if(item.subtitle)add(status,'span',item.subtitle)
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
$('#close').onclick=()=>{if(dialog.close)dialog.close();else{dialog.removeAttribute('open');detail.replaceChildren()}}
dialog.addEventListener('close',()=>{if(!dialog.open)detail.replaceChildren()})
function show(title){detail.replaceChildren();add(detail,'h3',title).id='dialog-title';if(!dialog.open){if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','')}dialog.scrollTop=0}
const heading=k=>k==='internships'?'Internships and training':k==='certifications'?'Certifications and achievements':k==='achievements'?'Sports and leadership':k[0].toUpperCase()+k.slice(1)
function references(parent,item){
 if(!Object.keys(item.links||{}).length)return
 const row=add(parent,'div','','actions')
 for(const [label,url] of Object.entries(item.links||{}))link(row,label,url)
}
if(!d.projects.length)add($('#cards'),'p','Project previews will appear here once you add your work.')
for(const item of d.projects){
 const a=add($('#cards'),'article')
 if(item.image){const img=add(a,'img');img.alt=item.url?'Homepage of '+item.name:'Concept illustration for '+item.name;img.loading='lazy';img.src=item.image}else add(a,'div','','cover')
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
 if(item.tools){
  const meta=add(a,'small')
  if(item.status)add(meta,'span',item.status,'project-state')
  meta.append(item.tools)
 }
 if(item.details){
  const button=add(a,'button','View Details','outline')
  button.setAttribute('aria-label','View Details for '+item.name)
  button.setAttribute('aria-haspopup','dialog')
  button.onclick=()=>{
   show(item.name)
   const body=add(detail,'div','','project-notes')
   for(const [heading,copy] of Object.entries(item.details)){
    add(body,'h4',heading)
    add(body,'p',copy)
   }
   references(body,item)
  }
 }
}
// Decorative line icons. Visible text always names the item.
const symbols={
 code:'M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',
 web:'M3 4h18v16H3zM3 9h18M7 6.5h1m3 0h1',
 database:'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
 tools:'M5 4v12m14-8v12M5 12h9a5 5 0 0 0 5-5M2 19a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 design:'M4 20l1-5L17 3l4 4L9 19zM14 6l4 4M5 15l4 4',
 film:'M2 5h14v14H2zM16 10l6-4v12l-6-4',
 office:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',
 degree:'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v8',
 award:'M5 9a7 7 0 1 1 14 0 7 7 0 1 1-14 0M8 15l-1 7 5-3 5 3-1-7M9 9l2 2 4-4',
 hockey:'M20 3l-8 16q-1 2-3 2H4a2 2 0 0 1 0-4h6l7-14M17 19h4',
 target:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 11v2',
}
function icon(node,key){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24')
 svg.setAttribute('aria-hidden','true')
 svg.classList.add('symbol')
 const path=document.createElementNS(svg.namespaceURI,'path')
 path.setAttribute('d',symbols[key])
 svg.append(path)
 node.prepend(svg)
}
function tags(parent,values,label){
 const ul=add(parent,'ul','','tags')
 ul.setAttribute('aria-label',label)
 for(const value of values)add(ul,'li',value)
}
tags($('#showcase'),d.capabilities,'Creative capabilities')
const bio=$('#bio')
const degree=d.education[0]
const study=add(bio,'div','','study')
icon(study,'degree')
const academic=add(study,'div')
add(academic,'strong',degree.name)
add(academic,'p','Aryabhatta Knowledge University, Patna · 2026')
add(academic,'p','Session: 2023–2026')
add(bio,'p',d.about,'lead')
add(bio,'h3','Creative & Technical Interests')
tags(bio,d.interests,'Creative and technical interests')
function block(number,title,cls){
 const wrapper=add(bio,'div','','profile-block')
 add(wrapper,'small',number+' /')
 add(wrapper,'h3',title)
 return add(wrapper,'div','',cls)
}
const skills=block('05','Skills & Tools','tile-grid')
for(const s of d.skills){
 const tile=add(skills,'div','','tile')
 icon(tile,s.icon)
 const copy=add(tile,'div')
 add(copy,'h4',s.category)
 add(copy,'p',(s.icon==='office'?'MS Office · ':'')+s.description)
}
function certificate(item){
 const url='assets/certificates/'+item.certificate
 show(item.name)
 const panel=add(detail,'div','','credential')
 panel.id='credential-'+item.certificate
 add(panel,'strong',item.official)
 add(panel,'p',item.issuer)
 add(panel,'p',[item.dates,item.duration].filter(Boolean).join(' · '))
 if(item.result)add(panel,'p',item.result)
 const links=add(panel,'div','','actions')
 const open=add(links,'a','Open PDF','solid')
 open.href=url+'.pdf';open.target='_blank';open.rel='noopener noreferrer'
 const save=add(links,'a','Download PDF','outline')
 save.href=open.href;save.download=item.certificate+'.pdf'
 const img=add(panel,'img')
 const portrait=['analytics','fs'].includes(item.certificate)
 img.width=portrait?1067:1500;img.height=portrait?1500:item.certificate==='master'?1050:1062
 img.alt=item.official+' for '+d.name+' — '+item.name
 const zoom=add(panel,'button','','document-zoom')
 zoom.setAttribute('aria-label','Zoom certificate preview')
 zoom.setAttribute('aria-pressed','false')
 zoom.append(img)
 zoom.onclick=()=>{
  const expanded=zoom.classList.toggle('expanded')
  zoom.setAttribute('aria-pressed',String(expanded))
 }
 img.onerror=()=>zoom.replaceWith(document.createTextNode('Preview unavailable. Open the original PDF above.'))
 img.src=url+'.webp'
}
function documents(number,title,items,symbol){
 const list=block(number,title,'inbox')
 for(const item of items){
  const row=add(list,'div','','file-row')
  icon(row,symbol)
  add(row,'h4',item.name)
  const view=add(row,'button','View Certificate','outline')
  view.setAttribute('aria-haspopup','dialog')
  view.setAttribute('aria-label','View Certificate for '+item.name)
  view.onclick=()=>certificate(item)
 }
}
documents('06','Internships & Training',d.internships,'office')
const education=block('07','Education','study')
icon(education,'degree')
const info=add(education,'div')
add(info,'strong',degree.name)
add(info,'p',degree.description.replace(' | ',' · ').replace('2023-2026','2023–2026'))
documents('08','Certifications & Achievements',d.certifications,'award')
const sports=block('09','Sports & Leadership','sport-grid')
for(const item of d.achievements){
 const tile=add(sports,'div','','tile')
 icon(tile,item.icon)
 const copy=add(tile,'div')
 add(copy,'h4',item.name)
 add(copy,'p',item.description)
}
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
const gmailCompose='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(d.email)
if(d.email){
 const gmail=add($('#links'),'a','','outline gmail')
 gmail.href=gmailCompose
 gmail.referrerPolicy='no-referrer'
 gmail.title='Open Gmail to email Rahul Raushan'
 gmail.setAttribute('aria-label',gmail.title)
 gmail.innerHTML=`<svg width="26" height="22" viewBox="0 0 24 20" aria-hidden="true">
  <path fill="#4285f4" d="M0 3h4.5v16H2a2 2 0 0 1-2-2Z"/>
  <path fill="#34a853" d="M19.5 3H24v14a2 2 0 0 1-2 2h-2.5Z"/>
  <path fill="#ea4335" d="M4.5 2 12 7.6 19.5 2v6L12 13.6 4.5 8Z"/>
  <path fill="#c5221f" d="M0 4.6V3.8A2.8 2.8 0 0 1 4.5 2v6Z"/>
  <path fill="#fbbc04" d="M24 4.6v-.8A2.8 2.8 0 0 0 19.5 2v6Z"/>
 </svg>`

}else if(!Object.keys(d.links).length)add($('#links'),'p','Contact details pending.')
const scripts=new Map()
// Only these local, version-pinned dependencies can be loaded on demand.
const integrity=new Map(Object.entries({
  "email.min.js": "sha384-fVBN3OfGKDU4lDZsc0RssV/ZK08AXvHqin023KUTrDojbrGtReubBIdEZJdqx8D+",
  "jspdf.umd.min.js": "sha384-qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3",
  "gsap.min.js": "sha384-3vCAhD+a3BOliP3QqjQINn6ZWiZxoqu0WFxX5ZQZgqekDZuSb1mJBrrLMmu94H8f"
}))
function loadScript(src){
 if(!integrity.has(src))return Promise.reject(new Error('Unknown library'))
 if(!scripts.has(src)){
  scripts.set(src,new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.integrity=integrity.get(src)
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
const form=$('form'),contactUrl='https://jgwnfbbvjepunjrxdkcf.supabase.co/functions/v1/contact'
let challenge='',nextCode=0
if(form){
 form.hidden=false
 const send=form.querySelector('[type=submit]'),notice=form.querySelector('output')
 const panel=form.querySelector('#verification'),otp=panel.querySelector('input'),resend=panel.querySelector('button')
 function feedback(message){
  notice.value=message
  notice.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 function stage(id){
  challenge=id
  panel.hidden=otp.disabled=!id
  otp.removeAttribute('aria-invalid')
  otp.required=!!id
  otp.value=''
  send.textContent=id?'Verify and send':'Send verification code'
 }
 resend.onclick=()=>{
  if(send.disabled)return
  if(Date.now()<nextCode){notice.value='Please wait '+Math.ceil((nextCode-Date.now())/1000)+' seconds before requesting another code.';return}
  stage('')
  form.requestSubmit()
 }
 form.addEventListener('invalid',event=>{
  if(form.querySelector(':invalid')===event.target)notice.value=event.target.name==='reply_to'?'Incorrect email address.':event.target.validationMessage
 },true)
 form.oninput=e=>{otp.removeAttribute('aria-invalid');if(challenge&&e.target!==otp)stage('');e.target.setCustomValidity('');notice.value=''}
 form.onsubmit=async e=>{
  e.preventDefault()
  if(send.disabled||form.elements.website.value)return
  if(!form.reportValidity())return
  for(const field of form.querySelectorAll('[required]')){
   field.value=field.value.trim()
   if(!field.value){field.setCustomValidity('Please fill out this field.');field.reportValidity();return}
  }
  const address=form.elements.reply_to
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.value)){
   address.setCustomValidity('Incorrect email address.')
   address.reportValidity()
   return
  }
  const verifying=!!challenge
  resend.disabled=send.disabled=true
  let slowNotice,submitted=false
  const fields=form.querySelectorAll('[required]')
  fields.forEach(field=>field.readOnly=true)
  notice.value=verifying?'Verifying and sending…':'Requesting a code…'
  try{
   if(!navigator.onLine)throw new Error('Offline')
   const id=challenge||crypto.randomUUID()
   // A slow response is not a failed send. Keep the lock until the request settles.
   slowNotice=setTimeout(()=>{
    notice.value='Still waiting for confirmation. Please keep this page open and avoid sending again.'
   },20000)
   submitted=true

   const result=await fetch(contactUrl,{
    method:'POST',redirect:'error',credentials:'omit',
    headers:{'Content-Type':'application/json',apikey:'sb_publishable_vYoHa3IDGNczWd-aIEMQFA_LPmztckm'},
    body:JSON.stringify({...Object.fromEntries(new FormData(form)),challenge:id,...(verifying?{action:'verify',code:otp.value}:{action:'request'})})
   })
   if(!verifying&&result.status===202){
    nextCode=Date.now()+60000
    stage(id)
    notice.value='Check your inbox or spam folder for a code. It expires in 10 minutes.'
    otp.focus()
    return
   }
   if(result.status===422){
    otp.value=''
    otp.setAttribute('aria-invalid','true')
    feedback('Incorrect or expired code. Try again or request a new code.')
    return
   }
   if(verifying && result.status===502){
    stage('')
    feedback('Sending could not be confirmed. Your message is still here. The code cannot be reused. Check before retrying with a new code or use Gmail.')
    return
   }
   if(result.status===400){notice.value="Please check your name, email address and message.";return}
   if(!verifying||result?.status!==200)throw result
   stage('')
   form.reset()
   feedback('Message sent. Thank you!')
  }catch(error){
   if(error?.status===429)notice.value='Too many requests. Please wait before trying again.'
   else if(submitted&&!verifying)notice.value="Could not confirm the code request. Check your address and try again in a minute."
   else if(submitted){stage('');feedback('Connection interrupted. Your message is still here. Check before retrying with a new code to avoid duplicates.')}
   else notice.value=navigator.onLine?'Please try again or use Gmail.':'You are offline. Reconnect and try again.'
  }finally{
   clearTimeout(slowNotice)
   fields.forEach(field=>field.readOnly=false)
   resend.disabled=send.disabled=false
   if(otp.getAttribute('aria-invalid'))otp.focus()
   if(notice.value)notice.scrollIntoView({block:'nearest',behavior:'instant'})
  }
 }
}
// Both views use the same sections, links and short descriptions.

function renderResume(line,section,size,gap=()=>{}){
 function urls(item){for(const [label,url] of Object.entries(item.links||{}))if(/^https?:/.test(url))line(label+' - '+url,9,false,url)}
 line(d.name,21,true);line(d.title,13);line([d.location,d.languages?.join(' and ')].filter(Boolean).join(' | '));line(d.email,size,false,gmailCompose);urls({links:{LinkedIn:d.links.LinkedIn}})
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
  if(url===gmailCompose){
   node.className='resume-email'
   const webmail=add(node,'a',d.email)
   webmail.href=gmailCompose
   webmail.setAttribute('aria-label','Open in Gmail to email '+d.email)
   webmail.referrerPolicy='no-referrer'
   return
  }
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
   feedback.value='PDF generation failed. '
   const backup=add(feedback,'a','Open saved PDF')
   backup.href='assets/Rahul-Raushan.pdf?v=11'
   backup.target='_blank'
   backup.rel='noopener noreferrer'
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
measureNav()
function setupMotion(){
 if(!window.gsap)return
 gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', context=>{
  context.add('rise',node=>{

   const second=node.matches('.grid > :nth-child(2)') && innerWidth>800
   gsap.from(node,{opacity:0,y:34,scale:.985,
    delay:second?.09:0,duration:.86,ease:'power2.out',
    clearProps:'opacity,transform'})
  })
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue
    observer.unobserve(entry.target)
    if(entry.boundingClientRect.top>0&&!entry.target.matches(':focus-within'))context.rise(entry.target)
   }
  })
  document.querySelectorAll('section:not(#contact)>small,section:not(#contact)>h2,.grid>*,#bio>*,#contact').forEach(el=>observer.observe(el))
  return ()=>observer.disconnect()
 })
}

// Load motion only when supported and requested by the visitor's settings.
if(window.IntersectionObserver && matchMedia('(prefers-reduced-motion: no-preference)').matches){
 loadScript('gsap.min.js').then(setupMotion).catch(()=>{})
}

// A brief release animation also covers touch, keyboard and dynamic controls.
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
document.addEventListener('click',event=>{
 const control=event.target.closest('button,a')
 if(!control?.animate||control.closest('header,.credential,.resume-email')||reduceMotion.matches)return
 control.animate([{scale:'.93'},{scale:'1.035',offset:.65},{scale:'1'}],
  {duration:260,easing:'ease-out'})
},true)

}
