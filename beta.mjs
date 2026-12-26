import {home} from './home.mjs'

const translations={
 en:{
  sending:'Sending…',missing:'Select iPhone and iPad, Mac, or both.',invalid:'Check your email address and try again.',
  success:'Request sent. Fran will review it and send your invitation separately through TestFlight.',
  limit:'Too many requests. Please try again later.',error:'We couldn’t confirm delivery. Try again later or email fcarrizozirit@languageteaching.es with your app choices.'
 },
 es:{
  version:'MarkeDown 1.4 · Beta abierta',devices:'Pruébala en iPhone, iPad y Mac con TestFlight.',cta:'Solicitar una invitación ↓',
  title:'Prueba MarkeDown 1.4',try:'Exporta un EPUB o empieza un borrador en un dispositivo y continúa en otro con iCloud Drive.',
  install:'Instala TestFlight',required:'en cada dispositivo antes de aceptar la invitación.',
  email:'Correo para recibir la invitación',choose:'Elige una o ambas aplicaciones',ios:'iPhone y iPad (una sola app)',
  manual:'Fran revisa las solicitudes y envía las invitaciones de TestFlight manualmente. Usaremos tu correo y tu selección para esta beta.',
  send:'Enviar solicitud',sending:'Enviando…',missing:'Elige iPhone y iPad, Mac o ambas opciones.',invalid:'Revisa tu correo electrónico y vuelve a intentarlo.',
  success:'Solicitud enviada. Fran la revisará y te enviará la invitación por separado a través de TestFlight.',
  limit:'Demasiadas solicitudes. Inténtalo más tarde.',error:'No se ha podido confirmar el envío. Inténtalo más tarde o escribe a fcarrizozirit@languageteaching.es indicando qué aplicaciones quieres probar.'
 },
 de:{
  version:'MarkeDown 1.4 · Offene Beta',devices:'Teste die App mit TestFlight auf iPhone, iPad und Mac.',cta:'Einladung anfordern ↓',
  title:'Teste MarkeDown 1.4',try:'Exportiere ein EPUB oder beginne einen Entwurf auf einem Gerät und schreibe dank iCloud Drive auf einem anderen weiter.',
  install:'Installiere TestFlight',required:'auf jedem Gerät, bevor du die Einladung annimmst.',
  email:'E-Mail-Adresse für die Einladung',choose:'Wähle eine oder beide Apps',ios:'iPhone und iPad (eine App)',
  manual:'Fran prüft die Anfragen und verschickt die TestFlight-Einladungen manuell. Deine E-Mail-Adresse und Auswahl werden für diese Beta verwendet.',
  send:'Anfrage senden',sending:'Wird gesendet…',missing:'Wähle iPhone und iPad, Mac oder beides.',invalid:'Überprüfe deine E-Mail-Adresse und versuche es erneut.',
  success:'Anfrage gesendet. Fran prüft sie und sendet dir die Einladung separat über TestFlight.',
  limit:'Zu viele Anfragen. Versuche es später erneut.',error:'Versand nicht bestätigt. Versuche es später erneut oder sende deine Auswahl an fcarrizozirit@languageteaching.es.'
 },
 fr:{
  version:'MarkeDown 1.4 · Bêta ouverte',devices:'Essayez l’app sur iPhone, iPad et Mac avec TestFlight.',cta:'Demander une invitation ↓',
  title:'Testez MarkeDown 1.4',try:'Exportez un EPUB ou commencez un brouillon sur un appareil et poursuivez la rédaction sur un autre avec iCloud Drive.',
  install:'Installez TestFlight',required:'sur chaque appareil avant d’accepter votre invitation.',
  email:'Adresse e-mail pour l’invitation',choose:'Choisissez une ou deux apps',ios:'iPhone et iPad (une seule app)',
  manual:'Fran examine les demandes et envoie les invitations TestFlight manuellement. Votre adresse e-mail et votre sélection servent à gérer cette bêta.',
  send:'Envoyer la demande',sending:'Envoi en cours…',missing:'Choisissez iPhone et iPad, Mac ou les deux.',invalid:'Vérifiez votre adresse e-mail et réessayez.',
  success:'Demande envoyée. Fran l’examinera et vous enverra une invitation séparée via TestFlight.',
  limit:'Trop de demandes. Réessayez plus tard.',error:'Envoi non confirmé. Réessayez plus tard ou envoyez votre sélection à fcarrizozirit@languageteaching.es.'
 }
}

export function mount(doc,lang,send){
 const t=translations[lang]
 const labels=home[lang]
 for(const el of doc.querySelectorAll('[data-home],[data-shop],[data-beta]')){
  const text=el.dataset.beta?t[el.dataset.beta]:labels?.[el.dataset.home||el.dataset.shop]
  if(text)el.textContent=text
 }
 doc.documentElement.lang=lang==='en'?'en-US':lang
 doc.title=(t.version||'MarkeDown 1.4 · Open beta')+' · iPhone, iPad, Mac'
 const form=doc.getElementById('beta-form')
 const email=doc.getElementById('beta-email')
 const choices=form.querySelector('fieldset')
 const button=form.querySelector('button')
 const status=doc.getElementById('beta-status')
 const original=button.textContent
 const boxes=[...form.querySelectorAll('[name=platform]')]
 form.addEventListener('input',()=>{status.textContent=''})
 form.addEventListener('submit',async e=>{
  e.preventDefault()
  if(button.disabled||!form.reportValidity())return
  const platforms=boxes.filter(b=>b.checked).map(b=>b.value)
  if(!platforms.length){
   status.textContent=t.missing
   boxes[0].focus()
   return
  }
  email.readOnly=choices.disabled=button.disabled=true
  button.textContent=t.sending
  try{
   const response=await send({email:email.value.trim(),platforms})
   if(response.status===202){
    form.reset()
    status.textContent=t.success
   }else status.textContent=response.status===429?t.limit:response.status===400?t.invalid:t.error
  }catch{status.textContent=t.error}
  finally{
   email.readOnly=choices.disabled=button.disabled=false
   button.textContent=original
   status.focus()
  }
 })
 form.hidden=false
 doc.getElementById('beta-fallback').hidden=true
}

if(typeof document!=='undefined'){
 const url=new URL(location.href)
 let saved
 try{saved=localStorage.getItem('markedown-language')}catch{}
 const lang=[url.searchParams.get('lang'),saved,...navigator.languages].map(x=>x?.split(/[-_]/)[0].toLowerCase()).find(x=>Object.hasOwn(translations,x))||'en'
 const select=document.querySelector('#lang')
 select.value=lang
 select.previousElementSibling.textContent=select.selectedOptions[0].textContent.split(' ')[0]+' '+lang.toUpperCase()
 select.onchange=()=>{
  try{localStorage.setItem('markedown-language',select.value)}catch{}
  url.searchParams.set('lang',select.value)
  location.assign(url)
 }
 mount(document,lang,async data=>{
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),15000)
  try{
   return await fetch('https://markedown-activation.fcarrizozirit.workers.dev/v1/beta',{
    method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
    headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal
   })
  }finally{clearTimeout(timer)}
 })
}
