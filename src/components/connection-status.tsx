'use client';
import { useSyncExternalStore } from 'react';
import './freshness-status.css';
function subscribe(update:()=>void){window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);};}
export function ConnectionStatus(){const online=useSyncExternalStore(subscribe,()=>navigator.onLine,()=>true);return online?null:<div role="status" className="connection-status">断网了。眼前这页还能看，先别刷新。</div>;}
