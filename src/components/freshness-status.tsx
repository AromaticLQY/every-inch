import { Clock3, Database } from 'lucide-react';
import type { PublicFreshness } from '../server/source-freshness';
import './freshness-status.css';

const labels = { unverified: '这些都是人工翻官网整理的，不会自动更新', healthy: '来源都能打开，最近查过', degraded: '有几个来源现在打不开', stale: '有几个来源该重查了' };
const date = (value:string|null) => value ? new Date(value).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}) : '还没有';
export function FreshnessStatus({value}:{value:PublicFreshness}) {
 return <details className="freshness-status"><summary><Database size={16}/><strong>{labels[value.health]}</strong><span>怎么查的</span></summary><div className="freshness-detail"><div><Clock3 size={16}/><span>上次自动检查：<time dateTime={value.lastSuccessfulCheckAt??undefined}>{date(value.lastSuccessfulCheckAt)}</time></span></div><div><span>可以自动检查的来源</span><strong>{value.checkedSourceCount} / {value.monitoredSourceCount}</strong></div><p>查过来源，只说明页面还在、内容没大变，不代表我们试过这个产品。时间是北京时间。</p></div></details>;
}
