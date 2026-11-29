/* RunRoute 라이브러리 캐시
   - cdnjs Leaflet, unpkg protomaps-leaflet: 버전 고정 URL → cache-first
   - region-hcmc.js(호치민 지역 자료): 캐시 먼저 보여 주고 뒤에서 새로 받아 둠(stale-while-revalidate)
   - OSM 표준 타일은 OSMF 타일 정책(오프라인 저장 금지)에 따라 저장하지 않음
   - 도로망 캐시(rr-osm-*)는 앱이 직접 관리 → 서비스 워커 업데이트 때 지우지 않음 */
const LIB="rr-lib-v3";
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("rr-lib-")&&k!==LIB)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener("fetch",e=>{const u=e.request.url;if(e.request.method!=="GET")return;
  if(u.startsWith("https://cdnjs.cloudflare.com/ajax/libs/leaflet/")||u.startsWith("https://unpkg.com/protomaps-leaflet@")){
    e.respondWith(caches.open(LIB).then(async c=>{const hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r;}));}
  else if(new URL(u).pathname.endsWith("/region-hcmc.js")&&new URL(u).origin===self.location.origin){
    e.respondWith(caches.open(LIB).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});
      const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r;}).catch(()=>null);
      if(hit){e.waitUntil(net);return hit;}const r=await net;return r||new Response("",{status:504});}));}
});
