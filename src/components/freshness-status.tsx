import { Clock3, Database } from 'lucide-react';
import type { PublicFreshness } from '../server/source-freshness';
import './freshness-status.css';

const labels = { unverified: '来源检查尚未接通', healthy: '已检查的来源保持更新', degraded: '部分来源暂时不可用', stale: '部分来源待重新检查' };
const date = (value:string|null) => value ? new Date(value).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}) : '暂无记录';
export function FreshnessStatus({value}:{value:PublicFreshness}) {
 return <details className="freshness-status"><summary><Database size={16}/><strong>{labels[value.health]}</strong><span>资料时效</span></summary><div className="freshness-detail"><div><Clock3 size={16}/><span>最近成功检查 <time dateTime={value.lastSuccessfulCheckAt??undefined}>{date(value.lastSuccessfulCheckAt)}</time></span></div><div><span>允许自动检查的来源</span><strong>{value.checkedSourceCount} / {value.monitoredSourceCount}</strong></div><p>当前展示已整理内容。成功检查来源不等于已验证产品；人工维护的资料以各条目的来源日期为准。更新时间为北京时间。</p></div></details>;
}
