# -*- coding: utf-8 -*-
"""从 bili_analysis.json 生成起名网真实词库 words.js(替换高频字/词缀,按分区)"""
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

analysis = json.load(open('bili_analysis.json', encoding='utf-8'))

# 分区 → 前端分区索引(与 words.js partitions 的 id 对应)
RID_MAP = {
    '1': 0,    # 动画
    '3': 1,    # 音乐
    '129': 2,  # 舞蹈
    '4': 3,    # 游戏
    '36': 4,   # 知识
    '188': 5,  # 科技
    '160': 6,  # 生活
    '119': 7,  # 鬼畜
    '155': 8,  # 时尚
    '5': 9,    # 娱乐
    '181': 10, # 影视
    '177': 11, # 纪录片
    '23': 12,  # 电影
    '11': 13,  # 电视剧
}
# 数据不足的分区 → 借相邻分区词库
FALLBACK = {
    '177': '36',   # 纪录片 ← 知识
    '23': '181',   # 电影 ← 影视
    '11': '181',   # 电视剧 ← 影视
}

# 从真实数据提取字符集(排除明显停用字)
STOP_CHARS = set('的一了是在不我你他她它们有就这都为与和及而或于上中下大小老少年天个之也子人说爱玩好')
def clean_chars(chars, n=40):
    out = []
    for ch in chars:
        if ch in STOP_CHARS or ch in '丶·-—':
            continue
        out.append(ch)
        if len(out) >= n:
            break
    return ''.join(out)

def clean_affixes(affixes, n=20):
    # 词缀:过滤明显无效的(单字母、纯表情)
    bad = set('aaeemccnbv')
    out = []
    for a in affixes:
        if len(a) < 2 or a in bad:
            continue
        out.append(a)
        if len(out) >= n:
            break
    return out

# 生成每个分区的 chars/affix
out_partitions = []
for rid, idx in RID_MAP.items():
    src = FALLBACK.get(rid, rid)
    a = analysis.get(src, {})
    if not a.get('ok'):
        continue
    chars = clean_chars(a['top_chars'])
    affixes = clean_affixes(a['top_affixes'])
    name = a['name']
    out_partitions.append({"id": int(rid), "name": name, "icon": "", "chars": chars, "affix": affixes})

# 输出到控制台供检查
for p in out_partitions:
    print(f"[{p['name']}] chars={p['chars']} affix={p['affix']}")

json.dump(out_partitions, open('bili_partitions_word.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(f"\n生成 {len(out_partitions)} 个分区的真实词库 -> bili_partitions_word.json")
