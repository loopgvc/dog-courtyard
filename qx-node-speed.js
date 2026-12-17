/*
[task_local]
event-interaction https://raw.githubusercontent.com/loopgvc/dog-courtyard/main/qx-node-speed.js, tag=节点带宽测速, img-url=speedometer.system, enabled=true
长按节点执行，测该节点下载带宽（约10MB流量）
*/
const node = (typeof $environment !== "undefined" && $environment.params) || "";
const urls = [
  "https://cachefly.cachefly.net/1mb.test",
  "https://speed.cloudflare.com/__down?bytes=1000000"
];
let urlIdx = 0;
const rounds = 10;
let totalBytes = 0;
let doneRounds = 0;
let start = Date.now();

function finish(ok, extra) {
  const sec = (Date.now() - start) / 1000;
  let html;
  if (ok && totalBytes > 0) {
    const mbps = totalBytes * 8 / sec / 1000000;
    const mbs = totalBytes / sec / 1000000;
    html = "<br><b>下载带宽：" + mbps.toFixed(1) + " Mbps</b><br><br>" +
      "约 " + mbs.toFixed(2) + " MB/s<br><br>" +
      "测了 " + (totalBytes/1000000).toFixed(1) + " MB，用时 " + sec.toFixed(1) + " 秒<br><br>" +
      "<font color=#6959CD><b>节点</b> ➟ " + node + "</font>";
  } else {
    html = "<br>🛑 测速失败" + (extra ? "：" + extra : "") + "<br><br>节点 ➟ " + node;
  }
  html = '<p style="text-align:center;font-family:-apple-system;font-size:large;">' + html + "</p>";
  $done({title: "🚀 节点带宽测速", htmlMessage: html});
}

function run() {
  if (doneRounds >= rounds) return finish(true);
  const sep = urls[urlIdx].indexOf("?") >= 0 ? "&" : "?";
  const req = {url: urls[urlIdx] + sep + "t=" + Date.now() + doneRounds, timeout: 15000, opts: node ? {policy: node} : {}};
  $task.fetch(req).then(resp => {
    if (!resp.body || resp.body.length < 100000) {
      if (doneRounds === 0 && urlIdx === 0) { urlIdx = 1; start = Date.now(); return run(); }
      return finish(doneRounds > 0, "返回数据太少");
    }
    totalBytes += resp.body.length;
    doneRounds++;
    run();
  }, reason => {
    if (doneRounds === 0 && urlIdx === 0) { urlIdx = 1; start = Date.now(); return run(); }
    finish(doneRounds > 0, (reason && reason.error) || "超时");
  });
}
run();
