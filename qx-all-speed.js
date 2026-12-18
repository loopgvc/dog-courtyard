/*
[task_local]
event-interaction https://raw.githubusercontent.com/loopgvc/dog-courtyard/main/qx-all-speed.js?v=3, tag=全部节点带宽, img-url=speedometer.system, enabled=true
长按任意节点执行，测全部节点带宽并排名（约7MB流量，排名为粗测）
v3: 每节点4秒超时、整次6秒截止出结果，死节点不再拖到圈X掐掉（无有效内容）
*/
const nodes = [];
for (let i = 1; i <= 16; i++) nodes.push("CF官方优选" + i);
nodes.push("🇯🇵 免费-日本1-Ver.7","🇯🇵 免费-日本2-Ver.8","🇯🇵 免费-日本3-Ver.7","🇯🇵 免费-日本4-Ver.8","🇯🇵 免费-日本5-Ver.9","🇯🇵 免费-日本6-Ver.8","🇯🇵 免费-日本7-Ver.2");
const results = {};
let finished = false;

function finish() {
  if (finished) return;
  finished = true;
  const arr = nodes.map(n => ({ name: n, mbps: results[n] || 0 }));
  arr.sort((a, b) => b.mbps - a.mbps);
  const lines = arr.map((r, i) => (i + 1) + ". " + r.name + " — " + (r.mbps > 0 ? r.mbps.toFixed(1) + " Mbps" : "失败/超时")).join("<br>");
  $done({ title: "🚀 全部节点带宽（粗测）", htmlMessage: '<p style="text-align:left;font-family:-apple-system;font-size:medium;">' + lines + "<br><br>23个同时测会互相抢带宽，数字偏低，只看排名；单个节点准数用「节点带宽测速」。</p>" });
}
setTimeout(finish, 6000);

nodes.forEach(name => {
  const start = Date.now();
  let settled = false;
  setTimeout(() => { if (!settled) { settled = true; results[name] = 0; } }, 4000);
  $task.fetch({
    url: "https://cachefly.cachefly.net/10mb.test?t=" + Date.now() + Math.random(),
    headers: { "Range": "bytes=0-299999" },
    opts: { policy: name }
  }).then(resp => {
    if (settled) return;
    settled = true;
    const sec = (Date.now() - start) / 1000;
    const bytes = resp.body ? resp.body.length : 0;
    results[name] = bytes > 50000 ? bytes * 8 / sec / 1000000 : 0;
    if (Object.keys(results).length >= nodes.length) finish();
  }, () => {
    if (settled) return;
    settled = true;
    results[name] = 0;
    if (Object.keys(results).length >= nodes.length) finish();
  });
});
