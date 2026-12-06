'use strict';
const panels=[...document.querySelectorAll('[data-step]')];
const home=document.getElementById('home'),back=document.getElementById('back');
const message=document.getElementById('message'),email=document.getElementById('email');
const chinese=document.documentElement.lang.startsWith('zh');
let current=0;
const objectUrls=new Map();
const readyPhotos=new Set();
const photoNext=document.getElementById('photo-next');
const videoPlayer=document.querySelector('video');
function showAnimatedFallback(){
  if(!videoPlayer.isConnected)return;
  const fallback=new Image();fallback.className='animated';fallback.alt=videoPlayer.getAttribute('aria-label');
  fallback.src='../../../media/orange-duet-preview.webp';videoPlayer.replaceWith(fallback);
}
videoPlayer.addEventListener('error',showAnimatedFallback,{once:true});
videoPlayer.querySelector('source').addEventListener('error',showAnimatedFallback,{once:true});
if(videoPlayer.error||videoPlayer.networkState===HTMLMediaElement.NETWORK_NO_SOURCE)showAnimatedFallback();
function show(step){
  if(step<0||step>=panels.length)return;
  current=step;
  for(const [i,p] of panels.entries())p.hidden=i!==step;
  home.hidden=step!==0; back.hidden=step===0;
  message.textContent='';
  const video=document.querySelector('video');
  if(video && step===0){video.play().catch(()=>{});}else{video?.pause();}
  panels[step].querySelector('h1,h2').focus({preventScroll:true});
  window.scrollTo(0,0);
}
back.addEventListener('click',()=>show(current-1));
for(const next of document.querySelectorAll('[data-next]'))next.addEventListener('click',()=>show(current+1));
for(const field of document.querySelectorAll('[data-photo]')){
  field.addEventListener('change',()=>{
    const file=field.files[0];if(!file)return;
    const slot=field.closest('.slot'),old=objectUrls.get(field);
    readyPhotos.delete(field);photoNext.disabled=true;slot.querySelector('img')?.remove();slot.querySelector('.empty').hidden=false;
    if(old)URL.revokeObjectURL(old);objectUrls.delete(field);
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024){
      message.textContent=chinese?'请选择 10 MB 以内的 JPG、PNG 或 WebP 图片。':'Choose a JPG, PNG or WebP image up to 10 MB.';field.value='';return;
    }
    const url=URL.createObjectURL(file),img=new Image();img.alt=field.getAttribute('aria-label');
    img.onload=()=>{if(objectUrls.get(field)!==url)return;const prev=slot.querySelector('img');if(prev)prev.remove();slot.querySelector('.empty').hidden=true;slot.prepend(img);readyPhotos.add(field);photoNext.disabled=readyPhotos.size!==2;message.textContent='';};
    img.onerror=()=>{if(objectUrls.get(field)!==url)return;message.textContent=chinese?'无法读取这张图片，请重新选择。':'Could not read that image. Choose another.';};
    objectUrls.set(field,url);img.src=url;
  });
}
document.getElementById('email-next').addEventListener('click',()=>{email.value=email.value.trim();if(email.reportValidity())show(3);});
email.addEventListener('keydown',event=>{if(event.key==='Enter')document.getElementById('email-next').click();});
document.getElementById('sample').addEventListener('click',()=>{email.value='preview@example.com';show(3);});
document.getElementById('finish').addEventListener('click',()=>{
 const plan=document.querySelector('input[name="plan"]:checked').closest('label');
 document.getElementById('chosen').textContent=['b','.price','.renew'].map(s=>plan.querySelector(s).textContent).join(' · ');
 show(4);
});
document.getElementById('restart').addEventListener('click',()=>{
 for(const [field,url] of objectUrls){URL.revokeObjectURL(url);field.value='';}
 objectUrls.clear();readyPhotos.clear();photoNext.disabled=true;
 for(const slot of document.querySelectorAll('.slot')){slot.querySelector('img')?.remove();slot.querySelector('.empty').hidden=false;}
 email.value='';document.querySelector('input[name="plan"][value="1"]').checked=true;show(0);
});
