const filter = document.querySelector('#filter')
const input = filter.querySelector('input')
const links = [...document.querySelectorAll('aside nav a')]
const topics = links.map(link => {
  const article = document.getElementById(link.hash.slice(1))
  return { link, article, text: article.textContent.toLowerCase() }
})
function selectTopic() {
  const current = topics.filter(t => !t.article.hidden && t.article.getBoundingClientRect().top <= 90).pop()
    || topics.find(t => !t.article.hidden)
  for (const topic of topics) {
    if (topic === current) topic.link.setAttribute('aria-current', 'location')
    else topic.link.removeAttribute('aria-current')
  }
}
function search() {
  const terms = input.value.toLowerCase().split(/\s+/).filter(Boolean)
  const results = topics.filter(({link, article, text}) => {
    const match = terms.every(term => text.includes(term))
    link.hidden = article.hidden = !match
    return match
  })
  filter.querySelector('output').textContent = !terms.length ? '' : results.length
    ? results.length + (results.length === 1 ? ' topic' : ' topics') : 'No matches. Try a shorter search.'
  if (window.scrollY > filter.offsetHeight) document.querySelector('#guide').scrollIntoView()
  selectTopic()
}
input.addEventListener('input', search)
input.addEventListener('keydown', event => {
  if (event.key === 'Enter') topics.find(t => !t.article.hidden)?.link.click()
})
window.addEventListener('scroll', selectTopic, {passive:true})
window.addEventListener('hashchange', () => {
  const target = topics.find(t => t.link.hash === location.hash)
  if (target?.article.hidden) {
    input.value = ''
    search()
    target.article.scrollIntoView()
  }
  selectTopic()
})
filter.hidden = false
selectTopic()
