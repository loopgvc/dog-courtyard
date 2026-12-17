/*
[task_local]
event-interaction https://raw.githubusercontent.com/loopgvc/dog-courtyard/main/qx-node-speed.js?v=3, tag=节点带宽测速, img-url=speedometer.system, enabled=true
长按节点执行，测该节点下载带宽（约5MB流量）
*/
const node = (typeof $environment !== "undefined" && $environment.params) || "";
const start = Date.now();
let totalBytes = 0;
let okCount = 0;
let finished = 0;
const total = 5;

function finish() {
  const sec = (Date.now() - start) / 1000;
  let html;
  if (okCount > 0 && totalBytes > 0) {
    const mbps = totalBytes * 8 / sec / 1000000;
    html = "<br><b>下载带宽：" + mbps.toFixed(1) + " Mbps</b><br><br>" +
      "约 " + (mbps/8).toFixed(2) + " MB/s<br><br>" +
      "测了 " + (totalBytes/1000000).toFixed(1) + " MB，用时 " + sec.toFixed(1) + " 秒<br><br>" +
      "<font color=#6959CD><b>节点</b> ➟ " + node + "</font>";
  } else {
    html = "<br>🛑 测速失败<br><br>节点 ➟ " + node;
  }
  $done({title: "🚀 节点带宽测速", htmlMessage: '<p style="text-align:center;font-family:-apple-system;font-size:large;">' + html + "</p>"});
}

for (let i = 0; i < total; i++) {
  const req = {
    url: "https://speed.cloudflare.com/__down?bytes=1000000&t=" + Date.now() + i,
    opts: node ? {policy: node} : {}
  };
  $task.fetch(req).then(resp => {
    if (resp.body && resp.body.length > 100000) { totalBytes += resp.body.length; okCount++; }
    if (++finished >= total) finish();
  }, () => { if (++finished >= total) finish(); });
}
