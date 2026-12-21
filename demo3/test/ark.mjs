import { createRequire } from 'module'; import path from 'path'; import os from 'os'; import fs from 'fs';
const { chromium } = createRequire(path.join(os.homedir(), 'node_modules/'))('playwright'); const [,, ut, ...f] = process.argv;
const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 1600, height: 450 * Math.ceil(f.length / 2) } });
await p.setContent('<body style="margin:0;display:grid;grid-template-columns:1fr 1fr">' + f.map(x => `<img style="width:800px;height:450px" src="data:image/jpeg;base64,${fs.readFileSync(x).toString('base64')}">`).join('')); await p.waitForTimeout(400); await p.screenshot({ path: ut, type: 'jpeg', quality: 85 }); await b.close();
