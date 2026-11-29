// Builds one Worker module from the editable public files. No dependencies.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const client = {};
vm.runInNewContext(fs.readFileSync('config.js', 'utf8'), {window: client});
const salon = client.CLIENT;
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml'};
const files = {};
const assets = fs.readdirSync('assets', {recursive:true}).map(p=>'assets/'+p).filter(p=>fs.statSync(p).isFile());
for (const p of ['index.html','admin.html','admin.js','script.js','style.css','config.js',...assets]) {
  const type = types[path.extname(p).toLowerCase()];
  if (!type) continue;
  const binary = type.startsWith('image/');
  files['/'+p.replaceAll(path.sep,'/')] = {type,binary,body:fs.readFileSync(p, binary?'base64':'utf8')};
}
const worker = fs.readFileSync('server/worker.mjs','utf8').replace("import { files, salon } from './bundle.mjs';", () =>
  'const files = '+JSON.stringify(files)+';\nconst salon = '+JSON.stringify(salon)+';');
fs.mkdirSync('dist/server',{recursive:true});
fs.writeFileSync('dist/server/index.js',worker);
