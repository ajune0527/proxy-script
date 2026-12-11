/**
 * 致富APP运营位（Banner）过滤脚本
 *
 * 目标接口（新版）：
 *   POST /chief-operations/api/v1/ops/slot/config   请求体 {"bannerIds":[]}
 *   https://api2.chiefgroup.com.hk/chief-operations/api/v1/ops/slot/config
 * 目标接口（旧版兼容）：
 *   POST /chief-operations/api/v1/banner/get
 *
 * 响应结构：
 *   {
 *     "code": 0,
 *     "data": [
 *       {
 *         "slotConfig": { "id": 10059, "nameSc": "首页Banner-新版", "nameEn": "首页Banner-新版", ... },
 *         "slotItems": [
 *           { "id": 430, "bannerId": 10059, "lable": "感恩回饋", "tcTitle": "", "scTitle": "", ... }
 *         ]
 *       }
 *     ]
 *   }
 *
 * 过滤规则：已知运营位名称命中即整个 slot 从 data 移除，无需任何配置
 */

// 需要移除的运营位名称（匹配 slotConfig.nameSc，旧版为 bannerConfig.nameSc）
var FILTER_NAMES = [
    "首页Banner-新版",
    "活动中心",
    "致富证券POPUP弹窗",
    "致富通IPO Banner",
    "SEM-IPO页表单",
    "搜索页运营位",
    "个股页跑马灯",
    "未开户首页",
    "首页公告"
];

function trim(text) {
    return String(text == null ? "" : text).replace(/^\s+|\s+$/g, "");
}

// 取 slot 的名称，兼容新版 slotConfig 与旧版 bannerConfig
function getSlotName(slot) {
    if (!slot) return "";
    if (slot.slotConfig && slot.slotConfig.nameSc) return String(slot.slotConfig.nameSc);
    if (slot.bannerConfig && slot.bannerConfig.nameSc) return String(slot.bannerConfig.nameSc);
    if (typeof slot.nameSc === "string") return slot.nameSc;
    return "";
}

function hitAny(text, keywords) {
    if (!text || !keywords || keywords.length === 0) return false;
    for (var i = 0; i < keywords.length; i++) {
        if (keywords[i] && text.indexOf(keywords[i]) !== -1) return true;
    }
    return false;
}

try {
    console.log("[致富运营位过滤] 脚本开始执行");

    // 解析响应体
    var obj = JSON.parse($response.body);
    if (!obj || !Array.isArray(obj.data)) {
        console.log("[致富运营位过滤] 响应无 data 数组，跳过");
        $done({});
        return;
    }

    var removedSlots = 0;
    var keptSlots = [];

    for (var i = 0; i < obj.data.length; i++) {
        var slot = obj.data[i];
        if (!slot) continue;

        var slotName = getSlotName(slot);
        if (hitAny(slotName, FILTER_NAMES)) {
            removedSlots++;
            console.log("[致富运营位过滤] 移除运营位: " + slotName);
            continue;
        }

        keptSlots.push(slot);
    }

    if (removedSlots === 0) {
        console.log("[致富运营位过滤] 无匹配项，响应保持不变");
        $done({});
        return;
    }

    obj.data = keptSlots;
    console.log("[致富运营位过滤] 共移除运营位 " + removedSlots + " 个");
    $done({ body: JSON.stringify(obj) });

} catch (e) {
    console.log("[致富运营位过滤] 脚本异常: " + e.message);
    $done({});
}
