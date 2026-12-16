import {Spider, net} from "catvod";

const BASE = "https://frodo.douban.com/rexxar/api/v2";
const APIKEY = "0ac44ae016490db2204ce0a042db2916";
const DEFAULT_USER = "2297669";
const COUNT = 30;

const SEARCH_COUNT = 20;

const HEADERS = {
    "Referer": "https://servicewechat.com/wx2f9b06c1de1ccfca/84/page-frame.html",
    "User-Agent": "Mozilla/5.0 (Windows NT 6.1; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/53.0.2785.143 Safari/537.36 MicroMessenger/7.0.9.501 NetType/WIFI MiniProgramEnv/Windows WindowsWechat"
};

// 豆瓣图片有防盗链，追加 FongMi 支持的图片请求头后缀（ImgUtil.getUrl 会解析并去掉该后缀）
const IMG_HEADER = "@Referer=https://api.douban.com/@User-Agent=Mozilla/5.0%20(Windows%20NT%2010.0;%20Win64;%20x64)%20AppleWebKit/537.36%20(KHTML,%20like%20Gecko)%20Chrome/113.0.0.0%20Safari/537.36";

function withImgHeader(pic) {
    return pic && pic.indexOf("@") === -1 ? pic + IMG_HEADER : pic;
}

const CLASSES = [
    {type_id: "interests", type_name: "我的豆瓣"},
    {type_id: "hot_gaia", type_name: "热门电影"},
    {type_id: "tv_hot", type_name: "热播剧集"},
    {type_id: "show_hot", type_name: "热播综艺"},
    {type_id: "tv_animation", type_name: "热门动漫"},
    {type_id: "movie", type_name: "电影筛选"},
    {type_id: "tv", type_name: "电视剧筛选"},
    {type_id: "rank_list_movie", type_name: "电影榜单"},
    {type_id: "rank_list_tv", type_name: "电视剧榜单"}
];

const FILTERS = {
    "interests": [
        {key: "status", name: "状态", value: [{n: "想看", v: "mark"}, {n: "在看", v: "doing"}, {n: "看过", v: "done"}]},
        {key: "subtype_tag", name: "形式", value: [{n: "全部", v: ""}, {n: "电影", v: "movie"}, {n: "电视", v: "tv"}]},
        {key: "year_tag", name: "年代", value: [{n: "全部", v: "全部"}, {n: "2026", v: "2026"}, {n: "2025", v: "2025"}, {n: "2024", v: "2024"}, {n: "2023", v: "2023"}, {n: "2022", v: "2022"}, {n: "2021", v: "2021"}, {n: "2020", v: "2020"}, {n: "2019", v: "2019"}, {n: "2010年代", v: "2010年代"}, {n: "2000年代", v: "2000年代"}, {n: "90年代", v: "90年代"}, {n: "80年代", v: "80年代"}, {n: "70年代", v: "70年代"}, {n: "60年代", v: "60年代"}, {n: "更早", v: "更早"}]}
    ],
    "hot_gaia": [
        {key: "sort", name: "排序", value: [{n: "热度", v: "recommend"}, {n: "最新", v: "time"}, {n: "评分", v: "rank"}]},
        {key: "area", name: "地区", value: [{n: "全部", v: "全部"}, {n: "华语", v: "华语"}, {n: "欧美", v: "欧美"}, {n: "韩国", v: "韩国"}, {n: "日本", v: "日本"}]}
    ],
    "tv_hot": [
        {key: "type", name: "分类", value: [{n: "综合", v: "tv_hot"}, {n: "国产剧", v: "tv_domestic"}, {n: "欧美剧", v: "tv_american"}, {n: "日剧", v: "tv_japanese"}, {n: "韩剧", v: "tv_korean"}, {n: "动画", v: "tv_animation"}]}
    ],
    "show_hot": [
        {key: "type", name: "分类", value: [{n: "综合", v: "show_hot"}, {n: "国内", v: "show_domestic"}, {n: "国外", v: "show_foreign"}]}
    ],
    "movie": [
        {key: "类型", name: "类型", value: [{n: "全部类型", v: ""}, {n: "喜剧", v: "喜剧"}, {n: "爱情", v: "爱情"}, {n: "动作", v: "动作"}, {n: "科幻", v: "科幻"}, {n: "动画", v: "动画"}, {n: "悬疑", v: "悬疑"}, {n: "犯罪", v: "犯罪"}, {n: "惊悚", v: "惊悚"}, {n: "冒险", v: "冒险"}, {n: "音乐", v: "音乐"}, {n: "历史", v: "历史"}, {n: "奇幻", v: "奇幻"}, {n: "恐怖", v: "恐怖"}, {n: "战争", v: "战争"}, {n: "传记", v: "传记"}, {n: "歌舞", v: "歌舞"}, {n: "武侠", v: "武侠"}, {n: "情色", v: "情色"}, {n: "灾难", v: "灾难"}, {n: "西部", v: "西部"}, {n: "纪录片", v: "纪录片"}, {n: "短片", v: "短片"}]},
        {key: "地区", name: "地区", value: [{n: "全部地区", v: ""}, {n: "华语", v: "华语"}, {n: "欧美", v: "欧美"}, {n: "韩国", v: "韩国"}, {n: "日本", v: "日本"}, {n: "中国大陆", v: "中国大陆"}, {n: "美国", v: "美国"}, {n: "中国香港", v: "中国香港"}, {n: "中国台湾", v: "中国台湾"}, {n: "英国", v: "英国"}, {n: "法国", v: "法国"}, {n: "德国", v: "德国"}, {n: "意大利", v: "意大利"}, {n: "西班牙", v: "西班牙"}, {n: "印度", v: "印度"}, {n: "泰国", v: "泰国"}, {n: "俄罗斯", v: "俄罗斯"}, {n: "加拿大", v: "加拿大"}, {n: "澳大利亚", v: "澳大利亚"}, {n: "爱尔兰", v: "爱尔兰"}, {n: "瑞典", v: "瑞典"}, {n: "巴西", v: "巴西"}, {n: "丹麦", v: "丹麦"}]},
        {key: "sort", name: "排序", value: [{n: "近期热度", v: "T"}, {n: "首映时间", v: "R"}, {n: "高分优先", v: "S"}]},
        {key: "年代", name: "年代", value: [{n: "全部年代", v: ""}, {n: "2026", v: "2026"}, {n: "2025", v: "2025"}, {n: "2024", v: "2024"}, {n: "2023", v: "2023"}, {n: "2022", v: "2022"}, {n: "2021", v: "2021"}, {n: "2020", v: "2020"}, {n: "2019", v: "2019"}, {n: "2010年代", v: "2010年代"}, {n: "2000年代", v: "2000年代"}, {n: "90年代", v: "90年代"}, {n: "80年代", v: "80年代"}, {n: "70年代", v: "70年代"}, {n: "60年代", v: "60年代"}, {n: "更早", v: "更早"}]}
    ],
    "tv": [
        {key: "类型", name: "类型", value: [{n: "不限", v: ""}, {n: "电视剧", v: "电视剧"}, {n: "综艺", v: "综艺"}]},
        {key: "电视剧形式", name: "电视剧形式", value: [{n: "不限", v: ""}, {n: "喜剧", v: "喜剧"}, {n: "爱情", v: "爱情"}, {n: "悬疑", v: "悬疑"}, {n: "动画", v: "动画"}, {n: "武侠", v: "武侠"}, {n: "古装", v: "古装"}, {n: "家庭", v: "家庭"}, {n: "犯罪", v: "犯罪"}, {n: "科幻", v: "科幻"}, {n: "恐怖", v: "恐怖"}, {n: "历史", v: "历史"}, {n: "战争", v: "战争"}, {n: "动作", v: "动作"}, {n: "冒险", v: "冒险"}, {n: "传记", v: "传记"}, {n: "剧情", v: "剧情"}, {n: "奇幻", v: "奇幻"}, {n: "惊悚", v: "惊悚"}, {n: "灾难", v: "灾难"}, {n: "歌舞", v: "歌舞"}, {n: "音乐", v: "音乐"}]},
        {key: "综艺形式", name: "综艺形式", value: [{n: "不限", v: ""}, {n: "真人秀", v: "真人秀"}, {n: "脱口秀", v: "脱口秀"}, {n: "音乐", v: "音乐"}, {n: "歌舞", v: "歌舞"}]},
        {key: "地区", name: "地区", value: [{n: "全部地区", v: ""}, {n: "华语", v: "华语"}, {n: "欧美", v: "欧美"}, {n: "国外", v: "国外"}, {n: "韩国", v: "韩国"}, {n: "日本", v: "日本"}, {n: "中国大陆", v: "中国大陆"}, {n: "中国香港", v: "中国香港"}, {n: "美国", v: "美国"}, {n: "英国", v: "英国"}, {n: "泰国", v: "泰国"}, {n: "中国台湾", v: "中国台湾"}, {n: "意大利", v: "意大利"}, {n: "法国", v: "法国"}, {n: "德国", v: "德国"}, {n: "西班牙", v: "西班牙"}, {n: "俄罗斯", v: "俄罗斯"}, {n: "瑞典", v: "瑞典"}, {n: "巴西", v: "巴西"}, {n: "丹麦", v: "丹麦"}, {n: "印度", v: "印度"}, {n: "加拿大", v: "加拿大"}, {n: "爱尔兰", v: "爱尔兰"}, {n: "澳大利亚", v: "澳大利亚"}]},
        {key: "sort", name: "排序", value: [{n: "近期热度", v: "T"}, {n: "首播时间", v: "R"}, {n: "高分优先", v: "S"}]},
        {key: "年代", name: "年代", value: [{n: "全部", v: ""}, {n: "2026", v: "2026"}, {n: "2025", v: "2025"}, {n: "2024", v: "2024"}, {n: "2023", v: "2023"}, {n: "2022", v: "2022"}, {n: "2021", v: "2021"}, {n: "2020", v: "2020"}, {n: "2019", v: "2019"}, {n: "2010年代", v: "2010年代"}, {n: "2000年代", v: "2000年代"}, {n: "90年代", v: "90年代"}, {n: "80年代", v: "80年代"}, {n: "70年代", v: "70年代"}, {n: "60年代", v: "60年代"}, {n: "更早", v: "更早"}]},
        {key: "平台", name: "平台", value: [{n: "全部", v: ""}, {n: "腾讯视频", v: "腾讯视频"}, {n: "爱奇艺", v: "爱奇艺"}, {n: "优酷", v: "优酷"}, {n: "湖南卫视", v: "湖南卫视"}, {n: "Netflix", v: "Netflix"}, {n: "HBO", v: "HBO"}, {n: "BBC", v: "BBC"}, {n: "NHK", v: "NHK"}, {n: "CBS", v: "CBS"}, {n: "NBC", v: "NBC"}, {n: "tvN", v: "tvN"}]}
    ],
    "rank_list_movie": [
        {key: "榜单", name: "榜单", value: [{n: "实时热门电影", v: "movie_real_time_hotest"}, {n: "一周口碑电影榜", v: "movie_weekly_best"}, {n: "豆瓣电影Top250", v: "movie_top250"}]}
    ],
    "rank_list_tv": [
        {key: "榜单", name: "榜单", value: [{n: "实时热门电视", v: "tv_real_time_hotest"}, {n: "华语口碑剧集榜", v: "tv_chinese_best_weekly"}, {n: "全球口碑剧集榜", v: "tv_global_best_weekly"}, {n: "国内口碑综艺榜", v: "show_chinese_best_weekly"}, {n: "国外口碑综艺榜", v: "show_global_best_weekly"}]}
    ]
};

const itemCache = new Map();

function buildUrl(path, query) {
    const parts = [];
    for (const key of Object.keys(query || {})) {
        const value = query[key];
        if (value === undefined || value === null || value === "") continue;
        parts.push(encodeURIComponent(key) + "=" + encodeURIComponent(String(value)));
    }
    return BASE + path + (parts.length ? "?" + parts.join("&") : "");
}

async function getJson(path, query) {
    const url = buildUrl(path, Object.assign({apikey: APIKEY}, query));
    return await net.json(url, {headers: HEADERS});
}

function parseItems(items, vodList) {
    const list = [];
    for (const item of items || []) {
        if (!item) continue;
        const target = item.target || {};
        const type = item.type || target.type || "movie";
        if (type !== "movie" && type !== "tv") continue;
        const rawId = item.id !== undefined && item.id !== null ? item.id : target.id;
        if (rawId === undefined || rawId === null) continue;
        const rawTitle = item.title || target.title || "";
        const title = rawTitle === "未知电影" ? "暂不支持展示" : rawTitle;
        const rating = item.rating && item.rating.value != null ? String(item.rating.value)
            : target.rating && target.rating.value != null ? String(target.rating.value) : "";
        const honors = (item.honor_infos || []).map(it => it.title).filter(Boolean).join("|");
        const remarks = ((rating || "暂无评分") + (honors ? " " + honors : "")).trim();
        const pic = (item.pic && (item.pic.normal || item.pic.large)) || target.cover_url || (target.pic && target.pic.normal) || "";
        const vodId = type + "$" + rawId;
        const vod = {
            vod_id: vodId,
            vod_name: title,
            vod_pic: pic,
            vod_remarks: remarks,
            type_name: type === "tv" ? "电视剧" : "电影"
        };
        list.push(vod);
        itemCache.set(vodId, {
            vod_id: vodId,
            vod_name: title,
            vod_pic: pic,
            type_name: vod.type_name,
            vod_content: remarks,
            vod_remarks: "豆瓣"
        });
        if (vodList) vodList.push(vod);
    }
    return list;
}

function pageCount(total, size, page, count) {
    if (total > 0) return Math.max(1, Math.ceil(total / size));
    return count >= size ? page + 1 : page;
}

export default class Douban extends Spider {
    async homeContent(filter) {
        const result = {class: CLASSES, filters: FILTERS};
        try {
            const data = await getJson("/subject_collection/subject_real_time_hotest/items", {start: 0, count: COUNT});
            result.list = parseItems(data.subject_collection_items || []);
        } catch (e) {
            console.log("douban home list error: " + e.message);
        }
        return result;
    }

    async categoryContent(tid, pg, filter, extend) {
        const page = Math.max(1, parseInt(pg, 10) || 1);
        const ext = extend || {};
        const start = (page - 1) * COUNT;
        const query = {start: start, count: COUNT};
        let path = "";
        let itemKey = "items";
        let mapSubject = false;

        if (tid === "interests") {
            path = "/user/" + DEFAULT_USER + "/interests";
            query.type = "movie";
            query.status = ext.status || "mark";
            query.subtype_tag = ext.subtype_tag || "";
            query.year_tag = ext.year_tag || "全部";
            itemKey = "interests";
            mapSubject = true;
        } else if (tid === "hot_gaia") {
            path = "/movie/hot_gaia";
            query.sort = ext.sort || "recommend";
            query.area = ext.area || "全部";
        } else if (tid === "tv_hot" || tid === "show_hot" || tid === "tv_animation") {
            const collection = ext.type || tid;
            path = "/subject_collection/" + collection + "/items";
            itemKey = "subject_collection_items";
        } else if (tid === "rank_list_movie" || tid === "rank_list_tv") {
            const fallback = tid === "rank_list_movie" ? "movie_real_time_hotest" : "tv_real_time_hotest";
            const collection = ext["榜单"] || fallback;
            path = "/subject_collection/" + collection + "/items";
            itemKey = "subject_collection_items";
        } else if (tid === "movie" || tid === "tv") {
            path = "/" + tid + "/recommend";
            const tags = Object.keys(ext).filter(k => k !== "sort" && k !== "电影筛选").map(k => ext[k]).filter(v => v !== undefined && v !== null && v !== "").join(",");
            let categories;
            if (tid === "movie") {
                categories = {"类型": ext["类型"] || "", "地区": ext["地区"] || ""};
            } else {
                categories = {
                    "类型": ext["类型"] || "",
                    "形式": ext["电视剧形式"] || ext["综艺形式"] || "",
                    "地区": ext["地区"] || "",
                    "平台": ext["平台"] || ""
                };
            }
            query.sort = ext.sort || "T";
            query.tags = tags;
            query.refresh = 0;
            query.selected_categories = JSON.stringify(categories);
        } else {
            return {page: page, pagecount: page, limit: COUNT, total: 0, list: []};
        }

        const data = await getJson(path, query);
        let items = data[itemKey] || [];
        if (mapSubject) items = items.map(it => it && it.subject).filter(Boolean);
        const list = parseItems(items);
        const total = data.total !== undefined && data.total !== null ? Number(data.total) : 0;
        const pages = pageCount(total, COUNT, page, list.length);
        return {page: page, pagecount: pages, limit: COUNT, total: total > 0 ? total : list.length, list: list};
    }

    async detailContent(ids) {
        const list = [];
        for (const rawId of ids || []) {
            const id = String(rawId);
            const cached = itemCache.get(id);
            if (cached) {
                list.push(Object.assign({}, cached));
                continue;
            }
            const parts = id.split("$");
            const subjectId = parts.length > 1 ? parts.slice(1).join("$") : id;
            const vod = {
                vod_id: id,
                vod_name: subjectId,
                type_name: parts.length > 1 && parts[0] === "tv" ? "电视剧" : "电影",
                vod_content: "豆瓣仅提供条目信息，无在线播放源。"
            };
            list.push(vod);
        }
        return {list: list};
    }

    async searchContent(key, quick, pg) {
        const page = Math.max(1, parseInt(pg, 10) || 1);
        const start = (page - 1) * SEARCH_COUNT;
        const data = await getJson("/search/movie", {
            q: key,
            start: start,
            count: SEARCH_COUNT
        });
        const list = parseItems(data.items || []);
        const total = data.total !== undefined && data.total !== null ? Number(data.total) : 0;
        const pages = pageCount(total, SEARCH_COUNT, page, list.length);
        return {page: page, pagecount: pages, limit: SEARCH_COUNT, total: total > 0 ? total : list.length, list: list};
    }

    async playerContent(flag, id, vipFlags) {
        return {parse: 0, url: ""};
    }
}
