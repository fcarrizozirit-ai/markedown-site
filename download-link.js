const form = document.getElementById('request-link')
const field = document.getElementById('registered')
const button = form.querySelector('button')
const result = document.getElementById('link-result')

form.addEventListener('submit', async event => {
  event.preventDefault()
  if (button.disabled) return
  const email = field.value.trim()
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  field.readOnly = button.disabled = true
  result.textContent = 'Requesting your link…'
  try {
    const response = await fetch('https://markedown-activation.fcarrizozirit.workers.dev/v1/download-link', {
      method: 'POST', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      headers: {'Content-Type': 'application/json'}, body: JSON.stringify({email}), signal: controller.signal
    })
    if (response.status !== 202) throw new Error()
    result.textContent = 'If this address has an active license, check your inbox and junk folder for “Your new MarkeDown download link”. Allow five minutes before requesting another.'
    form.reset()
  } catch {
    result.textContent = 'We couldn’t confirm your request. Check your connection and try again later, or email support below.'
  } finally {
    clearTimeout(timer)
    field.readOnly = button.disabled = false
  }
})
form.hidden = false
