const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH);
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await browser.newPage();
 const html=fs.readFileSync('../frontend/pages-html/index.html','utf8');
 const code=await page.evaluate(html=>{
   const doc=new DOMParser().parseFromString(html,'text/html');
   const names={class:'className',tabindex:'tabIndex',fetchpriority:'fetchPriority',autocomplete:'autoComplete',minlength:'minLength',maxlength:'maxLength',for:'htmlFor'};
   const routes={'index.html':'/','menu/index.html':'/menu','order/index.html':'/order','profile/index.html':'/profile'};
   function node(el){
    if(el.nodeType===3)return el.textContent.trim()?'{'+JSON.stringify(el.textContent)+'}':'';
    if(el.nodeType!==1)return '';
    if(el.id==='coffee-stage')return '<CoffeeScene/>';
    if(el.id==='popular-products')return '<div className="product-showcase" id="popular-products">{["cappuccino","icedlatte","matcha"].map(id=><Product key={id} product={products.find(p=>p.id===id)} immersive/>)}</div>';
    const tag=el.tagName.toLowerCase(),attrs=[];
    for(const a of el.attributes){
     if(a.name.startsWith('data-'))continue;
     let value=a.value;
     if(a.name==='src')value='/'+value;
     if(a.name==='href')value=routes[value]||value;
     if(a.name==='required'){attrs.push('required');continue;}
     attrs.push((names[a.name]||a.name)+'='+JSON.stringify(value));
    }
    if(el.hasAttribute('data-add'))attrs.push('onClick={()=>setSelected(products.find(p=>p.id==='+JSON.stringify(el.dataset.add)+'))}');
    if(el.hasAttribute('data-booking-form'))attrs.push('onSubmit={book}');
    let children=[...el.childNodes].map(node).join('');
    if(el.dataset.i18n)children='{t('+JSON.stringify(el.dataset.i18n)+')}';
    if(el.dataset.i18nHtml)children='<RichText text={t('+JSON.stringify(el.dataset.i18nHtml)+')}/>';
    if(el.dataset.icon)children='<Icon name='+JSON.stringify(el.dataset.icon)+'/>';
    let result='<'+tag+' '+attrs.join(' ')+( ['input','img','br'].includes(tag)?'/>':'>'+children+'</'+tag+'>');
    if(el.classList.contains('story'))result+='<Gallery/><Reviews/>';
    return result;
   }
   return [...doc.querySelector('main').children].map(node).join('\n');
 },html);
 console.log(JSON.stringify(code));
 }finally{await browser.close();}
})();
