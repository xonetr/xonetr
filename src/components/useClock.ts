import {useEffect,useState} from "react";

export function useClock(){
  const [time,setTime]=useState("--:--:--");
  useEffect(()=>{
    const tick=()=>{
      const now=new Date();
      setTime([now.getHours(),now.getMinutes(),now.getSeconds()].map(value=>String(value).padStart(2,"0")).join(":"));
    };
    tick();
    const id=window.setInterval(tick,1000);
    return()=>window.clearInterval(id);
  },[]);
  return time;
}
