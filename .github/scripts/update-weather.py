"""取石狮实时天气，写进仓库根目录的 weather.json。

主源是中国天气网石狮站实况 d1.weather.com.cn/sk_2d/101230510.html，
它会按 Referer/Origin 拦浏览器跨域请求，所以由 Actions 在服务端带正确
Referer 取；静态页读同目录的 weather.json 就没有跨域问题。
备用源 Open-Meteo 同时写进去，供页面交叉核对。
"""
import datetime
import json
import re
import urllib.request

OUT_PATH = "weather.json"

out = {
    "fetchedAt": datetime.datetime.now(
        datetime.timezone(datetime.timedelta(hours=8))
    ).isoformat(timespec="seconds")
}

try:
    req = urllib.request.Request(
        "https://d1.weather.com.cn/sk_2d/101230510.html",
        headers={
            "Referer": "https://www.weather.com.cn/",
            "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
            "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 "
            "Mobile/15E148 Safari/604.1",
        },
    )
    raw = urllib.request.urlopen(req, timeout=20).read().decode("utf-8", "ignore")
    m = re.search(r"var\s+dataSK\s*=\s*(\{.*?\});?\s*$", raw, re.S)
    if m:
        out["dataSK"] = json.loads(m.group(1))
except Exception as e:
    print("dataSK failed:", e)

try:
    req = urllib.request.Request(
        "https://api.open-meteo.com/v1/forecast?latitude=24.728&longitude=118.708"
        "&current=temperature_2m,weather_code,is_day,relative_humidity_2m,"
        "wind_speed_10m&timezone=Asia%2FShanghai",
        headers={"User-Agent": "Mozilla/5.0"},
    )
    out["openMeteo"] = json.loads(
        urllib.request.urlopen(req, timeout=20).read().decode("utf-8")
    )
except Exception as e:
    print("open-meteo failed:", e)

with open(OUT_PATH, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=2)
print("wrote", OUT_PATH, ":", json.dumps(out, ensure_ascii=False)[:300])
