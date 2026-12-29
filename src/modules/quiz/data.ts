export interface QuizCategory {
  id: string;
  name: string;
  wuxing: string;
  color: string;
  soft: string;
  desc: string;
}

export interface QuizQuestion {
  id: number;
  category: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  note?: string;
}

export interface QuizReferenceData {
  baguaWuxing: string;
  najia: Record<string, string>;
  dishanqian: {
    palace: string;
    shiYing: string;
    branches: string;
    liuqin: string;
  };
  liuqin: string;
  sanhe: string;
}

export const STORAGE_KEY = "liuyao_quiz_20261228_v1";

export const REFERENCE_DATA: QuizReferenceData = {
  "baguaWuxing": "乾金、兑金、离火、震木、巽木、坎水、艮土、坤土",
  "najia": {
    "乾震": "子寅辰 / 午申戌",
    "坎": "寅辰午 / 申戌子",
    "艮": "辰午申 / 戌子寅",
    "坤": "未巳卯 / 丑亥酉",
    "巽": "丑亥酉 / 未巳卯",
    "离": "卯丑亥 / 酉未巳",
    "兑": "巳卯丑 / 亥酉未"
  },
  "dishanqian": {
    "palace": "兑宫五世",
    "shiYing": "世五应二",
    "branches": "辰午申丑亥酉",
    "liuqin": "父母官鬼兄弟父母子孙兄弟"
  },
  "liuqin": "同我兄弟、生我父母、我生子孙、克我官鬼、我克妻财（以卦宫五行为我）",
  "sanhe": "申子辰水、亥卯未木、寅午戌火、巳酉丑金"
};

export const CATEGORIES: QuizCategory[] = [
  {
    "id": "ganzhi",
    "name": "干支基础",
    "wuxing": "木",
    "color": "#2f7d57",
    "soft": "#eaf4ee",
    "desc": "天干地支阴阳五行、藏干（午藏丁己）、六十甲子"
  },
  {
    "id": "hechong",
    "name": "合冲",
    "wuxing": "火",
    "color": "#b9473a",
    "soft": "#faecea",
    "desc": "地支六合、六冲、三合局（申子辰合水）、天干五合"
  },
  {
    "id": "wangshuai",
    "name": "旺衰",
    "wuxing": "土",
    "color": "#9f752b",
    "soft": "#f8f1e2",
    "desc": "月令旺相休囚死（子月木相火死）、月建日辰顺序"
  },
  {
    "id": "najia",
    "name": "纳甲装卦",
    "wuxing": "金",
    "color": "#5d574d",
    "soft": "#f1efea",
    "desc": "阳顺阴逆、固定查表、不用藏干、上卦在前"
  },
  {
    "id": "shiying",
    "name": "世应八宫",
    "wuxing": "水",
    "color": "#2c5d82",
    "soft": "#eaf1f7",
    "desc": "隔三位、五世游魂归魂、八宫64卦、地山谦"
  },
  {
    "id": "yongshen",
    "name": "用神取法",
    "wuxing": "木",
    "color": "#3f6e62",
    "soft": "#ebf3f0",
    "desc": "钱财学业工作取用、两现取动取旺、伏神、问对方"
  }
];

export const QUESTIONS: QuizQuestion[] = [
  {
    "id": 1,
    "category": "ganzhi",
    "question": "十天干中，下列哪一组全部属于「阳干」？",
    "options": [
      "甲、丙、戊、庚、壬",
      "乙、丁、己、辛、癸",
      "甲、乙、丙、丁、戊",
      "庚、辛、壬、癸、甲"
    ],
    "answer": 0,
    "explanation": "十天干按奇偶分阴阳：甲丙戊庚壬为阳干，乙丁己辛癸为阴干。"
  },
  {
    "id": 2,
    "category": "ganzhi",
    "question": "天干「丙、丁」对应的五行是？",
    "options": [
      "火",
      "木",
      "金",
      "土"
    ],
    "answer": 0,
    "explanation": "十天干五行为甲乙木、丙丁火、戊己土、庚辛金、壬癸水。"
  },
  {
    "id": 3,
    "category": "ganzhi",
    "question": "下列哪一组天干对应五行「金」？",
    "options": [
      "庚、辛",
      "戊、己",
      "壬、癸",
      "甲、乙"
    ],
    "answer": 0,
    "explanation": "天干中庚为阳金、辛为阴金，同属金行。"
  },
  {
    "id": 4,
    "category": "ganzhi",
    "question": "十二地支中，下列哪一组全部属于「阴支」？",
    "options": [
      "丑、卯、巳、未、酉、亥",
      "子、寅、辰、午、申、戌",
      "寅、卯、辰、巳、午、未",
      "子、丑、寅、卯、辰、巳"
    ],
    "answer": 0,
    "explanation": "十二地支隔位分阴阳：子寅辰午申戌为阳支，丑卯巳未酉亥为阴支。"
  },
  {
    "id": 5,
    "category": "ganzhi",
    "question": "地支「申、酉」对应的五行是？",
    "options": [
      "金",
      "木",
      "水",
      "火"
    ],
    "answer": 0,
    "explanation": "地支中寅卯属木、巳午属火、申酉属金、亥子属水、辰戌丑未属土。"
  },
  {
    "id": 6,
    "category": "ganzhi",
    "question": "十二地支中，哪四个地支同属「土」？",
    "options": [
      "辰、戌、丑、未",
      "子、午、卯、酉",
      "寅、申、巳、亥",
      "辰、巳、戌、亥"
    ],
    "answer": 0,
    "explanation": "辰、戌、丑、未分居四季之末，统称四季土，均属土行。"
  },
  {
    "id": 7,
    "category": "ganzhi",
    "question": "地支「午」中藏有哪些天干？",
    "options": [
      "丁、己",
      "丙、丁",
      "丁、戊",
      "丙、己"
    ],
    "answer": 0,
    "explanation": "午火藏本气丁火与中气己土，记作“午藏丁己”。"
  },
  {
    "id": 8,
    "category": "ganzhi",
    "question": "下列关于地支藏干的说法，哪项正确？",
    "options": [
      "寅中藏甲、丙、戊",
      "子中藏壬、癸",
      "卯中藏甲、乙",
      "酉中藏庚、辛"
    ],
    "answer": 0,
    "explanation": "子藏癸、卯藏乙、酉藏辛皆为单藏本气，寅中藏甲、丙、戊三干。"
  },
  {
    "id": 9,
    "category": "ganzhi",
    "question": "十天干与十二地支相配为「六十甲子」，为何是 60 组而不是 120 组？",
    "options": [
      "遵循阳配阳、阴配阴原则，共 60 组",
      "规定辰戌丑未不能配天干",
      "规定阴干只配阳支",
      "甲乙两干不参与地支配对"
    ],
    "answer": 0,
    "explanation": "天干地支须同性相配（阳干配阳支、阴干配阴支），10 与 12 的最小公倍数是 60。"
  },
  {
    "id": 10,
    "category": "ganzhi",
    "question": "六十甲子按顺序循环，第一组与最后一组分别是？",
    "options": [
      "甲子、癸亥",
      "甲子、壬戌",
      "乙丑、癸亥",
      "甲午、癸巳"
    ],
    "answer": 0,
    "explanation": "六十甲子自首干甲配首支子（甲子）起，至末干癸配末支亥（癸亥）止。"
  },
  {
    "id": 11,
    "category": "hechong",
    "question": "地支「申、子、辰」三合化什么五行？",
    "options": [
      "水",
      "木",
      "火",
      "金"
    ],
    "answer": 0,
    "explanation": "三合局口诀：申子辰水、亥卯未木、寅午戌火、巳酉丑金。"
  },
  {
    "id": 12,
    "category": "hechong",
    "question": "地支「亥、卯、未」三合化什么五行？",
    "options": [
      "木",
      "水",
      "火",
      "金"
    ],
    "answer": 0,
    "explanation": "亥卯未三合木局，以中神卯木为核心。"
  },
  {
    "id": 13,
    "category": "hechong",
    "question": "地支「寅、午、戌」三合化什么五行？",
    "options": [
      "火",
      "木",
      "土",
      "金"
    ],
    "answer": 0,
    "explanation": "寅午戌三合火局，以中神午火为核心。"
  },
  {
    "id": 14,
    "category": "hechong",
    "question": "地支「巳、酉、丑」三合化什么五行？",
    "options": [
      "金",
      "水",
      "土",
      "火"
    ],
    "answer": 0,
    "explanation": "巳酉丑三合金局，以中神酉金为核心。"
  },
  {
    "id": 15,
    "category": "hechong",
    "question": "下列哪一对地支属于「六合」关系？",
    "options": [
      "子与丑",
      "子与午",
      "子与卯",
      "子与申"
    ],
    "answer": 0,
    "explanation": "地支六合共六对：子丑、寅亥、卯戌、辰酉、巳申、午未。"
  },
  {
    "id": 16,
    "category": "hechong",
    "question": "与地支「寅」组成六合的地支是？",
    "options": [
      "亥",
      "申",
      "巳",
      "午"
    ],
    "answer": 0,
    "explanation": "寅亥六合；寅申则为相冲关系。"
  },
  {
    "id": 17,
    "category": "hechong",
    "question": "下列哪一对地支「不是」地支六合？",
    "options": [
      "辰与戌",
      "辰与酉",
      "卯与戌",
      "巳与申"
    ],
    "answer": 0,
    "explanation": "辰戌相冲而非六合；辰酉、卯戌、巳申均属六合。"
  },
  {
    "id": 18,
    "category": "hechong",
    "question": "与地支「子」相冲的地支是？",
    "options": [
      "午",
      "丑",
      "未",
      "酉"
    ],
    "answer": 0,
    "explanation": "十二地支相对相冲，子午相冲，是六冲之首。"
  },
  {
    "id": 19,
    "category": "hechong",
    "question": "下列哪一组全部属于「地支六冲」？",
    "options": [
      "寅申、卯酉、巳亥",
      "寅亥、卯戌、巳申",
      "丑未、辰酉、子午",
      "子丑、寅申、午未"
    ],
    "answer": 0,
    "explanation": "地支六冲共六对：子午、丑未、寅申、卯酉、辰戌、巳亥。"
  },
  {
    "id": 20,
    "category": "hechong",
    "question": "下列哪一组属于「天干五合」？",
    "options": [
      "甲己合土、乙庚合金",
      "甲庚合木、乙辛合金",
      "丙壬合水、丁癸合火",
      "甲乙合木、丙丁合火"
    ],
    "answer": 0,
    "explanation": "天干五合为甲己合土、乙庚合金、丙辛合水、丁壬合木、戊癸合火。"
  },
  {
    "id": 21,
    "category": "wangshuai",
    "question": "月令「旺、相、休、囚、死」中，与月令五行相同的称为什么？",
    "options": [
      "旺",
      "相",
      "休",
      "囚"
    ],
    "answer": 0,
    "explanation": "当令者旺，即五行与月建相同则处于最旺状态。"
  },
  {
    "id": 22,
    "category": "wangshuai",
    "question": "在月令旺衰规律中，受月令所生（月生我）的五行处于什么状态？",
    "options": [
      "相",
      "旺",
      "休",
      "死"
    ],
    "answer": 0,
    "explanation": "口诀为当令者旺、我生者相、生我者休、克我者囚、我克者死，此处“我”指月令。"
  },
  {
    "id": 23,
    "category": "wangshuai",
    "question": "在月令旺衰规律中，生扶月令（我生月）的五行处于什么状态？",
    "options": [
      "休",
      "相",
      "囚",
      "死"
    ],
    "answer": 0,
    "explanation": "生月令者泄气退居次位休息，故称为“休”。"
  },
  {
    "id": 24,
    "category": "wangshuai",
    "question": "在「子月」（水当令），五行「木」处于什么状态？",
    "options": [
      "相",
      "旺",
      "休",
      "死"
    ],
    "answer": 0,
    "explanation": "子月属水，水生木为月令所生，故子月木相。"
  },
  {
    "id": 25,
    "category": "wangshuai",
    "question": "在「子月」（水当令），五行「火」处于什么状态？",
    "options": [
      "死",
      "囚",
      "休",
      "相"
    ],
    "answer": 0,
    "explanation": "子月属水，水克火为月令所克，故子月火死。"
  },
  {
    "id": 26,
    "category": "wangshuai",
    "question": "在「卯月」（木当令），五行「金」处于什么状态？",
    "options": [
      "囚",
      "死",
      "休",
      "相"
    ],
    "answer": 0,
    "explanation": "卯月属木，金克木（克月令者为囚），故卯月金囚。"
  },
  {
    "id": 27,
    "category": "wangshuai",
    "question": "在「午月」（火当令），五行「土」处于什么状态？",
    "options": [
      "相",
      "旺",
      "休",
      "囚"
    ],
    "answer": 0,
    "explanation": "午月属火，火生土（月令所生者为相），故午月土相。"
  },
  {
    "id": 28,
    "category": "wangshuai",
    "question": "在「酉月」（金当令），五行「木」处于什么状态？",
    "options": [
      "死",
      "囚",
      "休",
      "旺"
    ],
    "answer": 0,
    "explanation": "酉月属金，金克木（月令所克者为死），故酉月木死。"
  },
  {
    "id": 29,
    "category": "wangshuai",
    "question": "在「辰、戌、丑、未月」（土当令），处于「旺」和「相」的五行分别是？",
    "options": [
      "土旺、金相",
      "木旺、火相",
      "火旺、土相",
      "土旺、水相"
    ],
    "answer": 0,
    "explanation": "四季土月以土当令故土旺，土生金故金相，其余火休、木囚、水死。"
  },
  {
    "id": 30,
    "category": "wangshuai",
    "question": "六爻判断爻的旺衰时，月建与日辰的优先顺序通常是？",
    "options": [
      "先看月建定总体旺衰，再看日辰定生克冲合",
      "只看日辰，不看月建",
      "只看时辰，不看月建日辰",
      "先看世应，不看月建日辰"
    ],
    "answer": 0,
    "explanation": "月建提纲定整体旺衰，日辰管当日生克冲合，通常先看月建再参日辰。"
  },
  {
    "id": 31,
    "category": "najia",
    "question": "六爻纳甲装卦时，阳卦与阴卦排布地支的规律是？",
    "options": [
      "阳卦顺跳阳支，阴卦逆跳阴支",
      "阳卦逆跳阴支，阴卦顺跳阳支",
      "阳卦顺排阴支，阴卦顺排阳支",
      "八卦全部按子丑寅卯顺序排"
    ],
    "answer": 0,
    "explanation": "阳卦（乾震坎艮）顺跳阳支，阴卦（坤巽离兑）逆跳阴支。"
  },
  {
    "id": 32,
    "category": "najia",
    "question": "关于六爻装卦中「纳甲」的学习方式，以下哪项正确？",
    "options": [
      "纳甲是固定查表，理解规则即可不用死背",
      "每次占卦都要按当日天干重新编排",
      "同一卦在不同月份的纳甲地支都会变",
      "纳甲只需给上卦装，下卦不用装"
    ],
    "answer": 0,
    "explanation": "纳甲对应关系固定不变，懂阴阳顺逆规律后直接查表即可，不用死记硬背。"
  },
  {
    "id": 33,
    "category": "najia",
    "question": "传统六爻装卦分析中，是否使用地支的「藏干」？",
    "options": [
      "不用，六爻直接看地支五行、六亲与生克冲合",
      "必须全部列出藏干按十神论断",
      "只有世爻与应爻才看藏干",
      "只有动爻才查藏干"
    ],
    "answer": 0,
    "explanation": "六爻不用藏干，断卦直接依据爻支五行、六亲及月日动变作用。"
  },
  {
    "id": 34,
    "category": "najia",
    "question": "读六十四重卦的卦名时，上下卦的顺序规则是？",
    "options": [
      "上卦在前、下卦在后，如「地山谦」",
      "下卦在前、上卦在后，如「山地谦」",
      "哪个卦五行更旺就放前面",
      "永远把乾坤二卦放在前面"
    ],
    "answer": 0,
    "explanation": "卦名读法是上卦（外卦）在前、下卦（内卦）在后，上坤（地）下艮（山）叫地山谦。"
  },
  {
    "id": 35,
    "category": "najia",
    "question": "纳甲装卦填写六爻地支时，正确的顺序是？",
    "options": [
      "自下而上（初爻到上爻）",
      "自上而下（上爻到初爻）",
      "先填世应再填其余四爻",
      "从中间三四爻往两边填"
    ],
    "answer": 0,
    "explanation": "装卦与画卦方向一致，均从最下面的初爻起自下而上依次装至上爻。"
  },
  {
    "id": 36,
    "category": "najia",
    "question": "按六爻数据口径，下列哪组八卦五行全部正确？",
    "options": [
      "乾兑金、离火、震巽木、坎水、艮坤土",
      "乾坤土、震兑金、离火、坎水、巽艮木",
      "乾金、兑水、离火、震木、巽土、坎水、艮土、坤土",
      "乾离火、兑金、震巽木、坎艮水、坤土"
    ],
    "answer": 0,
    "explanation": "八卦五行固定为：乾金、兑金、离火、震木、巽木、坎水、艮土、坤土。"
  },
  {
    "id": 37,
    "category": "najia",
    "question": "「乾」卦与「震」卦在内、外卦时（自下而上），纳甲地支分别是？",
    "options": [
      "内卦子寅辰，外卦午申戌",
      "内卦寅辰午，外卦申戌子",
      "内卦辰午申，外卦戌子寅",
      "内卦未巳卯，外卦丑亥酉"
    ],
    "answer": 0,
    "explanation": "查纳甲表可知：乾震内卦为子寅辰，外卦为午申戌。"
  },
  {
    "id": 38,
    "category": "najia",
    "question": "「坎」卦在内、外卦时（自下而上），纳甲地支分别是？",
    "options": [
      "内卦寅辰午，外卦申戌子",
      "内卦子寅辰，外卦午申戌",
      "内卦辰午申，外卦戌子寅",
      "内卦卯丑亥，外卦酉未巳"
    ],
    "answer": 0,
    "explanation": "查纳甲表可知：坎卦内卦为寅辰午，外卦为申戌子。"
  },
  {
    "id": 39,
    "category": "najia",
    "question": "「兑」卦在内、外卦时（自下而上），纳甲地支分别是？",
    "options": [
      "内卦巳卯丑，外卦亥酉未",
      "内卦卯丑亥，外卦酉未巳",
      "内卦丑亥酉，外卦未巳卯",
      "内卦未巳卯，外卦丑亥酉"
    ],
    "answer": 0,
    "explanation": "查纳甲表可知：兑卦为阴卦逆跳阴支，内卦巳卯丑，外卦亥酉未。"
  },
  {
    "id": 40,
    "category": "najia",
    "question": "「坤」卦与「巽」卦在内卦时（自下而上），纳甲地支分别是？",
    "options": [
      "坤未巳卯，巽丑亥酉",
      "坤丑亥酉，巽未巳卯",
      "坤巳卯丑，巽卯丑亥",
      "坤卯丑亥，巽巳卯丑"
    ],
    "answer": 0,
    "explanation": "查纳甲表可知：坤内卦未巳卯（外丑亥酉），巽内卦丑亥酉（外未巳卯）。"
  },
  {
    "id": 41,
    "category": "shiying",
    "question": "六爻中「世爻」与「应爻」通常分别代表什么？",
    "options": [
      "世代表自己，应代表对方",
      "世代表长辈，应代表晚辈",
      "世代表过去，应代表未来",
      "世代表吉利，应代表凶险"
    ],
    "answer": 0,
    "explanation": "世为己方（求测者自己），应为对方（所问之人或事）。"
  },
  {
    "id": 42,
    "category": "shiying",
    "question": "六爻卦中，世爻与应爻的位置间隔规律是？",
    "options": [
      "固定隔三位（初四、二五、三六对应）",
      "固定相邻（初二、三四、五六对应）",
      "固定隔两位（初三、二四、三五对应）",
      "随月建变化没有固定间隔"
    ],
    "answer": 0,
    "explanation": "世应固定隔三位，永远是初与四、二与五、三与六相互对应。"
  },
  {
    "id": 43,
    "category": "shiying",
    "question": "若某卦的「世爻」位于第三爻，则「应爻」一定位于？",
    "options": [
      "上爻（第六爻）",
      "初爻（第一爻）",
      "四爻",
      "五爻"
    ],
    "answer": 0,
    "explanation": "世应隔三位，世在三爻时，应在上爻（第六爻）。"
  },
  {
    "id": 44,
    "category": "shiying",
    "question": "八宫中「五世卦」的世爻位于哪一爻？",
    "options": [
      "五爻",
      "四爻",
      "三爻",
      "六爻"
    ],
    "answer": 0,
    "explanation": "一世至五世卦依次世在一至五爻，因此五世卦世在五爻、应在二爻。"
  },
  {
    "id": 45,
    "category": "shiying",
    "question": "八宫中「游魂卦」的世爻位于哪一爻？",
    "options": [
      "四爻",
      "五爻",
      "三爻",
      "二爻"
    ],
    "answer": 0,
    "explanation": "五世之后为游魂卦，口诀“游魂退四”，世爻退回第四爻。"
  },
  {
    "id": 46,
    "category": "shiying",
    "question": "八宫中「归魂卦」的世爻落在哪一爻？",
    "options": [
      "三爻",
      "四爻",
      "二爻",
      "六爻"
    ],
    "answer": 0,
    "explanation": "游魂之后为归魂卦，口诀“归魂落三”，世爻落回第三爻。"
  },
  {
    "id": 47,
    "category": "shiying",
    "question": "京房八宫共 8 宫，每宫包含多少卦？覆盖六十四卦的情况是？",
    "options": [
      "每宫 8 卦，共 64 卦，不重不漏",
      "每宫 6 卦，共 48 卦，另补 16 卦",
      "每宫 8 卦，但有 8 卦重复归宫",
      "每宫 9 卦，共 72 卦"
    ],
    "answer": 0,
    "explanation": "每宫含本宫、一至五世、游魂、归魂共 8 卦，八宫 8×8＝64 卦不重不漏。"
  },
  {
    "id": 48,
    "category": "shiying",
    "question": "「地山谦」属于哪一宫、第几世，世应分别在哪一爻？",
    "options": [
      "兑宫五世，世五应二",
      "坤宫五世，世五应二",
      "艮宫四世，世四应一",
      "兑宫归魂，世三应六"
    ],
    "answer": 0,
    "explanation": "地山谦属兑宫五世卦，世爻在五爻，应爻在二爻。"
  },
  {
    "id": 49,
    "category": "shiying",
    "question": "按纳甲表，「地山谦」自下而上六爻地支依次是？",
    "options": [
      "辰、午、申、丑、亥、酉",
      "丑、亥、酉、辰、午、申",
      "子、寅、辰、午、申、戌",
      "巳、卯、丑、亥、酉、未"
    ],
    "answer": 0,
    "explanation": "地山谦内卦艮（辰午申）、外卦坤（丑亥酉），自下而上为辰午申丑亥酉。"
  },
  {
    "id": 50,
    "category": "shiying",
    "question": "兑宫（金）装「地山谦」，自下而上六爻六亲依次是？",
    "options": [
      "父母、官鬼、兄弟、父母、子孙、兄弟",
      "兄弟、子孙、父母、兄弟、官鬼、父母",
      "妻财、官鬼、子孙、父母、兄弟、妻财",
      "父母、兄弟、官鬼、子孙、父母、妻财"
    ],
    "answer": 0,
    "explanation": "以兑金为我：辰土生金父母、午火克金官鬼、申金同我兄弟、丑土生金父母、亥水我生子孙、酉金同我兄弟。"
  },
  {
    "id": 51,
    "category": "yongshen",
    "question": "六爻问「财运、赚钱、讨债」时，应取哪一六亲为用神？",
    "options": [
      "妻财",
      "官鬼",
      "父母",
      "兄弟"
    ],
    "answer": 0,
    "explanation": "钱财与物资利润由我克者主管，因此问钱取妻财爻为用神。"
  },
  {
    "id": 52,
    "category": "yongshen",
    "question": "六爻问「学业、文凭、证书、合同文书」时，通常取哪一六亲为用神？",
    "options": [
      "父母",
      "子孙",
      "妻财",
      "兄弟"
    ],
    "answer": 0,
    "explanation": "父母爻主文书信息与学业庇护，故问学业、文凭、合同多取父母。"
  },
  {
    "id": 53,
    "category": "yongshen",
    "question": "六爻问「找工作、升职、事业、上司」时，通常取哪一六亲为用神？",
    "options": [
      "官鬼",
      "妻财",
      "父母",
      "子孙"
    ],
    "answer": 0,
    "explanation": "官鬼主功名职位与管理约束，故问工作事业取官鬼爻为用神。"
  },
  {
    "id": 54,
    "category": "yongshen",
    "question": "以卦宫五行为「我」，六亲中「我生者」与「克我者」分别是？",
    "options": [
      "我生子孙，克我官鬼",
      "我生父母，克我妻财",
      "我生妻财，克我官鬼",
      "我生兄弟，克我父母"
    ],
    "answer": 0,
    "explanation": "六亲定义：同我兄弟、生我父母、我生子孙、克我官鬼、我克妻财。"
  },
  {
    "id": 55,
    "category": "yongshen",
    "question": "以卦宫五行为「我」，「我克者」对应的六亲是？",
    "options": [
      "妻财",
      "官鬼",
      "子孙",
      "兄弟"
    ],
    "answer": 0,
    "explanation": "我能克制支配者为财，故“我克妻财”。"
  },
  {
    "id": 56,
    "category": "yongshen",
    "question": "若卦中出现两个相同的用神（「用神两现」），通常优先怎么取？",
    "options": [
      "优先取发动之爻，其次取旺相之爻",
      "一律只取最靠下的那一爻",
      "一律只取最靠上的那一爻",
      "放弃两个用神改看应爻"
    ],
    "answer": 0,
    "explanation": "用神两现遵循“取动取旺”原则：先舍静取动，皆动或皆静再取旺相临月日者。"
  },
  {
    "id": 57,
    "category": "yongshen",
    "question": "主卦六爻中没有出现所要的用神时，这个不现的用神称为什么？",
    "options": [
      "伏神",
      "世爻",
      "动爻",
      "闲神"
    ],
    "answer": 0,
    "explanation": "用神不现称为伏神，须从本宫首卦（八纯卦）对应爻位中查找。"
  },
  {
    "id": 58,
    "category": "yongshen",
    "question": "占问「对方的态度、合作方情况」时，一般重点取哪一爻？",
    "options": [
      "应爻",
      "世爻",
      "初爻",
      "上爻"
    ],
    "answer": 0,
    "explanation": "世为自己、应为对方，问对方态度与情况时取应爻。"
  },
  {
    "id": 59,
    "category": "yongshen",
    "question": "占问「自身整体状态、自己能否成事」时，代表问卦者本人的基准爻是？",
    "options": [
      "世爻",
      "应爻",
      "伏神",
      "最旺之爻"
    ],
    "answer": 0,
    "explanation": "世爻代表求测者自身，判断事情与自己的关系常以世爻为基准。"
  },
  {
    "id": 60,
    "category": "yongshen",
    "question": "关于六爻「用神取法」的说法，下列哪项「错误」？",
    "options": [
      "主卦用神不现就直接判定必败、不必再看",
      "问钱财一般取妻财",
      "问学业一般取父母",
      "问工作一般取官鬼"
    ],
    "answer": 0,
    "explanation": "用神不现称为伏神，需到本宫首卦查找伏神再判断，不能直接断定必败。"
  }
];
