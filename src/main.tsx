import React,{useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
function MusicPreview(){
 const [q,setQ]=useState('Hachalu Hundessa');
 const [res,setRes]=useState<any[]>([]);
 const [msg,setMsg]=useState('Search music. Play a free 30-second preview inside the app.');
 const [playing,setPlaying]=useState<any>(null);
 const [paused,setPaused]=useState(false);
 const [prog,setProg]=useState(0);
 const audio=useRef<HTMLAudioElement|null>(null);
 async function search(){
  setMsg('Searching free iTunes previews...');
  try{
   const r=await fetch('https://itunes.apple.com/search?term='+encodeURIComponent(q)+'&media=music&entity=song&limit=20');
   const d=await r.json();
   const list=(d.results||[]).filter((x:any)=>x.previewUrl);
   setRes(list);
   setMsg(list.length?list.length+' previews found. Tap Play. 30-second preview, not full song.':'No preview found for this song yet');
  }catch(e){setMsg('No preview found for this song yet');}
 }
 function play(x:any){
  if(playing&&playing.trackId===x.trackId&&audio.current){ if(audio.current.paused){audio.current.play();setPaused(false);}else{audio.current.pause();setPaused(true);} return; }
  setPlaying(x);setPaused(false);setProg(0);
  setTimeout(()=>{if(audio.current){audio.current.src=x.previewUrl;audio.current.play();}},50);
 }
 return <section style={{background:'#FFF7EA',color:'#2B1A12',padding:'28px 18px 90px',fontFamily:'Georgia,serif'}}>
  <div style={{maxWidth:900,margin:'0 auto'}}>
   <h2 style={{fontSize:34,margin:'0 0 8px'}}>Dhaggeeffadhu - Listen</h2>
   <p style={{fontSize:18}}>Free music previews inside the app. <b>30-second preview</b> only, not full song. Source: Apple iTunes Search API, no key.</p>
   <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
    <input aria-label='Search music previews' value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')search();}} style={{flex:'1 1 240px',fontSize:20,padding:'16px',borderRadius:16,border:'2px solid #D9A441'}} placeholder='Song or artist name'/>
    <button onClick={search} style={{background:'#9B2226',color:'#fff',fontSize:20,padding:'16px 28px',borderRadius:16,border:0,cursor:'pointer'}}>Search</button>
   </div>
   <p>{msg}</p>
   {playing&&<div style={{background:'#fff',border:'2px solid #D9A441',borderRadius:20,padding:18,margin:'16px 0'}}>
    <b style={{fontSize:22}}>{playing.trackName}</b><div>{playing.artistName} - 30-second preview</div>
    <progress value={prog} max={30} style={{width:'100%',height:22}}></progress>
    <div>{prog.toFixed(0)}s / 30s</div>
    <button onClick={()=>play(playing)} style={{background:'#2E6B4F',color:'#fff',fontSize:22,padding:'14px 34px',borderRadius:999,border:0,cursor:'pointer'}}>{paused?'Play':'Pause'}</button>
   </div>}
   <audio ref={audio} onTimeUpdate={e=>setProg((e.target as HTMLAudioElement).currentTime)} onEnded={()=>setPaused(true)} />
   <div style={{display:'grid',gap:12}}>
    {res.map((x:any)=><div key={x.trackId} style={{display:'flex',gap:14,alignItems:'center',background:'#fff',borderRadius:18,padding:14,border:'1px solid #ead9b8'}}>
     <img src={(x.artworkUrl100||'').replace('100x100','300x300')} alt='' width={72} height={72} style={{borderRadius:14}}/>
     <div style={{flex:1}}><b style={{fontSize:19}}>{x.trackName}</b><div>{x.artistName}</div><small>30-second preview</small></div>
     <button onClick={()=>play(x)} style={{background:'#9B2226',color:'#fff',fontSize:18,padding:'14px 22px',borderRadius:999,border:0,cursor:'pointer'}}>{playing&&playing.trackId===x.trackId&&!paused?'Pause':'Play'}</button>
    </div>)}
   </div>
   <p style={{marginTop:24}}>Prototype songs Si Jaaladha, Abdi Koo, Biyya Koo: prototype lyrics - no audio yet.</p>
  </div>
 </section>;
}
createRoot(document.getElementById('root')!).render(<><App/><MusicPreview/></>);
