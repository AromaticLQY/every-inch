import Link from "next/link";

export default function NotFound() {
  return <div className="container lost"><h1>这条内容暂时找不到</h1><p>可能改了名字，也可能还没发布。</p><p><Link className="go" href="/">回去比一比 AI</Link><Link className="go" href="/methods">看所有方法</Link></p></div>;
}
