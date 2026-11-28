import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {CONFIG,range} from './config.js';
gsap.registerPlugin(ScrollTrigger);
// Lenis receives actual elapsed time, including slow frames, rather than a
// second GSAP time-smoothing layer which can fight ScrollTrigger scrub.
gsap.ticker.lagSmoothing(0);
const phrases={
 ru:[['Ваш кофе.','Маленький ритуал, которому хочется уделить время.'],['Глубина вкуса.','Эспрессо. Золотистая крема. Насыщенный аромат.'],['Мягкое касание.','Тёплое молоко медленно соединяется с кофе.'],['Искусство в чашке.','Шёлковая микропена и последний штрих бариста.'],['Характер в деталях.','Щепотка корицы и аромат кофейных зёрен.'],['Ваш момент.','Готово. Сделайте паузу — кофе подождёт вас.']],
 en:[['Your coffee.','A little ritual worth slowing down for.'],['Depth of flavour.','Espresso. Golden crema. A rich aroma.'],['A softer touch.','Warm milk gently meets the coffee.'],['Art in a cup.','Silky microfoam and a barista’s finishing touch.'],['A little character.','A hint of cinnamon and aromatic coffee beans.'],['Your moment.','Ready. Take a breath. Your coffee is waiting.']],
 uz:[['Sizning qahva.','Vaqt ajratishga arziydigan kichik odat.'],['Boy ta’m.','Espresso. Oltin ko‘pik. Xushbo‘y hid.'],['Mayin teginish.','Iliq sut qahva bilan asta aralashadi.'],['Piyoladagi san’at.','Mayin ko‘pik va baristaning so‘nggi bezagi.'],['Detallardagi ta’m.','Bir chimdim dolchin va xushbo‘y qahva donlari.'],['Sizning on.','Tayyor. Tanaffus qiling — qahvangiz kutmoqda.']]
};
export function createTimeline(host,reduced){
 // A visit is this tab's session: route changes and reloads retain progress.
 // Keep scroll input separate so GSAP cannot rewind the prepared cup.
 const visitKey='coffeeteria-ritual-visit-v1';let saved=0;
 try{saved=Math.min(1,Math.max(0,Number(sessionStorage.getItem(visitKey))||0))}catch{}
 const state={p:saved},scrollInput={p:0};const wasComplete=saved===1;
 let lastSaved=saved,collapsed=false,collapseFrame=0;
 function persist(){try{sessionStorage.setItem(visitKey,String(state.p))}catch{}lastSaved=state.p}
 function advance(){state.p=Math.max(state.p,scrollInput.p);if(state.p>=.995)state.p=1;if(state.p-lastSaved>.005||state.p===1&&lastSaved!==1)persist();text();if(state.p===1&&!collapsed&&!collapseFrame)collapseFrame=requestAnimationFrame(collapse)}
 addEventListener('pagehide',persist);
 const copy=host.querySelector('.ritual-copy'),heading=host.querySelector('.ritual-heading'),description=host.querySelector('.ritual-description'),cta=host.querySelector('.ritual-order');
 const boundaries=[0,.10,.35,.60,.75,.90,1];let last=-1,lastLang='';
 function text(){
  const p=reduced.matches?1:state.p,n=boundaries.findIndex((v,i)=>i<6&&p>=v&&p<boundaries[i+1]);const index=n<0?5:n;
  const lang=phrases[document.documentElement.lang]?document.documentElement.lang:'ru';
  if(index!==last||lang!==lastLang){const phrase=phrases[lang][index];heading.textContent=phrase[0];description.textContent=phrase[1];
   if(index===0){heading.innerHTML='';for(const ch of phrase[0]){const span=document.createElement('span');span.textContent=ch;span.className='ritual-letter';heading.append(span)}heading.setAttribute('aria-label',phrase[0])}else heading.removeAttribute('aria-label');
   last=index;lastLang=lang;
  }
  const entry=range(p,boundaries[index],boundaries[index]+.016),exit=index===5?1:1-range(p,boundaries[index+1]-.012,boundaries[index+1]);
  const alpha=index===0?exit:Math.min(entry,exit);copy.style.opacity=alpha;copy.style.transform=`translateY(${(1-alpha)*14}px)`;copy.style.filter=`blur(${(1-alpha)*3}px)`;
  heading.querySelectorAll('.ritual-letter').forEach((el,i)=>{const a=range(p+.02,i*.003,i*.003+.014);el.style.opacity=a;el.style.transform=`translateY(${(1-a)*10}px)`});
  host.querySelector('.ritual-step').textContent=`0${index+1} / 06`;
  host.querySelector('.ritual-meter span').style.transform=`scaleX(${p})`;
  const visible=p>=.94||host.dataset.engine==='fallback';cta.style.opacity=visible?'1':'0';cta.style.pointerEvents=visible?'auto':'none';cta.tabIndex=visible?0:-1;cta.setAttribute('aria-hidden',String(!visible));
  const labels=lang==='en'?['Scroll to prepare','Order now ↗','Skip preparation ↓','3D is unavailable on this device.']:lang==='uz'?['Tayyorlash uchun varaqlang','Buyurtma ↗','O‘tkazib yuborish ↓','Bu qurilmada 3D mavjud emas.']:['Листайте, чтобы приготовить','Заказать ↗','Пропустить приготовление ↓','На этом устройстве 3D недоступно.'];
  host.querySelector('.ritual-hint').textContent=p>=1?(lang==='en'?'Your coffee is ready':lang==='uz'?'Qahvangiz tayyor':'Ваш кофе готов'):labels[0];cta.textContent=labels[1];host.querySelector('.ritual-skip').textContent=labels[2];host.querySelector('.ritual-fallback').textContent=labels[3];
  host.dataset.progress=p.toFixed(4);
 }
 const lenis=new Lenis({duration:1.05,syncTouch:true,syncTouchLerp:.10,smoothWheel:true,anchors:true,prevent:node=>node.closest?.('[role="dialog"],dialog,.modal')});
 lenis.on('scroll',ScrollTrigger.update);
 const tick=t=>lenis.raf(t*1000);gsap.ticker.add(tick);
 const master=gsap.timeline({onUpdate:advance,scrollTrigger:{trigger:host,start:()=>`top ${document.querySelector('.app-header')?.offsetHeight||0}px`,end:()=>`+=${innerHeight*CONFIG.scrollScreens}`,scrub:CONFIG.scrub,pin:true,anticipatePin:1,invalidateOnRefresh:true}}).to(scrollInput,{p:1,duration:1,ease:'none'});
 function finish(){collapsed=true;master.scrollTrigger.getTween()?.kill();master.scrollTrigger.disable(true);master.pause();state.p=1;persist();text();host.dataset.collapsed='true'}
 function collapse(){
  collapseFrame=0;if(collapsed)return;
  // Remove the pin's scroll distance while keeping the same point of the
  // scene at the same viewport coordinate. Also resets Lenis' stale target.
  const before=host.getBoundingClientRect().top;
  finish();ScrollTrigger.refresh();lenis.resize();
  const delta=host.getBoundingClientRect().top-before;
  lenis.scrollTo(window.scrollY+delta,{immediate:true,force:true});
  ScrollTrigger.update();
 }
 function motion(){if(reduced.matches||wasComplete||collapsed){finish();if(reduced.matches)lenis.stop()}else{lenis.start();master.scrollTrigger.enable();ScrollTrigger.refresh()}}
 const languages=new MutationObserver(text);languages.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 reduced.addEventListener('change',motion);motion();text();
 return {state,lenis,master,renderText:text,refresh:()=>ScrollTrigger.refresh(),disable:finish,dispose(){persist();cancelAnimationFrame(collapseFrame);removeEventListener('pagehide',persist);reduced.removeEventListener('change',motion);languages.disconnect();master.scrollTrigger.kill();master.kill();gsap.ticker.remove(tick);lenis.destroy()}};
}
