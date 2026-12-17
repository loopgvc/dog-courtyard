/*
[task_local]
event-interaction https://raw.githubusercontent.com/loopgvc/dog-courtyard/main/qx-node-speed.js, tag=节点带宽测速, img-url=speedometer.system, enabled=true
长按节点执行，测该节点下载带宽（约30MB流量）
*/
const node = (typeof $environment !== "undefined" && $environment.params) || "";
const url = "https://cachefly.cachefly.net/10mb.test";
const rounds = 3;
let totalBytes = 0;
let doneRounds = 0;
const start = Date.now();

function finish(ok, extra) {
  const sec = (Date.now() - start) / 1000;
  let html;
  if (ok && totalBytes > 0) {
    const mbps = totalBytes * 8 / sec / 1000000;
    const mbs = totalBytes / sec / 1000000;
    html = "<br><b>下载带宽：" + mbps.toFixed(1) + " Mbps</b><br><br>" +
      "约 " + mbs.toFixed(2) + " MB/s<br><br>" +
      "测了 " + (totalBytes/1000000).toFixed(0) + " MB，用时 " + sec.toFixed(1) + " 秒<br><br>" +
      "<font color=#6959CD><b>节点</b> ➟ " + node + "</font>";
  } else {
    html = "<br>🛑 测速失败" + (extra ? "：" + extra : "") + "<br><br>节点 ➟ " + node;
  }
  html = '<p style="text-align:center;font-family:-apple-system;font-size:large;">' + html + "</p>";
  $done({title: "🚀 节点带宽测速", htmlMessage: html});
}

function run() {
  if (doneRounds >= rounds) return finish(true);
  const req = {url: url + "?t=" + Date.now() + doneRounds, timeout: 30000, opts: node ? {policy: node} : {}};
  $task.fetch(req).then(resp => {
    if (!resp.body || resp.body.length < 1000000) return finish(false, "返回数据太少");
    totalBytes += resp.body.length;
    doneRounds++;
    run();
  }, reason => finish(false, (reason && reason.error) || "超时"));
}
run();
