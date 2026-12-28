/** 地址里 # 后面那一条：进来时处理一次，在本页再跳时再处理。 */
export function onHash(open: (id: string) => void) {
  const read = () => { const id = decodeURIComponent(window.location.hash.slice(1)); if (id) open(id); };
  read(); window.addEventListener("hashchange", read);
  return () => window.removeEventListener("hashchange", read);
}
