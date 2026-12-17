/*
[task_local]
event-interaction https://raw.githubusercontent.com/loopgvc/dog-courtyard/main/qx-all-speed.js?v=2, tag=全部节点带宽, img-url=speedometer.system, enabled=true
长按任意节点执行，测全部节点带宽并排名（约5MB流量）
*/
const nodes = [];
for (let i=1;i<=16;i++) nodes.push("CF官方优选"+i);
nodes.push("🇯🇵 免费-日本1-Ver.7","🇯🇵 免费-日本2-Ver.8","🇯🇵 免费-日本3-Ver.7","🇯🇵 免费-日本4-Ver.8","🇯🇵 免费-日本5-Ver.9","🇯🇵 免费-日本6-Ver.8","🇯🇵 免费-日本7-Ver.2");
const results = [];
let idx = 0;
const batchSize = 23;

function finish() {
  results.sort((a,b)=>b.mbps-a.mbps);
  let lines = results.map((r,i)=> (i+1)+". "+r.name+" — "+(r.mbps>0?r.mbps.toFixed(1)+" Mbps":"失败")).join("<br>");
  $done({title:"🚀 全部节点带宽", htmlMessage:'<p style="text-align:left;font-family:-apple-system;font-size:medium;">'+lines+"</p>"});
}
function runBatch() {
  if (idx >= nodes.length) return finish();
  const batch = nodes.slice(idx, idx+batchSize);
  idx += batchSize;
  let done = 0;
  batch.forEach(name => {
    const start = Date.now();
    $task.fetch({url:"https://cachefly.cachefly.net/1mb.test?t="+Date.now()+Math.random(), headers:{"Range":"bytes=0-199999"}, opts:{policy:name}}).then(resp=>{
      const sec=(Date.now()-start)/1000;
      const bytes=resp.body?resp.body.length:0;
      results.push({name:name, mbps:bytes>50000?bytes*8/sec/1000000:0});
      if(++done>=batch.length) runBatch();
    }, ()=>{
      results.push({name:name, mbps:0});
      if(++done>=batch.length) runBatch();
    });
  });
}
runBatch();
