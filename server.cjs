const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const pages = ['index.html','styles.css','domain.js','bank.js','desk.js','app.js','assets/harbor.webp'];
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const server = http.createServer((req,res)=>{
  const pathname = new URL(req.url,'http://localhost').pathname;
  const file = pathname==='/'?'index.html':pathname.slice(1);
  if(!pages.includes(file) || !['GET','HEAD'].includes(req.method)){res.writeHead(404).end();return;}
  const bytes = fs.readFileSync(path.join(__dirname,file));
  res.writeHead(200,{'Content-Type':types[path.extname(file)],'Cache-Control':'no-store'});
  res.end(req.method==='HEAD'?undefined:bytes);
});
server.listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log('Alder Harbor demo at http://127.0.0.1:'+server.address().port));
