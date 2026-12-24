(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
 document.documentElement.classList.add('js');
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 let manuallyPaused=false;
 const motion=$('#motion-toggle');
 const applyMotion=()=>{
  const reduced=preference.matches,paused=reduced||manuallyPaused;
  document.body.classList.toggle('motion-paused',paused);
  document.documentElement.style.scrollBehavior=paused?'auto':'';
  if(motion){
   motion.setAttribute('aria-pressed',String(paused));
   motion.disabled=reduced;
   const label=$('.motion-label',motion);
   if(label)label.textContent=reduced?'Reduced motion':paused?'Play motion':'Pause motion';
   if(reduced)motion.title='Motion follows your device’s reduced-motion setting.';else motion.removeAttribute('title');
  }
  window.dispatchEvent(new CustomEvent('bbe:motion',{detail:{paused}}));
 };
 motion?.addEventListener('click',()=>{if(!preference.matches){manuallyPaused=!manuallyPaused;applyMotion();}});
 preference.addEventListener('change',applyMotion);
 applyMotion();window.addEventListener('load',applyMotion,{once:true});
 const header=$('.site-header');let scrollPending=false;
 const scrollUpdate=()=>{header?.classList.toggle('scrolled',scrollY>110);scrollPending=false;};
 window.addEventListener('scroll',()=>{if(!scrollPending){scrollPending=true;requestAnimationFrame(scrollUpdate);}},{passive:true});scrollUpdate();
 const menu=$('#mobile-nav'),menuToggle=$('.menu-toggle');
 const closeMenu=()=>{if(!menu||!menuToggle)return;menu.hidden=true;menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Open navigation');document.body.classList.remove('menu-open');};
 menuToggle?.addEventListener('click',()=>{if(!menu)return;const open=menu.hidden;menu.hidden=!open;menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');document.body.classList.toggle('menu-open',open);});
 if(menu)$$('a',menu).forEach(a=>a.addEventListener('click',closeMenu));
 const drop=$('#capabilities-dropdown'),trigger=$('#capabilities-menu');
 const closeDrop=()=>{if(drop&&trigger){drop.hidden=true;trigger.setAttribute('aria-expanded','false');}};
 trigger?.addEventListener('click',()=>{if(!drop)return;drop.hidden=!drop.hidden;trigger.setAttribute('aria-expanded',String(!drop.hidden));});
 document.addEventListener('click',e=>{if(!e.target.closest('.nav-dropdown'))closeDrop();});
 document.addEventListener('focusin',e=>{if(!e.target.closest('.nav-dropdown'))closeDrop();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(menu&&!menu.hidden){closeMenu();menuToggle.focus();}if(drop&&!drop.hidden){closeDrop();trigger.focus();}}if(e.key==='Tab'&&menu&&!menu.hidden){const links=$$('a',menu);if(!e.shiftKey&&document.activeElement===links.at(-1)){e.preventDefault();menuToggle.focus();}else if(e.shiftKey&&document.activeElement===menuToggle){e.preventDefault();links.at(-1).focus();}}});
 matchMedia('(min-width:801px)').addEventListener('change',e=>{if(e.matches)closeMenu();else closeDrop();});
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.06,rootMargin:'0px 0px -15px 0px'});$$('.reveal').forEach(el=>observer.observe(el));}else{$$('.reveal').forEach(el=>el.classList.add('visible'));}
 const tabs=$$('.service-tab');const labels={restore:'ROBOTIC RECONDITIONING',inspect:'ULTRASONIC INSPECTION',analyse:'PHASED-ARRAY INSPECTION'};
 function setMode(mode,focus=false){if(!labels[mode])return;tabs.forEach(t=>{const active=t.dataset.mode===mode;t.classList.toggle('active',active);t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;$('.service-plus',t).textContent=active?'−':'+';const panel=$('#'+t.getAttribute('aria-controls'));if(panel)panel.hidden=!active;if(active&&focus)t.focus();});if($('#scene-label'))$('#scene-label').textContent=labels[mode];$('#railCanvas')?.setAttribute('aria-label','Concept illustration of '+labels[mode].toLowerCase()+'. Not inspection data.');window.dispatchEvent(new CustomEvent('bbe:mode',{detail:{mode}}));}
 tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>setMode(tab.dataset.mode));tab.addEventListener('keydown',e=>{let next;if(['ArrowDown','ArrowRight'].includes(e.key))next=(i+1)%tabs.length;if(['ArrowUp','ArrowLeft'].includes(e.key))next=(i-1+tabs.length)%tabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=tabs.length-1;if(next!==undefined){e.preventDefault();setMode(tabs[next].dataset.mode,true);}});});
 $$('[data-equipment]').forEach(button=>button.addEventListener('click',()=>{$$('[data-equipment]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});$$('[data-image]').forEach(el=>el.hidden=el.dataset.image!==button.dataset.equipment);}));
 const form=$('#enquiry-form');if(form){const status=$('#form-status');const fromUrl=new URLSearchParams(location.search).get('service');if(fromUrl&&[...$('#service').options].some(o=>o.value===fromUrl))$('#service').value=fromUrl;function enquiry(){const d=new FormData(form),get=n=>String(d.get(n)||'').trim();return{subject:'Railway engineering enquiry — '+get('service'),body:`Hello Bankey Bihari Engineers LLP,\n\nName: ${get('name')}\nEmail: ${get('email')}\nOrganisation: ${get('organisation')||'Not specified'}\nArea of interest: ${get('service')}\n\nRequirement:\n${get('message')}\n\nRegards,\n${get('name')}`};}form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const d=enquiry(),a=document.createElement('a');a.href='mailto:bankeybiharillp@gmail.com?subject='+encodeURIComponent(d.subject)+'&body='+encodeURIComponent(d.body);a.click();status.textContent='Email draft requested. Review and send it in your email app. If nothing opens, use Copy enquiry.';});$('#copy-enquiry').addEventListener('click',async()=>{if(!form.reportValidity())return;const d=enquiry(),text=`To: bankeybiharillp@gmail.com\nSubject: ${d.subject}\n\n${d.body}`;try{if(navigator.clipboard&&isSecureContext)await navigator.clipboard.writeText(text);else{const field=document.createElement('textarea');field.value=text;field.style.cssText='position:fixed;left:-9999px';document.body.append(field);field.select();const ok=document.execCommand('copy');field.remove();if(!ok)throw Error('Clipboard unavailable');}status.textContent='Enquiry copied. Paste it into an email to bankeybiharillp@gmail.com and send when ready.';}catch{status.textContent='Clipboard access is unavailable. Please email your requirement to bankeybiharillp@gmail.com.'}});$('.enquiry-fields',form).disabled=false;}
})();
