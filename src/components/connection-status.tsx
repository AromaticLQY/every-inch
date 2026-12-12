'use client';
import { useSyncExternalStore } from 'react';
import './freshness-status.css';
function subscribe(update:()=>void){window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);};}
export function ConnectionStatus(){const online=useSyncExternalStore(subscribe,()=>navigator.onLine,()=>true);return online?null:<div role="status" className="connection-status">网络已断开。请保留当前页面，连接恢复后再保存或重新加载。</div>;}
