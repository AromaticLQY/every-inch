/** 页面只用自己的脚本、样式和接口，别的来源一律不放行。Next 会在页面里写几段内联脚本，所以留着 unsafe-inline。静态版写在页面里，带服务器时写在响应头里。 */
export const POLICY = ["default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'", "img-src 'self' blob: data:", "font-src 'self'", "connect-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join("; ");
