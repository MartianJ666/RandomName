# -*- coding: utf-8 -*-
"""单分区验证抓取器:用多个关键词+category_id,慢速翻页,按 typename 归类统计独立账号"""
import json
import sys
import time
from collections import Counter
from urllib.parse import quote

import bili_wbi as w

COOKIE = "buvid3=9F6ADC0B-A10B-11A7-BA38-60C2EE6BC88559524infoc; b_nut=1785333959; _uuid=19A4AD5E-105EF-F2E10-9CB4-1C2EEA4510310959639infoc; buvid_fp=3be14af35e1ade0fa9f276a6007ecfe4; buvid4=C7D21D80-3C88-1C55-FED4-A36B653E5DC761571-026072922-cFM+DXO9qJOdCxIZ5ja1oO2Dw/vbyBCt2KAQW5y8K5ynreGbt3jCHQVgz1zzQ297; bili_ticket=eyJhbGciOiJIUzI1NiIsImtpZCI6InMwMyIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3ODc5NDA3MjcsImlhdCI6MTc4NzY4MTQ2NywicGx0IjotMX0.ZmfL4P29LJDhQwzn-Z1rUXYDG0YZYMA0acCjV05Eu5A; bili_ticket_expires=1787940667; SESSDATA=b75b3410%2C1803233548%2C0dccd%2A82CjAId_CzBsjWCHJCEHLEpmtr-10xkVRS3NAV16odELztSY9n-9197NF0gwlPtDP-X2ASVmhPRE1hTnJlTzl0Tm8tX1JJMlkyU2MzMHZ0NE82WnNId3I3U05tZUhLQW53SlAwU1NVOHg2b0RMUVdJVllVMWh3U05udnpaRUJDM2VzMzJmOWZObXhnIIEC; bili_jct=a8f02ddfcca2ed8064b0eb96ef7c9f29; DedeUserID=1021497361; DedeUserID__ckMd5=9e5ca49ff07c1779; sid=4oqeojef; theme-tip-show=SHOWED; CURRENT_FNVAL=2000; home_feed_column=4; browser_resolution=1144-935; bp_t_offset_1021497361=1240572101966954496; b_lsid=29C2CEB9_1A03A20C1B9"
UA = w.UA


def curl_json(url, ref="https://search.bilibili.com/"):
    import subprocess
    cmd = ["curl", "-s", "-m", "25", "--compressed", "-H", f"User-Agent: {UA}",
           "-H", f"Cookie: {COOKIE}", "-H", f"Referer: {ref}", url]
    out = subprocess.run(cmd, capture_output=True).stdout.decode("utf-8", "replace")
    try:
        return json.loads(out)
    except Exception:
        return {"code": -999, "message": "HTML_VERIFY"}


_MIXIN = None


def get_mixin():
    global _MIXIN
    if _MIXIN is None:
        _MIXIN = w.fetch_nav()
    return _MIXIN


def search(kw, cid, page, ps=50, order="click"):
    p = w.enc_wbi({"search_type": "video", "keyword": kw, "category_id": cid,
                   "order": order, "page": page, "page_size": ps}, get_mixin())
    q = "&".join(f"{k}={quote(str(v))}" for k, v in p.items())
    return curl_json(f"https://api.bilibili.com/x/web-interface/search/type?{q}")


def crawl_keyword(kw, cid, n_pages, sleep=3.5, order="click"):
    """翻页抓一个关键词,返回 [{author,mid,typename}] 列表"""
    out = []
    for pg in range(1, n_pages + 1):
        for attempt in range(4):
            d = search(kw, cid, pg, 50, order)
            if d.get("code") == 0:
                break
            time.sleep(5)
        if d.get("code") != 0:
            print(f"  [kw={kw} p{pg}] fail {d.get('code')}", flush=True)
            continue
        res = d.get("data", {}).get("result", [])
        if not res:
            break
        for r in res:
            out.append({
                "author": (r.get("author") or "").strip(),
                "mid": r.get("mid"),
                "typename": r.get("typename"),
            })
        time.sleep(sleep)
    return out


if __name__ == "__main__":
    # 测试:音乐分区 cid=3, 3 个关键词各翻 5 页
    KEYWORDS = [("音乐", 3), ("钢琴", 3), ("翻唱", 3)]
    all_rows = []
    for kw, cid in KEYWORDS:
        print(f"== 关键词 '{kw}' ==", flush=True)
        rows = crawl_keyword(kw, cid, n_pages=5)
        print(f"   {len(rows)} 条", flush=True)
        all_rows.extend(rows)

    authors = list(dict.fromkeys(r["author"] for r in all_rows if r["author"]))
    print(f"\n3关键词×5页 共 {len(all_rows)} 条, 独立账号 {len(authors)} 个")
    # 看 typename 分布
    tn = Counter(r["typename"] for r in all_rows)
    print("typename 分布:", dict(tn.most_common(10)))
