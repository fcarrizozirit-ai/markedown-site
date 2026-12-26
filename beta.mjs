import {home} from './home.mjs'

const translations={
 en:{
  sending:'Sending…',missing:'Select iPhone and iPad, Mac, or both.',invalid:'Check your email address and try again.',
  success:'Request sent. Your TestFlight invitation will arrive separately after review.',
  limit:'Too many requests. Please try again later.',error:'We couldn’t confirm delivery. Please try again later or contact support.'
 },
 es:{
  version:'MarkeDown 1.4 · Beta abierta',devices:'Pruébala en iPhone, iPad y Mac con TestFlight.',cta:'Solicitar una invitación ↓',
  title:'Prueba MarkeDown 1.4',try:'Exporta un EPUB o empieza un borrador en un dispositivo y continúa en otro con iCloud Drive.',
  install:'Instala TestFlight',required:'en cada dispositivo antes de aceptar la invitación.',
  email:'Correo para recibir la invitación',choose:'Elige una o ambas aplicaciones',ios:'iPhone y iPad (una sola app)',
  manual:'Revisamos cada solicitud antes de enviar una invitación de TestFlight. Usamos tu correo y tu selección solo para esta beta.',
  send:'Enviar solicitud',sending:'Enviando…',missing:'Elige iPhone y iPad, Mac o ambas opciones.',invalid:'Revisa tu correo electrónico y vuelve a intentarlo.',
  success:'Solicitud enviada. Tras la revisión, recibirás la invitación de TestFlight por separado.',
  limit:'Demasiadas solicitudes. Inténtalo más tarde.',error:'No hemos podido confirmar el envío. Inténtalo más tarde o contacta con soporte.'
 },
 de:{
  version:'MarkeDown 1.4 · Offene Beta',devices:'Teste die App mit TestFlight auf iPhone, iPad und Mac.',cta:'Einladung anfordern ↓',
  title:'Teste MarkeDown 1.4',try:'Exportiere ein EPUB oder beginne einen Entwurf auf einem Gerät und schreibe dank iCloud Drive auf einem anderen weiter.',
  install:'Installiere TestFlight',required:'auf jedem Gerät, bevor du die Einladung annimmst.',
  email:'E-Mail-Adresse für die Einladung',choose:'Wähle eine oder beide Apps',ios:'iPhone und iPad (eine App)',
  manual:'Wir prüfen jede Anfrage, bevor wir eine TestFlight-Einladung senden. Wir verwenden deine E-Mail-Adresse und deine Auswahl nur für diese Beta.',
  send:'Anfrage senden',sending:'Wird gesendet…',missing:'Wähle iPhone und iPad, Mac oder beides.',invalid:'Überprüfe deine E-Mail-Adresse und versuche es erneut.',
  success:'Anfrage gesendet. Nach der Prüfung erhältst du deine TestFlight-Einladung separat.',
  limit:'Zu viele Anfragen. Versuche es später erneut.',error:'Der Versand konnte nicht bestätigt werden. Versuche es später erneut oder kontaktiere den Support.'
 },
 fr:{
  version:'MarkeDown 1.4 · Bêta ouverte',devices:'Essayez l’app sur iPhone, iPad et Mac avec TestFlight.',cta:'Demander une invitation ↓',
  title:'Testez MarkeDown 1.4',try:'Exportez un EPUB ou commencez un brouillon sur un appareil et poursuivez la rédaction sur un autre avec iCloud Drive.',
  install:'Installez TestFlight',required:'sur chaque appareil avant d’accepter votre invitation.',
  email:'Adresse e-mail pour l’invitation',choose:'Choisissez une ou deux apps',ios:'iPhone et iPad (une seule app)',
  manual:'Nous examinons chaque demande avant d’envoyer une invitation TestFlight. Votre adresse e-mail et votre sélection servent uniquement à cette bêta.',
  send:'Envoyer la demande',sending:'Envoi en cours…',missing:'Choisissez iPhone et iPad, Mac ou les deux.',invalid:'Vérifiez votre adresse e-mail et réessayez.',
  success:'Demande envoyée. Après examen, vous recevrez votre invitation TestFlight séparément.',
  limit:'Trop de demandes. Réessayez plus tard.',error:'Impossible de confirmer l’envoi. Réessayez plus tard ou contactez l’assistance.'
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
