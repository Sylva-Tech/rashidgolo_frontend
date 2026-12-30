import { useEffect, useRef, useState } from 'react';
const sitekey=import.meta.env.VITE_TURNSTILE_SITE_KEY || '0x4AAAAAAHJt8-yueYFkohBG';
export default function Turnstile({onToken}) {
 const ref=useRef(null), callback=useRef(onToken); const [error,setError]=useState('');
 callback.current=onToken;
 useEffect(()=>{let active=true,widget; if(!sitekey){setError('Human verification is unavailable.');return;}
 const render=()=>{if(active&&ref.current&&window.turnstile)widget=window.turnstile.render(ref.current,{sitekey,action:'login',callback:t=>callback.current(t),'expired-callback':()=>callback.current(''),'error-callback':()=>{callback.current('');setError('Verification failed. Please reload and try again.');}});};
 let script=document.querySelector('script[data-turnstile]');
 if(window.turnstile)render(); else {if(!script){script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.dataset.turnstile='true';document.head.appendChild(script);}script.addEventListener('load',render);script.addEventListener('error',()=>setError('Unable to load human verification.')); }
 return()=>{active=false;script?.removeEventListener('load',render);if(widget)window.turnstile?.remove(widget);};
 },[]);
 return <><div ref={ref}/>{error&&<p role="alert">{error}</p>}</>;
}
