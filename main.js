  const BIN='69f29e0436566621a809686a', KEY='$2a$10$RLU/wJD20SoxibvcKmpOVedm8OSCKEtwCbCBiAj4l1PDPkYHDHOhi';
  const API=`https://api.jsonbin.io/v3/b/${BIN}`;
  const CLOUDS={
    white:['cloud-1.png','cloud-2.png','cloud-3.png','cloud-6.png','cloud-7.png','cloud-8.png','cloud-9.png','cloud-10.png'],
    grey:['D-cloud-1.png','D-cloud-2.png','D-cloud-3.png','D-cloud-6.png','D-cloud-7.png','D-cloud-8.png','D-cloud-9.png','D-cloud-10.png'],
    black:['DD-cloud-1.png','DD-cloud-2.png','DD-cloud-3.png','DD-cloud-6.png','DD-cloud-7.png','DD-cloud-8.png','DD-cloud-9.png','DD-cloud-10.png']
  };
  const p=f=>`assets/${f}`;
  const normalizeSrc=src=>src?src.replace(/^(?:assets\/)+/,'assets/'):'assets/cloud-1.png';
  const getTimeSegment=hour=>hour>=5&&hour<11?'morning':hour>=11&&hour<17?'afternoon':hour>=17&&hour<20?'evening':'night';
  const setTimeBackground=()=>{
    const hour=new Date().getHours();
    const seg=getTimeSegment(hour);
    const body=document.body;
    body.style.transition='background 0.6s ease';
    switch(seg){
      case 'morning': body.style.background='linear-gradient(180deg, #a3d8ff 0%, #dff4ff 60%, #f7f2d6 100%)'; break;
      case 'afternoon': body.style.background='linear-gradient(180deg, #7fc7ff 0%, #a0e0ff 55%, #d5f3ff 100%)'; break;
      case 'evening': body.style.background='linear-gradient(180deg, #ffb87d 0%, #7b87ff 55%, #1f2f5c 100%)'; break;
      default: body.style.background='linear-gradient(180deg, #131b3a 0%, #22335b 45%, #081021 100%)';
    }
    body.dataset.timeSegment=seg;
  };
  setTimeBackground();
  setInterval(setTimeBackground, 60000);
  let cache=null, page=0, color='white', picked=p(CLOUDS.white[0]);

  function renderCarousel(){
    const list=CLOUDS[color],s=page*3,el=document.getElementById('carousel');
    el.innerHTML='';
    list.slice(s,s+3).forEach(f=>{
      const d=document.createElement('div');d.className='slide'+(p(f)===picked?' on':'');
      const i=document.createElement('img');i.src=p(f);d.appendChild(i);
      d.onclick=()=>{picked=p(f);document.querySelectorAll('.slide').forEach(x=>x.classList.remove('on'));d.classList.add('on')};
      el.appendChild(d);
    });
    document.getElementById('prev').disabled=page===0;
    document.getElementById('next').disabled=s+3>=list.length;
  }
  function setColor(c){color=c;page=0;picked=p(CLOUDS[c][0]);renderCarousel()}
  document.querySelectorAll('input[name="cc"]').forEach(r=>r.addEventListener('change',()=>r.checked&&setColor(r.value)));
  document.getElementById('prev').onclick=()=>{if(page>0){page--;renderCarousel()}};
  document.getElementById('next').onclick=()=>{if(page<Math.ceil(CLOUDS[color].length/3)-1){page++;renderCarousel()}};

  const tog=(id,on)=>document.getElementById(id).classList.toggle('on',on);
  document.getElementById('post-btn').onclick=()=>{
    tog('overlay',true);tog('upload-div',true);
    setColor('white');document.querySelector('input[name="cc"][value="white"]').checked=true;
  };
  document.getElementById('about-btn').onclick=()=>{
    tog('detail-overlay',true);tog('about-box',true);
  };
  function closeUpload(){tog('overlay',false);tog('upload-div',false)}
  document.getElementById('close-btn').onclick=closeUpload;
  document.getElementById('overlay').onclick=closeUpload;

  async function getDreams(){
    if(cache)return cache;
    const r=await fetch(API+'/latest',{headers:{'X-Master-Key':KEY}});
    cache=(await r.json()).record.dreams||[];
    return cache;
  }
  async function putDreams(dreams){
    const r=await fetch(API,{method:'PUT',headers:{'Content-Type':'application/json','X-Master-Key':KEY},body:JSON.stringify({dreams})});
    if(r.ok)cache=dreams;
  }

  function placeClouds(dreams){
    const scene=document.getElementById('scene');
    scene.innerHTML='';
    const cols=3,rows=Math.ceil(dreams.length/cols);
    const h=Math.max(window.innerHeight,rows*280+120);
    scene.style.height=h+'px';
    document.body.style.overflow=dreams.length>cols?'auto':'hidden';
    dreams.forEach((d,i)=>{
      const col=i%cols,row=Math.floor(i/cols);
      const lx=(col/cols)*85+5+Math.sin(i*2.7)*8;
      const ty=((row/Math.max(rows,1))*85+5+Math.cos(i*1.9)*6)/100*h;
      const el=document.createElement('div');el.className='cloud';
      el.style.cssText=`left:${Math.min(Math.max(lx,2),88)}%;top:${ty}px;--size:${130+Math.sin(i*1.3)*30}px;--dur:${4+(i%5)*.7}s;--delay:-${i*.6}s;--bob-height:-${12+(i%4)*5}px;--opacity:${.75+Math.sin(i*.8)*.2}`;
      const img=document.createElement('img');img.src=normalizeSrc(d[2]);img.alt='cloud';
      el.appendChild(img);
      el.onclick=()=>{
        document.getElementById('d-img').src=normalizeSrc(d[2]);
        document.getElementById('d-title').textContent=d[4]||'A Dream';
        document.getElementById('d-body').textContent=d[0];
        document.getElementById('d-meta').textContent=d[3]?`Posted at ${d[3]}`:'';
        tog('detail-overlay',true);tog('detail-box',true);
      };
      scene.appendChild(el);
    });
  }

  function closeDetail(){tog('detail-overlay',false);tog('detail-box',false);tog('about-box',false)}
  document.getElementById('detail-close').onclick=closeDetail;
  document.getElementById('detail-overlay').onclick=closeDetail;
  document.getElementById('about-close').onclick=closeDetail;

  document.getElementById('upload-btn').onclick=async()=>{
    const title=document.getElementById('dream-title').value.trim();
    const text=document.getElementById('dream-text').value.trim();
    if(!text)return alert('Please write your dream first!');
    const btn=document.getElementById('upload-btn');
    btn.textContent='Uploading…';btn.disabled=true;
    const t=new Date(),time=`${t.getHours()}:${String(t.getMinutes()).padStart(2,'0')}`;
    await putDreams([...(cache||await getDreams()),[text,color,picked,time,title||'A Dream']]);
    btn.textContent='Upload dream';btn.disabled=false;
    document.getElementById('dream-title').value='';
    document.getElementById('dream-text').value='';
    closeUpload();
    placeClouds(cache);
  };

  getDreams().then(placeClouds);