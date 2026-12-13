const sections = [...document.querySelectorAll('nav a')].map(link => ({
  link, section: document.querySelector(link.hash)
}))

function updateSection() {
  const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3
  const current = end ? sections.at(-1) : sections.findLast(item => item.section.getBoundingClientRect().top <= 105) || sections[0]
  if (current.link.hasAttribute('aria-current')) return
  sections.forEach(({ link }) => link.removeAttribute('aria-current'))
  current.link.setAttribute('aria-current', 'location')
}
window.addEventListener('scroll', updateSection, { passive: true })
window.addEventListener('pageshow', updateSection)
window.addEventListener('resize', updateSection)
document.querySelectorAll('details').forEach(item => item.addEventListener('toggle', updateSection))

const mark = document.querySelector('#mark-toggle')
mark?.addEventListener('click', () => {
  const wasVisible = mark.getAttribute('aria-checked') === 'true'
  mark.setAttribute('aria-checked', String(!wasVisible))
  document.querySelector('#trace').toggleAttribute('hidden', wasVisible)
})

const screens = [
  ['01-ai-session', 'AI 세션 공유', '팀원이 남긴 의견을 읽고 개발자가 Codex에 다음 요청을 보냅니다.'],
  ['02-ai-hub', 'AI 허브', '프론트엔드와 백엔드 담당자가 공유한 대화를 개발 태그로 모았습니다.'],
  ['03-relations', '연결 자료', '업무에 연결된 회의, AI 세션, 문서, 화이트보드를 확인합니다.'],
  ['04-task-board', '업무 보드', '대체 시간을 제안하는 기능이 진행 중인 업무로 표시됩니다.'],
  ['05-project', '프로젝트 현황', '현재 프로젝트의 업무 진행도와 상태별 분포를 함께 봅니다.'],
  ['06-home', '오늘의 업무', '여러 워크스페이스에 흩어진 내 업무를 가까운 마감 순으로 봅니다.']
]
const dialog = document.querySelector('dialog')
const view = dialog.querySelector('.viewport')
const photo = view.querySelector('img')
const zoom = dialog.querySelector('#zoom-toggle')
let selected = 0
const options = screens.map(([, title], i) => {
  const button = document.createElement('button')
  button.textContent = title
  button.addEventListener('click', () => show(i))
  dialog.querySelector('.choices').append(button)
  return button
})

function magnify(on, event) {
  const rect = photo.getBoundingClientRect()
  const x = event ? (event.clientX - rect.x) / rect.width : .5
  const y = event ? (event.clientY - rect.y) / rect.height : .5
  view.classList.toggle('big', on)
  zoom.textContent = on ? '화면 맞춤' : '확대'
  zoom.setAttribute('aria-pressed', String(on))
  view.scrollLeft = on ? x * photo.offsetWidth - view.clientWidth / 2 : 0
  view.scrollTop = on ? y * photo.offsetHeight - view.clientHeight / 2 : 0
}
function show(i) {
  selected = (i + screens.length) % screens.length
  const [file, title, description] = screens[selected]
  magnify(false)
  photo.src = 'images/flow-work-classic/' + file + '.png'
  photo.alt = 'Flow-Work ' + title
  dialog.querySelector('.viewer-foot p').textContent = description
  options.forEach((button, index) => button.setAttribute('aria-pressed', String(index === selected)))
}
document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => {
  show(Number(button.dataset.open))
  dialog.showModal()
}))
photo.addEventListener('load', () => view.style.setProperty('--width', photo.naturalWidth / 2 + 'px'))
photo.addEventListener('click', e => magnify(!view.classList.contains('big'), e))
zoom.addEventListener('click', () => magnify(!view.classList.contains('big')))
dialog.querySelector('#close-viewer').addEventListener('click', () => dialog.close())
dialog.querySelector('#previous').addEventListener('click', () => show(selected - 1))
dialog.querySelector('#following').addEventListener('click', () => show(selected + 1))
dialog.addEventListener('click', e => {
  if (e.target === dialog || e.target === view) dialog.close()
})
dialog.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    show(selected + (e.key === 'ArrowLeft' ? -1 : 1))
  }
})
