# -*- coding: utf-8 -*-
"""B站 WBI 签名工具 + 按分区搜索抓取UP主"""
import json
import re
import hashlib
import time
import subprocess

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
COOKIE = "buvid3=1B0A4F7A-423E-528B-3EF8-49125F6802EF71004infoc; b_nut=1750000000; buvid4=9EDDE8DA-3147-A017-9563-C9BF4E88D8B471004-026082601"

# WBI mixin key 置换表(公开算法)
MIXIN_KEY_ENC_TAB = [
    46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35, 27, 43, 5, 49,
    33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13, 37, 48, 7, 16, 24, 55, 40,
    61, 26, 17, 0, 1, 60, 51, 30, 4, 22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11,
    36, 20, 34, 44, 52,
]


def get_mixin_key(img_key: str, sub_key: str) -> str:
    orig = img_key + sub_key
    return "".join(orig[i] for i in MIXIN_KEY_ENC_TAB)[:32]


def fetch_nav():
    cmd = ["curl", "-s", "-m", "20", "--compressed", "-H", f"User-Agent: {UA}",
           "-H", f"Cookie: {COOKIE}",
           "https://api.bilibili.com/x/web-interface/nav"]
    out = subprocess.run(cmd, capture_output=True).stdout.decode("utf-8", "replace")
    d = json.loads(out)["data"]
    img = re.search(r"/([^/]+)\.png", d["wbi_img"]["img_url"]).group(1)
    sub = re.search(r"/([^/]+)\.png", d["wbi_img"]["sub_url"]).group(1)
    return get_mixin_key(img, sub)


def enc_wbi(params: dict, mixin_key: str) -> dict:
    params = dict(params)
    params["wts"] = int(time.time())
    params = dict(sorted(params.items()))
    query = "&".join(f"{k}={v}" for k, v in params.items())
    params["w_rid"] = hashlib.md5((query + mixin_key).encode()).hexdigest()
    return params


def curl_json(url, referer):
    cmd = ["curl", "-s", "-m", "25", "--compressed", "-H", f"User-Agent: {UA}",
           "-H", f"Cookie: {COOKIE}", "-H", f"Referer: {referer}", url]
    out = subprocess.run(cmd, capture_output=True).stdout.decode("utf-8", "replace")
    try:
        return json.loads(out)
    except Exception:
        return {"code": -999, "message": f"bad json: {out[:60]!r}"}


if __name__ == "__main__":
    mixin = fetch_nav()
    print("mixin key:", mixin)
    # 测试搜索接口
    params = enc_wbi({"search_type": "video", "category_id": 3, "order": "click", "page": 1, "page_size": 20}, mixin)
    q = "&".join(f"{k}={v}" for k, v in params.items())
    url = f"https://api.bilibili.com/x/web-interface/search/type?{q}"
    d = curl_json(url, "https://search.bilibili.com/")
    print("code:", d.get("code"), "msg:", d.get("message"))
    if d.get("code") == 0:
        data = d.get("data", {})
        print("numResults:", data.get("numResults"), "numPages:", data.get("numPages"))
        res = data.get("result", [])
        print("page results:", len(res))
        for r in res[:3]:
            print("  -", r.get("author"), "|", r.get("title", "")[:30].replace("\n", ""))
    else:
        print("data:", str(d)[:300])
