self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
const size=40810356,unit=1900000
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.url!==new URL('assets/videos/courtyard.mp4',self.registration.scope).href)return
 const range=req.headers.get('range'),m=range&&/^bytes=(\d+)-(\d*)$/.exec(range)
 const start=m?Number(m[1]):0,end=m&&m[2]?Math.min(size-1,Number(m[2])):size-1
 if(start>end){event.respondWith(new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}}));return}
 const headers={'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(end-start+1)}
 if(m)headers['Content-Range']='bytes '+start+'-'+end+'/'+size
 let pos=start
 const stream=new ReadableStream({async pull(c){
   const n=Math.floor(pos/unit),offset=n*unit
   const response=await fetch('assets/videos/court/part'+String(n).padStart(2,'0'))
   if(!response.ok)throw Error('Film segment '+n)
   const bytes=new Uint8Array(await response.arrayBuffer())
   if(bytes.length!==Math.min(unit,size-offset))throw Error('Incomplete segment')
   c.enqueue(bytes.subarray(pos-offset,end-offset+1))
   pos=offset+unit
   if(pos>end)c.close()
 }})
 event.respondWith(new Response(req.method==='HEAD'?null:stream,{status:m?206:200,headers}))
})
