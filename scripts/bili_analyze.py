# -*- coding: utf-8 -*-
"""B站账号数据清洗+结构分类+命名规律分析 → 生成起名网 words.js"""
import json
import re
import sys
from collections import Counter, defaultdict

# ============ 命名结构分类 ============
CJK = r'一-鿿'
cjk_re = re.compile(f'[{CJK}]')

def classify_structure(name: str) -> str:
    """归入4类: 纯中文/中文+英文/英文+中文/纯英文, 其余归 其他"""
    has_cjk = bool(cjk_re.search(name))
    has_lat = bool(re.search(r'[A-Za-z]', name))
    if has_cjk and has_lat:
        if cjk_re.match(name):
            return '中文+英文'
        else:
            return '英文+中文'
    if has_cjk:
        return '纯中文'
    if has_lat:
        return '纯英文'
    return '其他'

# ============ 清洗规则(宽松) ============
def is_junk(name: str) -> bool:
    if not name: return True
    if len(name) > 30 or len(name) < 2: return True
    if re.match(r'^bili_\d+', name): return True       # 系统默认
    if re.fullmatch(r'\d+', name): return True          # 纯数字
    if re.fullmatch(r'[\W_]+', name): return True       # 纯符号
    if name in ('未填写','已注销','--未填写--','--已注销--','null','None','undefined'): return True
    return False

# ============ 主要流程 ============
def analyze():
    # 从抓取状态读所有分区
    try:
        d = json.load(open('bili_crawl_state.json', encoding='utf-8'))
    except FileNotFoundError:
        d = json.load(open('bilibili_users_10k.json', encoding='utf-8'))
    partitions = {k: v for k, v in d.items() if k != 'done'}

    # 分区名映射
    PART_NAMES = {
        '1':'动画','3':'音乐','129':'舞蹈','4':'游戏','36':'知识','188':'科技',
        '160':'生活','119':'鬼畜','155':'时尚','5':'娱乐','181':'影视','177':'纪录片',
        '23':'电影','11':'电视剧'
    }

    result = {}
    for rid, data in partitions.items():
        name = PART_NAMES.get(rid, rid)
        authors = [a for a in data.get('authors', []) if not is_junk(a)]
        if not authors:
            result[rid] = {"name": name, "ok": False}
            continue

        # 1. 命名结构分布
        struct = Counter(classify_structure(a) for a in authors)
        # 2. 高频中文字(滤掉助词/标点)
        cjk_freq = Counter()
        for a in authors:
            for ch in a:
                if '一' <= ch <= '鿿' and ch not in '的了吧呢啊哦嗯么之了是也和与在上有就都而及或小大':
                    cjk_freq[ch] += 1
        # 3. 英文词缀统计(取首尾的拉丁片段)
        eng_affix = Counter()
        for a in authors:
            if classify_structure(a) in ('中文+英文','英文+中文','纯英文'):
                for m in re.findall(r'[A-Za-z][A-Za-z0-9]{1,9}', a):
                    # 只看末尾词缀(如 xxPro/xxTech)
                    eng_affix[m.lower()] += 1

        # 4. 常见完整名字示例(每结构抽样)
        samples = defaultdict(list)
        for a in authors:
            st = classify_structure(a)
            if len(samples[st]) < 15 and a not in samples[st]:
                samples[st].append(a)

        result[rid] = {
            "name": name,
            "ok": True,
            "total": len(authors),
            "structure": dict(struct.most_common()),
            "top_chars": [ch for ch, _ in cjk_freq.most_common(80)],
            "top_affixes": [w for w, _ in eng_affix.most_common(40)],
            "samples": {k: v for k, v in samples.items()},
        }
        print(f"[{name} rid={rid}] 有效 {len(authors)} | 结构 {dict(struct)} | 高频字 {len(result[rid]['top_chars'])} | 词缀 {len(result[rid]['top_affixes'])}", flush=True)

    with open('bili_analysis.json', 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    print(f"\nSaved -> bili_analysis.json")
    return result

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    analyze()
