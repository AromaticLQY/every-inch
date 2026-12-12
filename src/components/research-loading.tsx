export default function ResearchLoading() {
  return (
    <div className="container research-page" role="status" aria-live="polite">
      <div className="panel" style={{ padding: "28px", minHeight: 240 }}>
        <span className="eyebrow">正在读取</span>
        <h2>正在整理这项任务的资料</h2>
        <p className="muted">
          页面数据来自内容服务，结果与核验状态会一起显示。
        </p>
      </div>
    </div>
  );
}
