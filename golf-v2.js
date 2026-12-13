const viewer = document.querySelector('dialog');
const images = document.querySelectorAll('.devices img');
const labels = document.querySelectorAll('.links button');
const swap = viewer.querySelector('.swap');
let showing = 0;
function displayImage(index) {
  showing = index;
  const image = viewer.querySelector('img');
  image.src = images[index].src;
  image.alt = images[index].alt;
  viewer.querySelector('#caption').textContent = labels[index].textContent;
  swap.textContent = labels[1 - index].textContent + ' 보기';
}
for (const group of ['.devices', '.links']) {
  document.querySelectorAll(group + ' button').forEach((button, i) => {
    button.addEventListener('click', () => {
      displayImage(i);
      viewer.showModal();
    });
  });
}
swap.addEventListener('click', () => displayImage(1 - showing));
viewer.addEventListener('click', e => {
  if (e.target === viewer || e.target.matches('img, .close')) viewer.close();
});
viewer.addEventListener('keydown', e => {
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) displayImage(1 - showing);
});


const links = [...document.querySelectorAll('nav a')];
function syncNav(){
  const link = links.findLast(a=>document.querySelector(a.hash).getBoundingClientRect().top<=105)||links[0];
  links.forEach(a=>a===link?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',syncNav,{passive:true});
window.addEventListener('pageshow',syncNav);

const first = '저희 매장에 오신 것을 환영합니다.';
const field = document.querySelector('#script');
const result = document.querySelector('#result');
const form = document.querySelector('#publish');
const screens = document.querySelector('#screens');
const wires = document.querySelectorAll('.signal');
let published, devices;

function init(){
  published=first;
  devices=[0,1,2].map(i=>({online:i!==2,busy:i!==0,stored:first,current:first}));
  form.reset();
  result.textContent='각 태블릿의 상담 상태와 연결 상태를 바꿔 볼 수 있습니다.';
  draw();
}
function valid(){
  form.querySelector('button').disabled=!field.value.trim()||field.value.trim()===published;
}
function draw(){
  valid();
  devices.forEach((device,i)=>{
    if(device.online)device.stored=published;
    if(!device.busy)device.current=device.stored;
    let unit=screens.children[i];
    if(!unit){
      unit=document.createElement('div');
      unit.innerHTML='<div class="display"><span></span><b></b></div><p>태블릿 '+(i+1)+'<span></span></p><div class="tools"><button data-key="busy"></button><button data-key="online"></button></div>';
      unit.querySelectorAll('button').forEach(button=>{
        button.onclick=()=>{
          const key=button.dataset.key;
          const d=devices[i];
          d[key]=!d[key];
          draw();
          const message=!d.online?'연결이 끊겨도 기기에 저장된 대본을 쓸 수 있습니다.':
            d.current!==published?'새 대본을 받았습니다. 상담을 마치면 첫 화면에서 적용됩니다.':
            d.busy?'저장된 대본으로 상담을 시작했습니다.':'첫 화면에서 최신 대본을 사용할 수 있습니다.';
          result.textContent=(i+1)+'번 태블릿 · '+message;
        };
      });
      screens.append(unit);
    }
    const waiting=device.current!==published;
    unit.className='unit '+(waiting?'waiting':published!==first?'fresh':'');
    unit.querySelector('.display span').textContent=device.busy?'상담 중':'첫 화면 · 대본 미리보기';
    unit.querySelector('b').textContent=device.current;
    unit.querySelector('p span').textContent=[device.online?'연결됨':'오프라인',
      device.stored!==published?'기존 대본 사용':waiting?'새 대본 적용 대기':published!==first?'게시본 적용':'기존 대본'].join(' · ');
    unit.querySelectorAll('button').forEach(b=>{
      b.textContent=b.dataset.key==='busy'?(device.busy?'상담 마치기':'상담 시작'):(device.online?'연결 끊기':'다시 연결');
      b.setAttribute('aria-label',(i+1)+'번 '+b.textContent);
    });
    wires[[0,2,1][i]].classList.toggle('received',device.online&&published!==first);
  });
}
field.addEventListener('input',valid);
form.addEventListener('submit',e=>{
  e.preventDefault();
  if(!field.value.trim()||field.value.trim()===published)return;
  published=field.value.trim();
  draw();
  result.textContent='게시 완료　·　적용 '+devices.filter(d=>d.current===published).length+'대　·　상담 종료 대기 '+devices.filter(d=>d.current!==published&&d.stored===published).length+'대　·　수신 대기 '+devices.filter(d=>d.stored!==published).length+'대';
});
document.querySelector('#reset').addEventListener('click',init);
init();

