# -*- coding: utf-8 -*-
"""全分区 UP 主抓取器:关键词池 × {click,pubdate} × 翻页,按 typename 严格归类,目标每分区 1w"""
import json
import os
import sys
import time
from collections import defaultdict

import bili_crawl_one as c   # 复用 curl_json / crawl_keyword / get_mixin

# ============ 分区 → 该分区关键词池 ============
KEYWORD_POOL = {
    1: ["动画", "动漫", "新番", "动画短片", "手书", "MMD", "番剧解说", "op剪辑", "mad", "搞笑动画", "定格动画", "动画电影", "番剧推荐", "作画", "声优", "配音", "二次元", "动漫混剪", "动漫推荐", "BGM向", "动漫OP", "动漫ED"],
    3: ["音乐", "钢琴", "吉他", "小提琴", "古筝", "二胡", "翻唱", "翻跳", "原创音乐", "cover", "演唱会", "音乐现场", "现场live", "rap说唱", "电子音乐", "EDM", "古典音乐", "民谣", "摇滚", "国风", "粤语歌", "日语歌", "韩语歌", "音乐教学", "乐理", "K歌", "合唱", "交响乐", "钢琴曲", "吉他弹唱", "AI音乐"],
    129: ["舞蹈", "宅舞", "爵士舞", "街舞", "现代舞", "民族舞", "芭蕾", "肚皮舞", "国标舞", "KPOP舞蹈", "女团舞", "男团舞", "编舞", "广场舞", "舞蹈教学", "机械舞", "breaking", "popping", "locking", "jazz"],
    4: ["游戏", "游戏解说", "游戏攻略", "试玩", "单机游戏", "主机游戏", "独立游戏", "像素游戏", "rpg", "act游戏", "moba", "fps", "吃鸡", "王者荣耀", "英雄联盟", "原神", "星穹铁道", "明日方舟", "游戏实况", "speedrun", "游戏速通", "恐怖游戏", "休闲游戏", "益智游戏", "联机游戏", "电竞", "赛事", "攻略", "游戏mod", "游戏杂谈"],
    36: ["知识", "科普", "科学", "数学", "物理", "化学", "生物", "历史", "地理", "编程", "python", "java", "c语言", "算法", "人工智能", "机器学习", "心理学", "哲学", "经济", "金融", "法律", "医学", "农业", "文化", "人文", "外语", "英语学习", "教育", "考研", "高考"],
    188: ["科技", "数码", "手机", "电脑", "笔记本", "平板", "耳机", "音响", "无人机", "智能家居", "编程", "开发者", "极客", "评测", "开箱", "装机", "系统", "软件", "硬件", "芯片", "AI", "人工智能", "AR", "VR", "机器", "电子", "3D打印", "机器人", "科技新闻", "科普科技"],
    160: ["生活", "日常", "vlog", "美食", "探店", "旅游", "旅行", "手工", "绘画", "手账", "穿搭", "健身", "瑜伽", "养宠", "猫咪", "狗狗", "园艺", "收纳", "清洁", "汽车", "摩托车", "钓鱼", "运动", "篮球", "足球", "跑步", "马拉松", "户外", "露营", "生活技巧"],
    119: ["鬼畜", "鬼畜调教", "音MAD", "鬼畜视频", "meme", "梗百科", "鬼畜素材", "改歌词", "重新填词", "电音remix", "鬼畜节奏", "鬼畜鬼畜", "恶搞", "搞笑音MAD", "鬼畜全明星"],
    155: ["时尚", "穿搭", "美妆", "化妆", "护肤", "发型", "美甲", "时装", "走秀", "时尚搭配", "配饰", "高跟鞋", "汉服", "jk制服", "lolita", "潮流", "街拍", "搭配", "试色", "口红"],
    5: ["娱乐", "综艺", "明星", "演唱会", "相声", "小品", "脱口秀", "八卦", "娱乐新闻", "选秀", "真人秀", "极限挑战", "奔跑吧", "歌手", "演员", "粉丝应援", "娱乐盘点", "热门综艺", "娱乐搞笑", "明星日常"],
    181: ["影视", "电影解说", "影评", "影视剪辑", "影视杂谈", "预告片", "短片", "微电影", "电视剧解说", "美剧", "韩剧", "日剧", "国产剧", "老片", "恐怖片", "科幻片", "爱情片", "动作片", "动画电影", "影视盘点"],
    177: ["纪录片", "人文纪录片", "自然纪录片", "历史纪录片", "动物世界", "地球脉动", "美食纪录片", "科技纪录片", "社会纪录", "真实纪录", "纪实录", "探秘", "考古", "宇宙", "海洋", "动物", "植物", "科学纪录"],
    23: ["电影", "电影解说", "影评", "预告片", "新片", "院线", "大片", "经典电影", "科幻电影", "动画电影", "动作电影", "喜剧电影", "恐怖电影", "爱情电影", "剧情片", "纪录片电影", "观影"],
    11: ["电视剧", "国产剧", "美剧", "韩剧", "日剧", "泰剧", "英剧", "新剧", "剧集", "热播剧", "剧评", "追剧", "剧情", "古装剧", "现代剧", "悬疑剧", "言情剧", "穿越剧", "喜剧", "家庭剧"],
}

# 分区 → 属于该分区的 typename 白名单
TYPENAME_MAP = {
    1: ["动画", "动画短片", "手书", "MMD", "MAD", "综合"],
    3: ["演奏", "翻唱", "音乐综合", "音乐现场", "乐评盘点", "原创音乐", "MV", "电音", "音乐教学", "演唱", "音乐"],
    129: ["宅舞", "舞蹈", "舞蹈综合", "街舞", "编舞", "舞蹈教程", "综合", "爵士舞", "KPOP", "女团舞", "男团舞"],
    4: ["游戏", "游戏攻略", "游戏解说", "试玩", "实况", "电子竞技", "游戏集锦", "游戏杂谈", "手机游戏", "网络游戏", "单机游戏", "主机游戏", "独立游戏"],
    36: ["科技", "科普", "人文", "社会", "历史", "职场", "技能", "科学科普", "社科人文", "职业职场", "课程", "教育"],
    188: ["科技", "数码", "编程", "机械", "极客DIY", "电脑装机", "软件", "硬件", "技术", "科技疯"],
    160: ["生活", "日常", "vlog", "美食", "旅行", "手工", "绘画", "健身", "穿搭", "汽车", "户外", "萌宠", "时尚", "生活记录", "搞笑", "亲子"],
    119: ["鬼畜", "鬼畜调教", "音MAD", "鬼畜视频", "鬼畜剧场", "鬼畜全明星"],
    155: ["时尚", "穿搭", "美妆", "护肤", "发型", "时装", "搭配", "时尚潮流", "发型教程", "美甲"],
    5: ["娱乐", "综艺", "明星", "明星综合", "娱乐现场", "娱乐杂谈", "相声", "小品", "脱口秀", "选秀"],
    181: ["影视", "影视剪辑", "影视杂谈", "影视解说", "预告片", "影视速递", "短片", "电影解说"],
    177: ["纪录片", "人文纪录", "自然纪录", "历史纪录", "社会纪录", "纪录"],
    23: ["电影", "电影解说", "影评", "预告片", "电影资讯", "影视剪辑"],
    11: ["电视剧", "国产剧", "美剧", "韩剧", "日剧", "泰剧", "剧集", "剧评", "剧情"],
}

ORDERS = ["click", "pubdate"]
PAGES_PER_KW = 20      # 每关键词每 order 翻页数
SLEEP = 3.0
RESUME_FILE = "bili_crawl_state.json"   # 断点续跑状态
OUT_FILE = "bilibili_users_10k.json"


def classify(r):
    """判定一条搜索结果属于哪个分区(按 typename),返回 rid 或 None"""
    tn = (r.get("typename") or "").strip()
    for rid, whitelist in TYPENAME_MAP.items():
        for w_ in whitelist:
            if w_ in tn:
                return rid
    return None


def main():
    mixin = c.get_mixin()
    # 断点状态
    state = {}
    if os.path.exists(RESUME_FILE):
        with open(RESUME_FILE, encoding="utf-8") as f:
            state = json.load(f)
    # state[rid] = {author: typename} 已采集合
    users = {rid: set(state.get(str(rid), {}).get("authors", [])) for rid in KEYWORD_POOL}
    # state["done"] = {"3:piano": True} 已抓过的 (rid,kw,order)
    done = set(state.get("done", []))

    for rid, kws in KEYWORD_POOL.items():
        part_users = users[rid]
        print(f"\n===== 分区 rid={rid} 目标={len(kws)}个关键词 =====", flush=True)
        for kw in kws:
            for order in ORDERS:
                key = f"{rid}:{kw}:{order}"
                if key in done:
                    continue
                rows = c.crawl_keyword(kw, rid, PAGES_PER_KW, sleep=SLEEP, order=order)
                # 按 typename 归类到分区
                for r in rows:
                    author = r.get("author", "")
                    if not author:
                        continue
                    pr = classify(r)
                    if pr == rid:
                        part_users.add(author)
                done.add(key)
                print(f"  [kw={kw} {order}] +{len(part_users)} (累计{len(part_users)})", flush=True)
                # 保存断点
                snapshot = {str(k): {"authors": sorted(v)} for k, v in users.items()}
                snapshot["done"] = sorted(done)
                with open(RESUME_FILE, "w", encoding="utf-8") as f:
                    json.dump(snapshot, f, ensure_ascii=False)
                if len(part_users) >= 10000:
                    print(f"  ** 已达1w, 提前停", flush=True)
                    break
            if len(part_users) >= 10000:
                break

    # 汇总保存
    final = {str(k): {"name": "?", "authors": sorted(v)} for k, v in users.items()}
    with open(OUT_FILE, "w", encoding="utf-8") as f:
        json.dump(final, f, ensure_ascii=False, indent=2)
    total = sum(len(v) for v in users.values())
    print(f"\n=== 完成 各分区独立账号: {dict((k, len(v)) for k,v in users.items())} ===", flush=True)
    print(f"=== 总计 {total} 条(分区内去重) ===", flush=True)
    print(f"Saved -> {OUT_FILE}", flush=True)


if __name__ == "__main__":
    main()
