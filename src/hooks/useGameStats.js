import {useCallback,useEffect,useRef,useState} from "react";
import {defaultStats,readStats,recordRound,STATS_KEY} from "../lib/games/rules.js";
export function useGameStats(){
  const [stats,setStats]=useState(defaultStats);
  const [storageAvailable,setStorageAvailable]=useState(true);
  const current=useRef(stats), persistent=useRef(true);
  const getStorage=()=>{try{return window.localStorage;}catch{return null;}};
  useEffect(()=>{
    const storage=getStorage();
    const refresh=()=>{current.current=readStats(storage);setStats(current.current);};
    refresh();
    const unavailable=()=>{persistent.current=false;setStorageAvailable(false);};
    if(!storage)unavailable();
    else {try{storage.getItem(STATS_KEY);}catch{unavailable();}}
    const onStorage=e=>{if(persistent.current&&(e.key===STATS_KEY||e.key===null))refresh();};
    window.addEventListener("storage",onStorage);
    return ()=>window.removeEventListener("storage",onStorage);
  },[]);
  const complete=useCallback(round=>{
    const storage=persistent.current?getStorage():null;
    let previous=current.current;
    try {if(storage && storage.getItem(STATS_KEY)!==null)previous=readStats(storage);}catch{}
    const next=recordRound(previous,round);
    current.current=next;setStats(next);
    try{if(!storage)throw new Error();storage.setItem(STATS_KEY,JSON.stringify(next));}
    catch{persistent.current=false;setStorageAvailable(false);}
  },[]);
  return {stats,storageAvailable,complete};
}
