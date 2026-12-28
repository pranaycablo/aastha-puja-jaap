import React, { useEffect, useRef, useState } from 'react';
import type { Hands, Results } from '@mediapipe/hands';

type HandWindow = Window & { Hands?: typeof Hands };
let loader: Promise<typeof Hands> | undefined;
function loadHands() {
  if (!loader) {
    loader = new Promise<typeof Hands>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/hands/hands.js';
      script.onload = () => {
        const ctor = (window as HandWindow).Hands;
        if (ctor) resolve(ctor);
        else reject(new Error('Model unavailable'));
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
    loader.catch(() => { loader = undefined; });
  }
  return loader;
}

// Enhance local contrast only inside the detected palm. No template or synthetic lines.
function highlight(canvas: HTMLCanvasElement, points: Results['multiHandLandmarks'][number]) {
  const ctx = canvas.getContext('2d')!;
  const {width:w,height:h} = canvas;
  const poly = [0,1,2,5,9,13,17].map(i => [points[i].x*w, points[i].y*h]);
  const mask = new Path2D();
  poly.forEach(([x,y],i) => i ? mask.lineTo(x,y) : mask.moveTo(x,y));
  mask.closePath();
  const layer = document.createElement('canvas');
  layer.width=w; layer.height=h;
  const l = layer.getContext('2d')!;
  l.drawImage(canvas,0,0);
  const img = l.getImageData(0,0,w,h);
  const gray = new Uint8ClampedArray(w*h);
  for (let i=0; i<gray.length; i++) {
    const j=i*4;
    gray[i]=img.data[j]*0.299+img.data[j+1]*0.587+img.data[j+2]*0.114;
  }
  const r=Math.max(2,Math.round(Math.min(w,h)/160));
  for (let y=r; y<h-r; y++) for (let x=r; x<w-r; x++) {
    const i=y*w+x;
    const mean=(gray[i-r]+gray[i+r]+gray[i-w*r]+gray[i+w*r])/4;
    const tone=gray[i]+2*(gray[i]-mean);
    img.data[4*i]=img.data[4*i+1]=img.data[4*i+2]=tone;
  }
  l.putImageData(img,0,0);
  ctx.save();
  ctx.clip(mask);
  ctx.drawImage(layer,0,0);
  ctx.restore();
  ctx.fillStyle='#00ebd1';
  ctx.strokeStyle='#14353a';
  for (const p of points) {
    ctx.beginPath();
    ctx.arc(p.x*w,p.y*h,Math.max(2,w/140),0,Math.PI*2);
    ctx.fill(); ctx.stroke();
  }
}

export function OfflinePalmViewer({hi}:{hi:boolean}) {
  const output=useRef<HTMLCanvasElement>(null);
  const [state,setState]=useState<'idle'|'busy'|'ok'|'retry'|'error'>('idle');
  const generation=useRef(0);
  useEffect(()=>()=>{generation.current++;},[]);
  function clear() {
    generation.current++;
    if (output.current) output.current.width=0;
    setState('idle');
  }
  async function inspect(file:File) {
    clear();
    const token=generation.current;
    setState('busy');
    let model:Hands|undefined;
    let photo:ImageBitmap|undefined;
    try {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size>12*1024*1024) {
        setState('retry'); return;
      }
      photo=await createImageBitmap(file);
      if (token!==generation.current) return;
      const canvas=document.createElement('canvas');
      const ratio=Math.min(1,960/Math.max(photo.width,photo.height));
      canvas.width=Math.round(photo.width*ratio);
      canvas.height=Math.round(photo.height*ratio);
      canvas.getContext('2d')!.drawImage(photo,0,0,canvas.width,canvas.height);
      photo.close(); photo=undefined;
      const Detector=await loadHands();
      if (token!==generation.current) return;
      model=new Detector({locateFile:name=>'/hands/'+name});
      model.setOptions({maxNumHands:2,modelComplexity:0,minDetectionConfidence:0.75});
      const hands:Results['multiHandLandmarks']=[];
      model.onResults(result=>{hands.push(...(result.multiHandLandmarks || []));});
      await model.send({image:canvas});
      if (token!==generation.current || !output.current) return;
      const points=hands[0];
      if(hands.length!==1 || points?.length!==21 ||
        points.some(p=>!(p.x>0 && p.x<1 && p.y>0 && p.y<1)) ||
        Math.hypot(points[0].x-points[9].x,points[0].y-points[9].y)<0.14) {
        setState('retry'); return;
      }
      highlight(canvas,points);
      const dest=output.current;
      dest.width=canvas.width; dest.height=canvas.height;
      dest.getContext('2d')!.drawImage(canvas,0,0);
      setState('ok');
    } catch {
      if(token===generation.current) setState('error');
    } finally {
      photo?.close();
      await model?.close().catch(()=>{});
    }
  }
  return <section className="rounded-2xl bg-white border border-orange-200 p-4 space-y-3 text-sm text-stone-800">
    <h3 className="font-bold text-orange-900">{hi?'हथेली करीब से देखें':'Explore your palm'}</h3>
    <p>{hi?'एक खुली हथेली की साफ़ तस्वीर चुनें। जाँच फोन पर होती है। ऐप फोटो सेव या अपलोड नहीं करता।':'Choose a clear photo of one open palm. Processing stays on this device. The app does not save or upload the photo.'}</p>
    <input aria-label={hi?'हथेली की तस्वीर':'Palm photo'} className="block w-full text-xs" type="file"
      accept="image/jpeg,image/png,image/webp" disabled={state==='busy'} onChange={e=>{
        const file=e.target.files?.[0]; e.target.value=''; if(file) void inspect(file);
      }}/>
    <p role="status" className="text-xs leading-relaxed">
      {state==='busy' && (hi?'हाथ पहचान रहे हैं…':'Detecting a hand…')}
      {state==='retry' && (hi?'एक हाथ पूरा और पास से दिखाएँ। JPG, PNG या WebP, अधिकतम 12 MB।':'Show one complete hand closer to the camera. JPG, PNG or WebP up to 12 MB.')}
      {state==='error' && (hi?'इस डिवाइस पर जाँच पूरी नहीं हुई। नीचे परिचय पढ़ सकते हैं।':'Detection failed on this device. The guide remains available.')}
      {state==='ok' && (hi?'हाथ के 21 बिंदु मिले। बीच का हिस्सा अधिक स्पष्ट किया है। मॉडल हथेली और हाथ की पीठ में भेद या रेखाओं का अर्थ तय नहीं करता।':'21 hand points detected. Centre contrast enhanced. The model cannot distinguish palm from back or interpret creases.')}
    </p>
    <canvas ref={output} hidden={state!=='ok'} className="max-w-full rounded-xl" />
    {state!=='idle' && <button type="button" className="rounded-xl bg-orange-100 p-3 font-bold" onClick={clear}>{hi?'फोटो हटाएँ':'Clear photo'}</button>}
  </section>;
}
