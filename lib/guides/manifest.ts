import type { GuideCategory, GuideEntry } from './types';

export const guideCategories: Record<
  GuideCategory,
  { label: string; description: string }
> = {
  process: {
    label: '就醫流程',
    description: '從選院所、選科別到轉診與急診判斷的就醫前準備。',
  },
  'nhi-rights': {
    label: '健保權益',
    description: '部分負擔、健保卡、加保轉出與健保快易通的實用說明。',
  },
  'medication-safety': {
    label: '藥物安全',
    description: '領藥、慢箋、藥物交互作用與藥品保存的正確做法。',
  },
  'report-reading': {
    label: '看懂報告',
    description: '常見檢驗數值的意義與就醫時機，不取代醫師判讀。',
  },
  'special-groups': {
    label: '特殊族群',
    description: '長者、兒童、孕婦的就醫準備與注意事項。',
  },
  'chronic-disease': {
    label: '慢性病管理',
    description: '糖尿病等慢性病的監測、用藥與定期檢查重點。',
  },
};

export const guides: GuideEntry[] = [
  // ── 就醫流程 ──
  {
    slug: 'hospital-level-guide',
    category: 'process',
    title: '台灣醫院分級制度：診所、地區醫院、區域醫院、醫學中心怎麼選？',
    seoTitle:
      '台灣醫院分級制度完整指南：診所、地區醫院、區域醫院、醫學中心怎麼選？｜tw16.net',
    metaDescription:
      '一次搞懂台灣四層級醫療院所的任務差異、部分負擔金額與轉診規則。附全台診所與醫院搜尋，幫助你依症狀選擇最合適的就醫層級。',
    priority: 1,
    relatedGuides: ['referral-guide', 'emergency-guide'],
    faqs: [
      {
        q: '沒有轉診單，可以直接去醫學中心看門診嗎？',
        a: '可以，但部分負擔較高。現行設計下，未經轉診至醫學中心門診的部分負擔為 420 元，經轉診則為 170 元。若病情允許，先到診所由醫師評估並開立轉診單，是費用與醫療分流上都較合理的做法。',
      },
      {
        q: '轉診單有期限嗎？可以指定醫院嗎？',
        a: '轉診單自開立日起 90 日內有效，原則上應依轉診單上指定的院所與科別就醫。轉診是雙向的：病情穩定後，醫院也可能將你轉回原診所繼續追蹤。',
      },
      {
        q: '診所說要轉診，但我自己想去另一家醫院，可以嗎？',
        a: '可以與醫師討論。轉診的核心是「由醫師依專業判斷協助安排適當的院所與科別」；若你有交通、地緣或信任醫師等考量，可在開立轉診單前與醫師溝通。',
      },
      {
        q: '地區醫院和區域醫院差在哪裡？',
        a: '兩者任務層級不同：地區醫院提供地區一般住院與專科門診，區域醫院承擔較複雜的專科醫療與部分急重症。對民眾而言，最直接的差異反映在未經轉診時的部分負擔金額（80 元 vs. 240 元）與可提供的檢查、處置範圍。',
      },
      {
        q: '急診的部分負擔和門診一樣嗎？',
        a: '不一樣。急診部分負擔按醫院層級另計，且檢傷分類第 4、5 級非緊急個案在急診的等待時間可能更長；若非緊急狀況，門診是更合適的選擇。',
      },
    ],
  },
  {
    slug: 'first-visit-guide',
    category: 'process',
    title: '第一次看診要準備什麼？證件、病歷與就醫注意事項',
    seoTitle: '第一次看診準備清單：證件、病歷與就醫注意事項｜tw16.net',
    metaDescription:
      '第一次到診所或醫院看診不知道帶什麼？整理健保卡、身分證、過往病歷、用藥清單與自費項目確認重點。',
    priority: 2,
    relatedGuides: ['nhi-card-usage-guide', 'medical-department-guide'],
    faqs: [
      {
        q: '初診一定要帶身分證嗎？',
        a: '多數院所初診會核對身分，建議攜帶身分證或居留證。若真的沒帶，仍可先就醫，但可能需要填寫自費或補件資料。實際作業依各院規定。',
      },
      {
        q: '沒帶健保卡可以先看診嗎？',
        a: '可以。院所會先以自費結算，之後依規定於期限內補卡可辦理退費。實際退費期限與程序依健保署與各院公告。',
      },
      {
        q: '藥袋拍照存手機有用嗎？',
        a: '有。若同時有多家院所的用藥，藥袋照片能讓醫師快速掌握藥物清單，避免重複用藥或藥物交互作用。',
      },
      {
        q: '看診時醫師問很多問題，正常嗎？',
        a: '正常。醫師需要透過症狀、時間、伴隨症狀與病史做鑑別診斷，問診越完整，處置越精準。可以先講最困擾的症狀，其餘依醫師追問回答。',
      },
      {
        q: '自費項目一定要做嗎？',
        a: '不一定。自費項目是健保不給付的檢查、藥品或醫材，可與醫師討論是否有健保給付的替代方案。處置前應先確認金額與必要性。',
      },
    ],
  },
  {
    slug: 'referral-guide',
    category: 'process',
    title: '轉診制度完整指南：什麼情況需要轉診？如何取得轉診單？',
    seoTitle: '轉診制度完整指南：轉診單怎麼拿、期限與部分負擔優惠｜tw16.net',
    metaDescription:
      '轉診單哪裡拿、90 天期限怎麼算、經轉診與未經轉診的部分負擔差多少？完整說明雙向轉診流程與常見疑問。',
    priority: 1,
    relatedGuides: ['hospital-level-guide', 'nhi-copayment-guide'],
    faqs: [
      {
        q: '轉診單一定要由診所開嗎？醫院可以開嗎？',
        a: '任何健保特約院所的醫師都可以依病情開立轉診單，不限診所。實務上常見的是診所轉醫院（上轉），也有醫院轉回診所（下轉）或醫院內部跨科轉診。',
      },
      {
        q: '轉診單過期了怎麼辦？',
        a: '轉診單自開立日起 90 日內有效，逾期視同未經轉診，就醫時需依未經轉診的規定計算部分負擔。若仍需轉診，請回原醫師重新開立。',
      },
      {
        q: '可以拿著轉診單去別家醫院嗎？',
        a: '轉診單上通常會指定建議的院所與科別。若你想改去其他醫院，建議先與原醫師討論；必要時請醫師重新開立。',
      },
      {
        q: '轉診後一定要留在那家醫院嗎？',
        a: '不一定。醫院完成檢查或處置後，若病情穩定，可能開立轉診單讓你回原診所繼續追蹤；若需要進一步治療，才會安排留在醫院。',
      },
      {
        q: '急診需要轉診單嗎？',
        a: '不需要。急重症請直接撥打 119 或前往最近具急診能力的醫院，急診處置順序由檢傷分類決定，與有無轉診單無關。',
      },
    ],
  },
  {
    slug: 'emergency-guide',
    category: 'process',
    title: '急診與門診怎麼選？哪些症狀應立即送急診？',
    seoTitle: '急診還是門診？五級檢傷分類與立即就醫警訊一次看懂｜tw16.net',
    metaDescription:
      '哪些症狀應立即送急診？急診五級檢傷分類的等待時間與非緊急就醫的替代選擇，幫助你判斷正確的就醫路徑。',
    priority: 2,
    relatedGuides: ['hospital-level-guide', 'medical-department-guide'],
    relatedDiseases: ['stroke', 'heart-failure'],
    faqs: [
      {
        q: '急診可以現場掛號嗎？還是要預約？',
        a: '急診採現場掛號，不需要預約。到院後由護理師依檢傷分類決定處置順序，與到達先後無關。',
      },
      {
        q: '急診等很久正常嗎？',
        a: '若檢傷分類為第 3、4、5 級，等待時間可能較長，因為醫護需優先處理急重症。若等待期間症狀明顯惡化，應立即告知護理師重新評估。',
      },
      {
        q: '非緊急去急診會加收費用嗎？',
        a: '急診部分負擔本來就高於門診；經檢傷分類為第 4、5 級非緊急者，另有加成規定。實際金額以健保署與各院公告為準。',
      },
      {
        q: '可以指定送哪家醫院嗎？',
        a: '119 會依病情、距離與醫院量能決定送醫地點。若有特殊考量（如平時就診醫院、重大傷病），可在報案時說明，由救護人員評估。',
      },
      {
        q: '打 119 要付費嗎？',
        a: '撥打 119 不需付費。若非緊急狀況，建議自行就醫，把救護資源留給真正需要的病人。',
      },
    ],
  },
  {
    slug: 'medical-department-guide',
    category: 'process',
    title: '看診如何選擇科別？常見症狀對應醫療專科',
    seoTitle: '看診科別怎麼選？常見症狀對應醫療專科完整指南｜tw16.net',
    metaDescription:
      '頭暈、胸悶、腹痛、頻尿該看哪一科？用症狀與科別對照表快速判斷，並直接連結全台相關科別診所與醫院搜尋。',
    priority: 1,
    departmentSlugs: [
      'family-medicine',
      'cardiology',
      'gastroenterology',
      'urology',
      'orthopedics',
      'dermatology',
      'pediatrics',
      'psychiatry',
    ],
    relatedGuides: ['first-visit-guide', 'hospital-level-guide'],
    faqs: [
      {
        q: '一次出現多個症狀，該掛哪一科？',
        a: '優先選擇家醫科。家醫科會做整體評估，必要時轉介到最相關的專科，比自行猜測科別更有效率。',
      },
      {
        q: '可以先掛一般內科，再轉專科嗎？',
        a: '可以。一般內科適合處理成人常見內科問題；若醫師判斷需要次專科，會協助轉介。部分醫院也設有整合門診或不分科門診，適合不確定科別的病人。',
      },
      {
        q: '兒童應該看小兒科還是成人科別？',
        a: '以小兒科為優先。兒童的用藥劑量、疾病表現與成人不同；若為兒童急症，應前往具兒科急診能力的醫院。',
      },
      {
        q: '網路查症狀都說要急診，但我覺得沒那麼嚴重，怎麼辦？',
        a: '若出現持續胸痛、呼吸困難、意識改變、大量出血、抽搐等警訊，不要自行開車，直接撥打 119。若無上述警訊但不確定，可先至診所或家醫科由醫師評估。',
      },
      {
        q: '這篇文章的科別對照表適用於所有年齡嗎？',
        a: '以成人為主要對象；兒童、孕婦、免疫低下者的就醫科別選擇另有考量，將在特殊族群分類的文章中進一步說明。',
      },
    ],
  },

  // ── 健保權益 ──
  {
    slug: 'nhi-copayment-guide',
    category: 'nhi-rights',
    title: '全民健保部分負擔指南：看診、急診、住院費用怎麼算？',
    seoTitle: '健保部分負擔完整指南：門診、急診、住院費用與上限｜tw16.net',
    metaDescription:
      '門診、急診、住院部分負擔怎麼算？經轉診與未經轉診差多少？住院部分負擔上限與藥品部分負擔一次整理。',
    priority: 1,
    relatedGuides: [
      'hospital-level-guide',
      'referral-guide',
      'chronic-prescription-guide',
    ],
    faqs: [
      {
        q: '部分負擔和健保費是同一件事嗎？',
        a: '不是。健保費是每月繳的保險費，部分負擔是就醫時自己付的那一段。收據上會分開列示。',
      },
      {
        q: '為什麼同一種病，去不同醫院部分負擔不同？',
        a: '門診基本部分負擔依院所層級與是否經轉診而定。層級越高、未經轉診，部分負擔越高；持轉診單就醫則適用較低金額。',
      },
      {
        q: '藥品部分負擔和門診部分負擔是兩筆嗎？',
        a: '是。門診基本部分負擔與藥品部分負擔是兩筆不同項目，收據上會分開列示；慢性病連續處方箋的藥費免部分負擔。',
      },
      {
        q: '重大傷病就醫還要付部分負擔嗎？',
        a: '經核定重大傷病且與該傷病相關的治療，可免部分負擔。若就醫項目與重大傷病無關（例如看牙、非相關科別），仍可能需付部分負擔。實際認定以健保署與院所為準。',
      },
      {
        q: '住院部分負擔有上限嗎？',
        a: '有。住院部分負擔設有年度上限，超過上限的部分由健保吸收。上限金額每年依公告調整，可在健保署網站查詢當年度數字。',
      },
    ],
  },
  {
    slug: 'nhi-card-usage-guide',
    category: 'nhi-rights',
    title: '健保卡使用完整指南：忘記帶卡、無卡就醫怎麼辦？',
    seoTitle: '健保卡忘記帶怎麼辦？無卡就醫、自費退費與補卡期限｜tw16.net',
    metaDescription:
      '忘記帶健保卡可以先就醫嗎？自費後補卡退費的規定、不可歸責事由的核退，以及健保卡常見問題。',
    priority: 2,
    relatedGuides: ['first-visit-guide', 'nhi-app-guide'],
    faqs: [
      {
        q: '忘記帶健保卡可以先就醫嗎？',
        a: '可以。院所不得拒絕病人就醫，會先以自費結算。之後依規定補卡可辦理退費，一般情況自就醫日起 10 日內補卡。',
      },
      {
        q: '補卡退費有期限嗎？',
        a: '一般情況為 10 日內；若屬不可歸責於病人的事由（如天災、重大傷病、卡片遺失等），可在 6 個月內申請核退。實際期限以健保署公告為準。',
      },
      {
        q: '健保卡遺失怎麼補發？',
        a: '可至健保署各分區業務組臨櫃辦理、透過部分郵局代辦，或於健保署網站與健保快易通 APP 申請。補發需支付工本費。',
      },
      {
        q: '健保卡可以借給家人嗎？',
        a: '不行。健保卡僅限本人使用，借給他人或冒用他人身分就醫，可能涉及刑責與追繳醫療費用。',
      },
      {
        q: '健保卡晶片讀不到怎麼辦？',
        a: '可先輕擦晶片，不要用酒精或粗糙物品。若仍讀不到，不影響就醫，院所通常會以身分證號查詢投保資料；長期無法讀取應申請換發。',
      },
    ],
  },
  {
    slug: 'nhi-enrollment-guide',
    category: 'nhi-rights',
    title: '健保轉出、轉入與加保指南：工作、離職及眷屬投保',
    seoTitle: '健保轉出轉入加保指南：工作離職、眷屬投保流程｜tw16.net',
    metaDescription:
      '換工作、離職、待業期間健保怎麼處理？轉出轉入流程、眷屬加保條件與中斷投保的影響完整說明。',
    priority: 3,
    faqs: [
      {
        q: '離職後健保怎麼處理？',
        a: '離職時原公司會辦理轉出，你需依新身分接續投保：新公司轉入、依附眷屬、至工會加保，或至戶籍地公所加保（第六類）。',
      },
      {
        q: '待業期間可以不保嗎？',
        a: '不建議。中斷投保期間若就醫，可能需先自費再申請核退，健保署也會追繳中斷期間的保費。',
      },
      {
        q: '眷屬可以依附誰加保？',
        a: '可依附無職業的配偶、直系血親尊親屬，或無職業的子女。眷屬以依附一位被保險人為限，不得重複依附。',
      },
      {
        q: '同時在兩家公司投保可以嗎？',
        a: '不得重複投保。若同月於兩家公司加保，重複的保費可依規定辦理退費或抵扣，實際作業依健保署規定。',
      },
      {
        q: '怎麼查自己的投保狀態？',
        a: '可使用健保快易通 APP、健保署網站（需自然人憑證或註冊帳號）、電話洽詢健保署各分區業務組，或向目前或前任投保單位確認。',
      },
    ],
  },
  {
    slug: 'nhi-app-guide',
    category: 'nhi-rights',
    title: '健保快易通使用指南：查詢就醫紀錄、用藥紀錄與健康資料',
    seoTitle: '健保快易通怎麼用？就醫紀錄、用藥紀錄與健康存摺查詢｜tw16.net',
    metaDescription:
      '健保快易通 APP 的健康存摺可以查什麼？就醫紀錄、用藥資料、檢驗結果與接種紀錄的操作重點與常見問題。',
    priority: 2,
    relatedGuides: ['nhi-card-usage-guide', 'medicine-storage-guide'],
    faqs: [
      {
        q: '健保快易通可以查到什麼？',
        a: '主要功能是健康存摺：查詢就醫紀錄、用藥紀錄、部分檢驗與檢查結果、預防接種紀錄，以及個人健保相關設定。',
      },
      {
        q: '註冊一定要讀卡機嗎？',
        a: '不一定。可用手機門號認證，或使用健保卡搭配讀卡機。沒有讀卡機也能完成註冊。',
      },
      {
        q: '為什麼看不到最近一次就醫？',
        a: '健保資料從院所申報到上傳有時間差，通常數天到數週不等。剛看完診查不到是正常的。',
      },
      {
        q: 'APP 上的檢驗數值可以當作診斷依據嗎？',
        a: '不行。各實驗室參考區間不同，APP 只是整理，正式報告以原院所提供為準；任何異常仍須由醫師判讀。',
      },
      {
        q: '可以幫家人查資料嗎？',
        a: '可以綁定眷屬，經眷屬同意後查看其健康存摺。詳細流程依 APP 內指示操作。',
      },
    ],
  },

  // ── 藥物安全 ──
  {
    slug: 'prescription-guide',
    category: 'medication-safety',
    title: '領藥完整指南：處方箋、藥袋與領藥注意事項',
    seoTitle: '領藥完整指南：處方箋、藥袋核對與領藥注意事項｜tw16.net',
    metaDescription:
      '拿到處方箋後怎麼領藥？藥袋上的資訊怎麼看？慢性病用藥、自費藥品與領藥時應主動確認的重點。',
    priority: 3,
    faqs: [
      {
        q: '領藥時應該核對什麼？',
        a: '至少核對姓名、藥名與外觀、劑量、用法、天數與開立院所。任何一項不對，當場向藥師反映。',
      },
      {
        q: '藥袋上的副作用說明要看嗎？',
        a: '要看。藥袋會列出常見與需注意的副作用；出現嚴重不良反應（呼吸困難、全身皮疹、意識變化）應立即就醫。',
      },
      {
        q: '自費藥品一定要買嗎？',
        a: '不一定。可與醫師討論是否有健保給付的替代方案，並在處置前確認金額。',
      },
      {
        q: '忘記吃藥怎麼辦？',
        a: '依藥袋說明處理，通常不建議一次吃兩倍。若不確定，可洽原開立藥局或醫師。',
      },
      {
        q: '可以自行停藥嗎？',
        a: '不建議。特別是抗生素、降血壓藥、抗凝血劑等，自行停藥可能影響療效或造成風險。應與醫師討論。',
      },
    ],
  },
  {
    slug: 'chronic-prescription-guide',
    category: 'medication-safety',
    title: '慢性病連續處方箋：如何領藥、提前領藥及注意事項',
    seoTitle: '慢性病連續處方箋指南：領藥時間、提前領藥與慢箋規定｜tw16.net',
    metaDescription:
      '慢箋什麼時候可以領？可以提前幾天？延後領藥會影響下一次嗎？慢性病連續處方箋的領藥規則與常見誤解。',
    priority: 1,
    relatedGuides: ['nhi-copayment-guide', 'prescription-guide'],
    faqs: [
      {
        q: '慢箋可以一次領完 90 天嗎？',
        a: '不行。慢箋分 3 次領藥，每次以 30 天為上限，須依處方箋上的領藥時間領取。',
      },
      {
        q: '第 2 次、第 3 次可以提前幾天領？',
        a: '可提前 10 日。提前超過 10 日，藥局通常無法受理。若因出國等因素需要提前更多，請先與原醫師討論。',
      },
      {
        q: '慢箋的藥要付部分負擔嗎？',
        a: '慢箋的藥費免部分負擔。但在原醫院領藥可能仍需支付掛號費；在健保藥局領藥，藥局可能酌收藥事服務費，依各藥局公告。',
      },
      {
        q: '慢箋過期了怎麼辦？',
        a: '需回診由醫師重新評估並開立新處方，不能持過期處方箋領藥。',
      },
      {
        q: '慢箋遺失可以補發嗎？',
        a: '請回原開立院所申請補發或重新開立。各院作業不同，建議先電話詢問。',
      },
    ],
  },
  {
    slug: 'drug-interaction-guide',
    category: 'medication-safety',
    title: '藥物交互作用指南：多種藥物一起吃要注意什麼？',
    seoTitle: '藥物交互作用指南：多種藥物、保健食品與中藥併用注意｜tw16.net',
    metaDescription:
      '同時服用多種藥物、保健食品或中藥時，哪些組合可能產生交互作用？就醫時如何主動告知用藥清單。',
    priority: 3,
    faqs: [
      {
        q: '什麼是藥物交互作用？',
        a: '兩種以上的物質同時進入體內，彼此影響吸收、代謝、排除或作用機轉，使藥效變強、變弱或產生新的副作用。',
      },
      {
        q: '哪些人風險較高？',
        a: '同時服用 5 種以上藥物、高齡者、肝腎功能不佳者，以及服用抗凝血劑、降血糖藥等治療窗口狹窄藥物的人。',
      },
      {
        q: '保健食品也會有交互作用嗎？',
        a: '會。鈣、鐵、魚油、維他命、草藥等都可能與處方藥產生交互作用，就醫時應主動告知。',
      },
      {
        q: '懷疑有交互作用怎麼辦？',
        a: '不要自行停藥，應記錄症狀與服藥時間，聯繫原開立醫師或藥師；出現嚴重不良反應時立即就醫。',
      },
      {
        q: '吃藥可以用茶或果汁配嗎？',
        a: '不建議。應以白開水配藥，避免茶、咖啡、葡萄柚汁、酒影響藥品吸收或代謝。',
      },
    ],
  },
  {
    slug: 'medicine-storage-guide',
    category: 'medication-safety',
    title: '藥品保存指南：藥品受潮、過期及冰箱保存注意事項',
    seoTitle: '藥品保存指南：受潮、過期、冰箱保存與丟棄方式｜tw16.net',
    metaDescription:
      '藥品可以放冰箱嗎？受潮或過期的藥還能吃嗎？正確的藥品保存方式與廢棄藥品處理原則。',
    priority: 3,
    faqs: [
      {
        q: '藥品都要放冰箱嗎？',
        a: '不需要。多數藥品室溫、乾燥、避光保存即可。只有部分藥品（如胰島素、部分眼藥水、部分抗生素懸浮液）需冷藏，依藥袋或仿單指示。',
      },
      {
        q: '冷藏等於冷凍嗎？',
        a: '不一樣。冷藏是 2–8°C，冷凍會破壞部分藥品結構。需冷藏的藥品應放冷藏室，不要放冰箱門或冷凍庫。',
      },
      {
        q: '過期的藥還能吃嗎？',
        a: '不建議。過期藥可能失效或產生不良反應；液體藥品過期後易滋生細菌。',
      },
      {
        q: '受潮的藥還能吃嗎？',
        a: '不建議。出現變色、斑點、碎裂、粉化、黏在一起、異味或發霉，即使還在效期內也不應服用。',
      },
      {
        q: '廢棄藥品怎麼處理？',
        a: '一般藥品可依藥師指示隨家庭垃圾處理或送至藥局回收；抗癌藥、免疫抑制劑、管制藥品、荷爾蒙製劑需送回醫療院所或藥局回收。液體藥品不要倒入水槽或馬桶。',
      },
    ],
  },

  // ── 看懂報告 ──
  {
    slug: 'urine-test-guide',
    category: 'report-reading',
    title: '尿液檢查報告怎麼看？尿蛋白、尿糖與潛血解析',
    seoTitle: '尿液檢查報告解析：尿蛋白、尿糖、潛血與就醫時機｜tw16.net',
    metaDescription:
      '尿液檢查報告中的尿蛋白、尿糖、潛血分別代表什麼？數值異常時應該看哪一科、何時需要進一步檢查。',
    priority: 3,
    relatedDiseases: ['urinary-tract-infection', 'chronic-kidney-disease'],
    departmentSlugs: ['nephrology', 'urology'],
    faqs: [
      {
        q: '尿蛋白有「+」就是腎臟病嗎？',
        a: '不一定。單次尿蛋白陽性可能與運動、發燒、脫水、姿勢性蛋白尿或泌尿道感染有關。若複檢仍持續陽性，或伴隨水腫、泡泡尿久不消散，建議至腎臟科進一步評估。',
      },
      {
        q: '尿糖陽性一定是糖尿病嗎？',
        a: '不一定。尿糖陽性可能與糖尿病、懷孕、某些藥物或短時間大量攝取糖分有關。建議搭配空腹血糖與糖化血色素確認。',
      },
      {
        q: '潛血陽性但顯微鏡沒看到紅血球，代表什麼？',
        a: '試紙潛血可能受血紅素或肌紅素干擾，顯微鏡沒看到紅血球時，意義較低。但仍應依醫師判斷是否複檢。',
      },
      {
        q: '尿液檢查異常該看哪一科？',
        a: '尿蛋白、潛血或腎功能相關異常，可先看腎臟科；若以泌尿道感染、結石症狀為主，可看泌尿科。實際依症狀與醫師建議安排。',
      },
      {
        q: '採檢時要注意什麼？',
        a: '通常取中段尿、避開月經期間、採檢前避免劇烈運動，容器保持清潔並盡速送檢。',
      },
    ],
  },
  {
    slug: 'liver-function-guide',
    category: 'report-reading',
    title: '肝功能檢查怎麼看？AST、ALT、GGT 指標解析',
    seoTitle: '肝功能檢查解析：AST、ALT、GGT 正常值與異常意義｜tw16.net',
    metaDescription:
      'AST、ALT、GGT 偏高代表什麼？肝功能檢查常見指標的意義、可能原因與就醫科別選擇。',
    priority: 3,
    relatedDiseases: ['fatty-liver-disease', 'hepatitis-b', 'hepatitis-c'],
    departmentSlugs: ['gastroenterology'],
    faqs: [
      {
        q: 'AST、ALT 偏高就是肝病嗎？',
        a: '不一定。輕微偏高可能與脂肪肝、飲酒、藥物、劇烈運動、近期感染有關；需搭配病史、其他檢查與複檢判讀。',
      },
      {
        q: 'AST 和 ALT 有什麼不同？',
        a: 'ALT 較具肝臟特異性；AST 也存在於心肌與骨骼肌，劇烈運動或肌肉受傷也會讓 AST 升高。兩者一起看較完整。',
      },
      {
        q: 'GGT 偏高代表什麼？',
        a: 'GGT 與膽道、肝臟有關，常見於飲酒、膽道疾病或某些藥物影響。需搭配 ALP、膽紅素與影像檢查判讀。',
      },
      {
        q: '肝功能正常就代表肝臟沒問題嗎？',
        a: '不一定。肝功能指標正常不代表肝臟完全無異常，仍需搭配病史、B 肝 C 肝篩檢與腹部超音波等檢查。',
      },
      {
        q: '肝功能異常該看哪一科？',
        a: '建議看胃腸肝膽科。若伴隨黃疸、右上腹痛、意識變化等嚴重症狀，應盡速就醫或至急診。',
      },
    ],
  },
  {
    slug: 'kidney-function-guide',
    category: 'report-reading',
    title: '腎功能檢查怎麼看？肌酸酐、eGFR 與尿蛋白解析',
    seoTitle: '腎功能檢查解析：肌酸酐、eGFR、尿蛋白與分期意義｜tw16.net',
    metaDescription:
      '肌酸酐與 eGFR 怎麼解讀？腎功能檢查常見指標、慢性腎臟病分期概念與何時該看腎臟科。',
    priority: 3,
    relatedDiseases: ['chronic-kidney-disease', 'kidney-stones'],
    departmentSlugs: ['nephrology'],
    faqs: [
      {
        q: '肌酸酐偏高就是腎臟病嗎？',
        a: '不一定。單次偏高可能與脫水、感染、藥物、劇烈運動或急性腎損傷有關，需複檢並搭配尿蛋白、eGFR 與病史判讀。',
      },
      {
        q: 'eGFR 偏低該怎麼辦？',
        a: '需確認是否持續三個月以上偏低。若持續低於 60，或短期內明顯下降，建議至腎臟科評估。',
      },
      {
        q: '尿蛋白與 eGFR 哪個重要？',
        a: '兩者都重要。尿蛋白反映腎臟受損，eGFR 反映過濾能力，需一起看才能完整評估。',
      },
      {
        q: '慢性腎臟病分期怎麼判定？',
        a: '依 eGFR 與尿蛋白（或腎損傷證據）綜合判定，且需持續三個月以上。分期須由醫師依完整資料判定，不能只看單一數值。',
      },
      {
        q: '什麼情況該看腎臟科？',
        a: 'eGFR 持續低於 60、持續尿蛋白陽性、血尿合併腎功能異常、電解質異常、水腫或泡泡尿久不消散等，建議至腎臟科評估。',
      },
    ],
  },
  {
    slug: 'blood-sugar-guide',
    category: 'report-reading',
    title: '血糖與糖化血色素怎麼看？空腹血糖、HbA1c 指標解析',
    seoTitle: '血糖與糖化血色素解析：空腹血糖、HbA1c 標準與追蹤｜tw16.net',
    metaDescription:
      '空腹血糖與糖化血色素（HbA1c）代表什麼？糖尿病前期的判斷、追蹤頻率與就醫時機。',
    priority: 3,
    relatedDiseases: ['diabetes'],
    departmentSlugs: ['endocrinology'],
    faqs: [
      {
        q: '空腹血糖偏高就是糖尿病嗎？',
        a: '不一定。糖尿病診斷通常需兩次異常或搭配症狀與其他檢查確認。單次偏高可能與前一晚飲食、壓力、感染等因素有關，需複檢。',
      },
      {
        q: 'HbA1c 反映多久的血糖？',
        a: '約過去 2–3 個月的平均血糖。常用於長期控制評估與調藥依據。',
      },
      {
        q: '糖尿病前期可以恢復嗎？',
        a: '有機會。透過體重控制、規律運動、飲食調整與戒菸，可延緩或避免進展為糖尿病。建議定期追蹤。',
      },
      {
        q: '血糖要多久追蹤一次？',
        a: '一般成人依風險每 1–3 年篩檢；糖尿病前期每 6–12 個月；糖尿病患者通常每 3 個月測 HbA1c。實際依醫師判斷與健保給付規定調整。',
      },
      {
        q: '血糖異常該看哪一科？',
        a: '建議看內分泌暨新陳代謝科。若已確診糖尿病，需追蹤併發症與調整治療，也由此科別協助。',
      },
    ],
  },

  // ── 特殊族群 ──
  {
    slug: 'elderly-medical-guide',
    category: 'special-groups',
    title: '長者就醫指南：高齡者看診準備、陪診與用藥整理',
    seoTitle: '長者就醫指南：看診準備、陪診溝通與多重用藥整理｜tw16.net',
    metaDescription:
      '帶長輩看診前該準備什麼？如何整理多重用藥、與醫師有效溝通，以及高齡者就醫的常見注意事項。',
    priority: 2,
    relatedGuides: ['chronic-prescription-guide', 'drug-interaction-guide'],
    relatedDiseases: ['dementia', 'alzheimers-disease', 'parkinsons-disease'],
    faqs: [
      {
        q: '帶長輩看診要準備什麼？',
        a: '所有藥袋（含中藥、保健食品）、最近檢驗報告、過敏史、主要症狀與持續時間、健保卡與相關證明。助聽器、老花眼鏡也建議帶著。',
      },
      {
        q: '長輩說不清楚症狀怎麼辦？',
        a: '先讓長輩自己講，家屬再補充。可事先用紙筆記錄症狀、時間、變化與用藥，看診時提供給醫師參考。',
      },
      {
        q: '多重用藥有什麼風險？',
        a: '可能造成重複用藥、交互作用、副作用累加，增加跌倒、腸胃出血、低血糖、腎功能惡化等風險。建議定期請醫師或藥師做整體用藥檢視。',
      },
      {
        q: '獨居長輩就醫資源怎麼找？',
        a: '可洽長期照顧管理中心、居家醫療服務、送藥到宅、交通接送等資源。實際依各縣市規定申請。',
      },
      {
        q: '高齡者需要做預防保健嗎？',
        a: '需要。依國健署規定定期接受成人預防保健與癌症篩檢，並依醫師評估接種流感、肺炎鏈球菌等疫苗。',
      },
    ],
  },
  {
    slug: 'child-medical-guide',
    category: 'special-groups',
    title: '兒童就醫指南：小兒科、兒童急診與預防接種',
    seoTitle: '兒童就醫指南：小兒科選擇、兒童急診警訊與預防接種｜tw16.net',
    metaDescription:
      '小朋友發燒、腹瀉什麼時候該掛急診？兒童就醫的科別選擇、急診警訊與預防接種時程重點。',
    priority: 2,
    relatedDiseases: ['childhood-fever', 'enterovirus', 'pediatric-asthma'],
    departmentSlugs: ['pediatrics'],
    faqs: [
      {
        q: '小朋友生病該看哪一科？',
        a: '以 18 歲以下建議先看小兒科。兒童的疾病表現與用藥劑量與成人不同，若需要次專科，小兒科醫師會協助轉介。',
      },
      {
        q: '什麼情況兒童需要掛急診？',
        a: '活動力明顯下降、呼吸急促或困難、抽搐、意識改變、持續嘔吐或脫水、高燒合併出血性皮疹、嚴重腹痛、頭部外傷後意識變化等，應立即送急診或撥打 119。',
      },
      {
        q: '發燒一定要馬上退燒嗎？',
        a: '不一定。重點是孩子的活動力與其他症狀。3 個月以下嬰兒發燒應立即就醫；較大兒童若活動力好，可先觀察並依需要退燒。',
      },
      {
        q: '兒童可以用成人藥嗎？',
        a: '不建議。兒童劑量依體重計算，成人藥品的劑量與劑型可能不適合，應由醫師或藥師評估。',
      },
      {
        q: '預防接種後發燒正常嗎？',
        a: '接種後可能出現輕微發燒、注射部位紅腫，通常數天內緩解。出現嚴重不良反應（呼吸困難、全身皮疹、意識變化）應立即就醫。',
      },
    ],
  },
  {
    slug: 'pregnancy-checkup-guide',
    category: 'special-groups',
    title: '孕婦產檢指南：產檢時程、檢查項目與就醫準備',
    seoTitle: '孕婦產檢指南：產檢時程、檢查項目與就醫準備｜tw16.net',
    metaDescription:
      '產檢時程怎麼安排？各階段檢查項目與就醫前準備，以及孕婦就醫時應主動告知的事項。',
    priority: 3,
    relatedDiseases: ['preeclampsia'],
    departmentSlugs: ['obstetrics-gynecology'],
    faqs: [
      {
        q: '產檢要多久一次？',
        a: '通常初期至 28 週每 4 週一次、28–36 週每 2 週一次、36 週後每週一次。實際依孕婦狀況、醫師評估與健保給付規定調整。',
      },
      {
        q: '產檢要帶什麼？',
        a: '孕婦健康手冊、健保卡、相關證件，以及目前用藥、症狀紀錄與想問的問題。',
      },
      {
        q: '哪些檢查是自費的？',
        a: '部分檢查（如 NIPT、高層次超音波、部分遺傳篩檢）可能為自費項目，處置前應確認金額與必要性，可與醫師討論。',
      },
      {
        q: '孕期出現什麼症狀要立即就醫？',
        a: '陰道出血、劇烈腹痛、持續頭痛或視力模糊、上腹痛、胎動明顯減少、破水、發燒、呼吸困難、嚴重水腫、嚴重嘔吐無法進食等，應立即就醫。',
      },
      {
        q: '孕期可以用藥嗎？',
        a: '任何藥物（含成藥、中藥、保健食品）使用前應先諮詢醫師或藥師。不要自行停用慢性病用藥，應與醫師討論孕期安全用藥。',
      },
    ],
  },

  // ── 慢性病管理 ──
  {
    slug: 'diabetes-management-guide',
    category: 'chronic-disease',
    title: '糖尿病管理指南：血糖監測、飲食與定期檢查',
    seoTitle: '糖尿病管理指南：血糖監測、飲食原則與定期檢查｜tw16.net',
    metaDescription:
      '糖尿病患者的血糖監測頻率、飲食重點、定期檢查項目與就醫追蹤節奏，幫助穩定控制。',
    priority: 2,
    departmentSlugs: ['endocrinology'],
    relatedGuides: ['blood-sugar-guide', 'chronic-prescription-guide'],
    relatedDiseases: ['diabetes'],
    faqs: [
      {
        q: '血糖多久量一次？',
        a: '依治療方式與控制狀況調整。飲食運動控制者可能每週數次；口服藥者依藥物種類；使用胰島素或容易低血糖者需較密集監測。實際依醫師建議。',
      },
      {
        q: '糖尿病飲食要吃什麼？',
        a: '均衡、定時、定量為原則。全穀雜糧、蔬菜、蛋白質、適量油脂；減少精緻糖與含糖飲料；澱粉不過量但不必完全禁食。建議接受營養師個別化指導。',
      },
      {
        q: '糖尿病要定期做哪些檢查？',
        a: 'HbA1c（每 3 個月）、腎功能與尿蛋白、眼底檢查、足部檢查、血脂與血壓等，依醫師建議定期追蹤。',
      },
      {
        q: '低血糖怎麼處理？',
        a: '意識清楚時立即補充 15 公克快速吸收的糖，15 分鐘後再測血糖；意識不清時不要餵食，立即撥打 119。並記錄發生情形，回診時與醫師討論。',
      },
      {
        q: '糖尿病可以運動嗎？',
        a: '可以，且建議規律運動。每週至少 150 分鐘中等強度有氧運動，搭配阻力訓練。運動前後監測血糖，隨身攜帶糖包。有併發症者運動前應先與醫師討論。',
      },
    ],
  },

  // ── 既有 7 篇（existing: true，不生成新頁，僅納入列表與 Sitemap）──
  // 注意：以下 title / metaDescription 為依 slug 推測的合理版本，
  // 建議打開 app/guides/<slug>/page.tsx 用實際文案替換，保持站內一致。
  {
    slug: 'registration-guide',
    category: 'process',
    title: '掛號指南：網路掛號、現場掛號與注意事項',
    seoTitle: '掛號指南：網路掛號、現場掛號與注意事項｜tw16.net',
    metaDescription:
      '網路掛號、電話掛號、現場掛號怎麼選？掛號前要準備什麼、當天注意事項與常見問題。',
    priority: 2,
    existing: true,
    faqs: [],
  },
  {
    slug: 'nhi-card-guide',
    category: 'nhi-rights',
    title: '健保卡指南：申辦、補發與使用注意事項',
    seoTitle: '健保卡指南：申辦、補發與使用注意事項｜tw16.net',
    metaDescription:
      '健保卡怎麼申辦、遺失怎麼補發、就醫時如何使用？常見問題完整說明。',
    priority: 2,
    existing: true,
    faqs: [],
  },
  {
    slug: 'blood-test-guide',
    category: 'report-reading',
    title: '抽血檢查指南：檢驗前準備與報告解讀',
    seoTitle: '抽血檢查指南：檢驗前準備與報告解讀｜tw16.net',
    metaDescription:
      '抽血前要空腹嗎？常見抽血檢驗項目與報告重點，以及檢驗前的準備事項。',
    priority: 3,
    relatedDiseases: ['anemia', 'iron-deficiency-anemia'],
    existing: true,
    faqs: [],
  },
  {
    slug: 'health-checkup-guide',
    category: 'process',
    title: '健康檢查指南：項目選擇、準備與報告解讀',
    seoTitle: '健康檢查指南：項目選擇、準備與報告解讀｜tw16.net',
    metaDescription:
      '成人健檢、自費健檢怎麼選？健檢前準備、常見項目與報告重點說明。',
    priority: 2,
    existing: true,
    faqs: [],
  },
  {
    slug: 'hypertension-guide',
    category: 'chronic-disease',
    title: '高血壓指南：血壓監測、用藥與生活調整',
    seoTitle: '高血壓指南：血壓監測、用藥與生活調整｜tw16.net',
    metaDescription:
      '血壓怎麼量才準？高血壓的用藥原則、生活調整與定期追蹤重點。',
    priority: 2,
    relatedDiseases: ['hypertension'],
    existing: true,
    faqs: [],
  },
  {
    slug: 'new-resident-guide',
    category: 'special-groups',
    title: '新住民就醫指南：健保加保與就醫準備',
    seoTitle: '新住民就醫指南：健保加保與就醫準備｜tw16.net',
    metaDescription:
      '新住民如何加入健保、就醫時需要準備什麼、語言與文化協助資源整理。',
    priority: 3,
    existing: true,
    faqs: [],
  },
  {
    slug: 'cross-strait-guide',
    category: 'special-groups',
    title: '兩岸就醫指南：跨境就醫與健保核退',
    seoTitle: '兩岸就醫指南：跨境就醫與健保核退｜tw16.net',
    metaDescription:
      '在中國大陸就醫後如何申請健保核退？跨境就醫的準備與注意事項。',
    priority: 3,
    existing: true,
    faqs: [],
  },
  {
    slug: 'hyperlipidemia-guide',
    category: 'chronic-disease',
    title: '高血脂管理指南：血脂檢查、飲食調整與用藥時機',
    seoTitle: '高血脂管理指南：血脂檢查、飲食調整與用藥時機｜tw16.net',
    metaDescription:
      '整理高血脂的血脂四項指標、判讀原則、飲食與運動調整重點，以及什麼時候該由醫師評估用藥。',
    priority: 2,
    departmentSlugs: ['family-medicine', 'internal-medicine'],
    relatedGuides: ['lipid-profile-guide', 'chronic-kidney-disease-guide'],
    relatedDiseases: ['hyperlipidemia'],
    faqs: [
      { q: '高血脂一定要吃藥嗎？', a: '不一定。醫師會先評估整體心血管風險；若風險不高，通常會先建議生活型態調整並在一段時間後重測。實際是否用藥依醫師評估。' },
      { q: '高血脂有症狀嗎？', a: '多數高血脂沒有明顯症狀，常在健康檢查或就醫抽血時才發現，因此需要定期檢查。' },
      { q: '吃素就不會高血脂嗎？', a: '不一定。素食若攝取過多精緻澱粉、油炸物或加工食品，仍可能血脂異常，重點是整體飲食組成。' },
      { q: '血脂正常可以不用再檢查嗎？', a: '血脂會隨年齡、飲食與生活型態變化，仍建議依年齡與風險因子定期檢查，實際頻率與醫師討論。' },
    ],
  },
  {
    slug: 'chronic-kidney-disease-guide',
    category: 'chronic-disease',
    title: '慢性腎臟病管理指南：分期、成因與日常照護',
    seoTitle: '慢性腎臟病管理指南：分期、成因與日常照護｜tw16.net',
    metaDescription:
      '整理慢性腎臟病的分期、常見成因、飲食與用藥注意事項，以及什麼時候該就醫追蹤。',
    priority: 2,
    departmentSlugs: ['internal-medicine', 'dialysis'],
    relatedGuides: ['hyperlipidemia-guide', 'kidney-function-guide'],
    relatedDiseases: ['chronic-kidney-disease'],
    faqs: [
      { q: '腎功能不好一定要洗腎嗎？', a: '不一定。多數患者在早期至中期透過控制血糖血壓、飲食調整與規律追蹤可延緩惡化，是否需要透析由醫師評估。' },
      { q: '腎臟病患者可以吃蛋白質嗎？', a: '可以，但需依期別與個人狀況調整攝取量，建議諮詢醫師或營養師。' },
      { q: '腎臟病可以吃中藥嗎？', a: '部分中藥或保健食品可能含傷腎成分或與西藥交互作用，服用前請先告知醫師與藥師，勿自行購買來路不明產品。' },
      { q: '慢性腎臟病有哪些常見原因？', a: '糖尿病與高血壓是台灣最常見的兩大原因，其他包括腎絲球腎炎、遺傳疾病與藥物傷害等。' },
    ],
  },
  {
    slug: 'asthma-management-guide',
    category: 'chronic-disease',
    title: '氣喘管理指南：誘發因素、日常控制與急性發作警訊',
    seoTitle: '氣喘管理指南：誘發因素、日常控制與急性發作警訊｜tw16.net',
    metaDescription:
      '整理氣喘的常見誘發因素、控制型與緩解型藥物的用途差異、日常控制重點與急性發作就醫警訊。',
    priority: 2,
    departmentSlugs: ['internal-medicine', 'family-medicine'],
    relatedGuides: ['child-medical-guide'],
    relatedDiseases: ['asthma', 'pediatric-asthma'],
    faqs: [
      { q: '氣喘會好嗎？', a: '氣喘是慢性疾病，多數人需長期控制；部分兒童隨年齡成長症狀可能改善，但仍需依醫師評估追蹤。' },
      { q: '沒有症狀就可以停藥嗎？', a: '不建議自行停藥。控制型藥物針對氣道慢性發炎，停藥後發炎可能持續存在，增加急性發作風險。' },
      { q: '氣喘可以運動嗎？', a: '多數氣喘患者可以運動，規律運動對健康有益；若運動會誘發症狀，可與醫師討論運動前用藥或調整方式。' },
      { q: '氣喘急性發作該怎麼辦？', a: '若呼吸困難加劇、說話困難、緩解型藥物無效或唇色發紫，應立即就醫或撥打 119。' },
    ],
  },
  {
    slug: 'lipid-profile-guide',
    category: 'report-reading',
    title: '血脂報告判讀指南：四項指標與異常數值怎麼看',
    seoTitle: '血脂報告判讀指南：四項指標與異常數值怎麼看｜tw16.net',
    metaDescription:
      '說明血脂四項指標的意義、報告數值判讀原則、影響判讀的因素，以及看到異常數值時的建議做法。',
    priority: 2,
    departmentSlugs: ['family-medicine', 'internal-medicine'],
    relatedGuides: ['hyperlipidemia-guide'],
    relatedDiseases: ['hyperlipidemia'],
    faqs: [
      { q: '血脂檢查一定要空腹嗎？', a: '部分血脂項目（尤其三酸甘油酯）建議空腹受檢，實際要求依各院所與醫師指示。' },
      { q: '膽固醇偏低有關係嗎？', a: '膽固醇過低較少見，可能與營養、甲狀腺或其他疾病有關，若明顯偏低建議由醫師評估。' },
      { q: '吃保健食品可以降血脂嗎？', a: '部分保健食品可能影響血脂，但效果與安全性因產品而異，且可能與藥物交互作用，服用前請告知醫師或藥師。' },
      { q: 'LDL 多少算高？', a: '理想範圍與治療目標依個人心血管風險而異，需由醫師綜合年齡、血壓、血糖、吸菸與家族史評估。' },
    ],
  },
  {
    slug: 'thyroid-function-guide',
    category: 'report-reading',
    title: '甲狀腺功能判讀指南：TSH、Free T4 與常見異常',
    seoTitle: '甲狀腺功能判讀指南：TSH、Free T4 與常見異常｜tw16.net',
    metaDescription:
      '說明甲狀腺功能常見檢查項目、數值意義、影響判讀的因素，以及什麼時候該就醫進一步評估。',
    priority: 2,
    departmentSlugs: ['internal-medicine', 'family-medicine'],
    relatedGuides: ['hyperlipidemia-guide'],
    relatedDiseases: ['hyperthyroidism', 'hypothyroidism'],
    faqs: [
      { q: 'TSH 偏高就一定是甲狀腺低下嗎？', a: '不一定。TSH 偏高需搭配 Free T4 與症狀綜合判讀，部分情形可能是暫時性變化，請由醫師確認。' },
      { q: '甲狀腺檢查需要空腹嗎？', a: '一般甲狀腺功能抽血不要求空腹，若同時安排其他需空腹的檢查，依院所指示辦理。' },
      { q: '甲狀腺結節一定要處理嗎？', a: '不一定。多數甲狀腺結節為良性，醫師會依超音波特徵與大小決定是否需進一步檢查或追蹤。' },
      { q: '甲狀腺功能異常會有哪些症狀？', a: '亢進可能出現心悸、手抖、怕熱、體重減輕；低下可能出現疲倦、怕冷、水腫等，症狀不一定明顯，需抽血確認。' },
    ],
  },
  {
    slug: 'foreigner-medical-guide',
    category: 'special-groups',
    title: '外籍人士就醫指南：健保加保、證件與語言協助',
    seoTitle: '外籍人士就醫指南：健保加保、證件與語言協助｜tw16.net',
    metaDescription:
      '整理外籍人士在台就醫的健保加保資格、就醫證件準備、語言協助資源與常見注意事項。',
    priority: 2,
    departmentSlugs: ['family-medicine'],
    relatedGuides: ['new-resident-guide', 'cross-strait-guide'],
    faqs: [
      { q: '外籍人士可以加入健保嗎？', a: '依規定在台居留滿 6 個月的外籍人士可透過雇主或自行辦理加保，實際資格與程序依健保署公告為準。' },
      { q: '沒有健保卡可以看醫生嗎？', a: '可以。未加保或健保卡未核發前，醫療院所會先以自費結算，實際費用依院所與項目而定。' },
      { q: '外籍人士的健保卡可以給家人使用嗎？', a: '不行。健保卡僅限本人使用，借給他人或借用他人健保卡都可能違法。' },
      { q: '語言不通怎麼辦？', a: '可先詢問院所是否提供通譯或語言協助，或請熟悉中文的親友陪同，就醫前將症狀與用藥寫下也有幫助。' },
    ],
  },
  {
    slug: 'disability-medical-guide',
    category: 'special-groups',
    title: '身心障礙者就醫指南：身障證明、無障礙與輔具資源',
    seoTitle: '身心障礙者就醫指南：身障證明、無障礙與輔具資源｜tw16.net',
    metaDescription:
      '整理身心障礙者就醫的準備事項、身障證明用途、無障礙設施確認與輔具及長照資源。',
    priority: 2,
    departmentSlugs: ['rehabilitation'],
    relatedGuides: ['rural-medical-guide'],
    faqs: [
      { q: '沒有身障證明就醫會有影響嗎？', a: '就醫本身不會因有無身障證明而受影響，但部分醫療補助或輔具資源需憑身障證明申請，實際資格依主管機關規定。' },
      { q: '身障證明需要定期換發嗎？', a: '身心障礙證明依規定有有效期限，屆期需重新鑑定換發，實際規定依主管機關公告。' },
      { q: '就醫時可以要求無障礙協助嗎？', a: '可事先與院所聯繫說明需求，確認可提供的協助方式；各院所設施與服務不同。' },
      { q: '有哪些輔具資源可以申請？', a: '部分輔具可依規定申請補助或評估，實際項目與流程依主管機關公告，建議先向當地社會局洽詢。' },
    ],
  },
  {
    slug: 'rural-medical-guide',
    category: 'special-groups',
    title: '偏鄉就醫指南：醫療資源、交通與就醫前準備',
    seoTitle: '偏鄉就醫指南：醫療資源、交通與就醫前準備｜tw16.net',
    metaDescription:
      '整理偏鄉就醫的常見挑戰、可善用的衛生所與巡迴醫療資源、就醫前準備與交通協助資訊。',
    priority: 2,
    departmentSlugs: ['family-medicine'],
    relatedGuides: ['disability-medical-guide', 'referral-guide'],
    faqs: [
      { q: '偏鄉看診一定要到大醫院嗎？', a: '不一定。基層院所與衛生所可處理多數常見問題；若需專科檢查或治療，醫師會協助評估是否轉診。' },
      { q: '偏鄉有交通補助嗎？', a: '部分縣市提供就醫交通補助或復康巴士等服務，實際資格與申請方式依各縣市規定，可向當地社會局或衛生局洽詢。' },
      { q: '遠距醫療可以用嗎？', a: '部分院所提供遠距會診或諮詢服務，實際可用項目與適用地區依院所與主管機關規定。' },
      { q: '偏鄉緊急狀況怎麼辦？', a: '請立即撥打 119。偏鄉緊急醫療後送時間可能較長，慢性病患者平時規律追蹤並備妥緊急聯絡資訊有助降低風險。' },
    ],
  },
  {
    slug: 'hospitalization-prep-guide',
    category: 'process',
    title: '住院準備指南：證件、用藥清單、陪病與費用',
    seoTitle: '住院準備指南：證件、用藥清單、陪病與費用｜tw16.net',
    metaDescription:
      '整理住院前要準備的證件與用藥清單、陪病與照護安排、費用與部分負擔注意事項。',
    priority: 2,
    departmentSlugs: ['family-medicine'],
    relatedGuides: ['discharge-prep-guide', 'first-visit-guide'],
    relatedDiseases: ['pneumonia', 'appendicitis'],
    faqs: [
      { q: '住院一定要有人陪病嗎？', a: '依病情與院所規定而異。部分情形可自理，部分情形建議有家屬或陪病人員協助，實際可與護理站討論。' },
      { q: '住院期間可以服用自己帶的藥嗎？', a: '不建議自行服用院外藥物。住院期間用藥應由醫護人員評估與安排，若有自備藥物請主動告知。' },
      { q: '住院費用可以先預估嗎？', a: '可向院所詢問預估費用與繳費方式，實際金額依住院天數、病房等級與自費項目而定。' },
      { q: '住院要帶什麼證件？', a: '健保卡、身分證及院所要求的相關文件，並建議準備用藥清單與過往檢查報告。' },
    ],
  },
  {
    slug: 'discharge-prep-guide',
    category: 'process',
    title: '出院準備指南：用藥、回診與長照銜接',
    seoTitle: '出院準備指南：用藥、回診與長照銜接｜tw16.net',
    metaDescription:
      '整理出院前的準備事項、出院準備服務、用藥與回診追蹤，以及需要長期照護時的銜接資源。',
    priority: 2,
    departmentSlugs: ['family-medicine'],
    relatedGuides: ['hospitalization-prep-guide', 'chronic-prescription-guide'],
    relatedDiseases: ['stroke', 'heart-failure'],
    faqs: [
      { q: '出院後可以馬上回原本的診所嗎？', a: '可依出院摘要與醫師建議安排。部分情形需先回醫院回診追蹤，之後再由診所接手；實際依醫師指示。' },
      { q: '出院準備服務要另外申請嗎？', a: '可主動向醫護人員詢問。部分院所在出院前會評估照護需求並提供轉介，實際流程依各院規定。' },
      { q: '出院後用藥和住院時不一樣怎麼辦？', a: '出院時醫師會調整用藥，請以出院帶藥與醫囑為準；若有疑問，可向醫師或藥師確認。' },
      { q: '有長照需求怎麼銜接？', a: '可透過各縣市長期照顧管理中心申請評估與轉介，或於出院前詢問院所的出院準備服務。' },
    ],
  },
  {
    slug: 'antibiotic-use-guide',
    category: 'medication-safety',
    title: '抗生素正確使用指南：常見迷思、療程與副作用',
    seoTitle: '抗生素正確使用指南：常見迷思、療程與副作用｜tw16.net',
    metaDescription:
      '整理抗生素的正確使用觀念、常見迷思、副作用與抗藥性問題，幫助你與醫師共同做出合適的用藥決定。',
    priority: 2,
    departmentSlugs: ['family-medicine'],
    relatedGuides: ['drug-interaction-guide', 'prescription-guide'],
    faqs: [
      { q: '感冒要吃抗生素嗎？', a: '多數感冒是病毒引起，抗生素對病毒無效。是否需抗生素由醫師評估。' },
      { q: '抗生素療程一定要吃完嗎？', a: '多數情況建議依醫囑完成療程，避免細菌殘留或抗藥性。是否調整療程請與醫師討論。' },
      { q: '抗生素可以跟牛奶一起吃嗎？', a: '部分抗生素會與牛奶或含鈣食物影響吸收，實際依藥物種類而異，服用前可詢問醫師或藥師。' },
      { q: '吃抗生素會影響避孕藥效果嗎？', a: '部分抗生素可能影響避孕藥效果，實際依藥物種類而異，建議與醫師或藥師確認。' },
    ],
  },
  {
    slug: 'painkiller-safety-guide',
    category: 'medication-safety',
    title: '止痛藥安全使用指南：種類、劑量與副作用',
    seoTitle: '止痛藥安全使用指南：種類、劑量與副作用｜tw16.net',
    metaDescription:
      '整理常見止痛藥的類型、正確使用方式、副作用與注意事項，幫助你安全用藥。',
    priority: 2,
    departmentSlugs: ['family-medicine'],
    relatedGuides: ['drug-interaction-guide', 'chronic-kidney-disease-guide'],
    faqs: [
      { q: '止痛藥可以空腹吃嗎？', a: '部分止痛藥建議飯後服用以減少腸胃不適，實際依藥品說明或醫師藥師指示。' },
      { q: '止痛藥吃多了會怎樣？', a: '過量可能造成肝臟、腎臟或腸胃傷害，嚴重時可能危及生命。應依建議劑量使用，若不慎過量請立即就醫。' },
      { q: '頭痛可以長期吃止痛藥嗎？', a: '不建議長期自行服用。過度使用止痛藥可能導致藥物過度使用性頭痛，若頭痛頻繁建議就醫評估。' },
      { q: '止痛藥和酒精可以一起嗎？', a: '服用止痛藥期間應避免過量飲酒，以免增加肝臟負擔。' },
    ],
  },
  {
    slug: 'herbal-supplement-guide',
    category: 'medication-safety',
    title: '保健食品與中藥交互作用指南：使用注意事項',
    seoTitle: '保健食品與中藥交互作用指南：使用注意事項｜tw16.net',
    metaDescription:
      '整理保健食品與中藥可能與西藥交互作用的風險、使用注意事項與就醫時應告知的資訊。',
    priority: 2,
    departmentSlugs: ['family-medicine'],
    relatedGuides: ['drug-interaction-guide'],
    faqs: [
      { q: '保健食品可以取代藥物嗎？', a: '不建議。保健食品與中藥不應取代醫師開立的藥物，若有調整需求請與醫師討論。' },
      { q: '中藥與西藥可以一起吃嗎？', a: '部分中藥與西藥可能交互作用，建議間隔服用並告知醫師與藥師，由專業人員評估。' },
      { q: '如何判斷保健食品是否安全？', a: '選購時注意產品標示、來源與許可字號，避免來路不明產品；若有疑慮可諮詢醫師或藥師。' },
      { q: '哪些人要特別注意保健食品？', a: '慢性病患者、孕婦與哺乳婦女、手術前後患者，以及正在服用多種藥物者應特別注意並告知醫師。' },
    ],
  },
  {
    slug: 'nhi-reimbursement-guide',
    category: 'nhi-rights',
    title: '健保自費與差額負擔指南：常見項目與確認方式',
    seoTitle: '健保自費與差額負擔指南：常見項目與確認方式｜tw16.net',
    metaDescription:
      '整理健保給付與自費的差異、差額負擔、常見自費項目與就醫前的確認方式。',
    priority: 2,
    departmentSlugs: ['family-medicine'],
    relatedGuides: ['nhi-copayment-guide', 'hospitalization-prep-guide'],
    faqs: [
      { q: '自費項目一定要做嗎？', a: '不一定。醫師建議自費項目時，可詢問必要性、風險與替代方案，再共同決定。' },
      { q: '健保不給付的項目可以申請補助嗎？', a: '部分情形可能有其他補助或商業保險理賠，實際依各項規定與保單內容。' },
      { q: '如何查詢健保給付規定？', a: '可透過健保署網站、健保快易通 APP 或向院所詢問，實際規定以健保署公告為準。' },
      { q: '商業保險可以理賠自費項目嗎？', a: '部分自費項目可能可申請商業保險理賠，實際依保單內容與理賠條件，就醫前可先確認。' },
    ],
  },
  {
    slug: 'medical-record-guide',
    category: 'nhi-rights',
    title: '病歷與檢查報告取得指南：申請方式與注意事項',
    seoTitle: '病歷與檢查報告取得指南：申請方式與注意事項｜tw16.net',
    metaDescription:
      '整理如何取得病歷與檢查報告、常見申請方式、費用與注意事項。',
    priority: 2,
    departmentSlugs: ['family-medicine'],
    relatedGuides: ['first-visit-guide', 'nhi-app-guide'],
    faqs: [
      { q: '可以申請家人的病歷嗎？', a: '需依規定辦理，通常需委託書與相關證明文件，實際依各院規定。' },
      { q: '病歷申請要多久？', a: '依各院規定與資料複雜度而異，建議提前申請並確認工作天數。' },
      { q: '健保快易通可以看到所有病歷嗎？', a: '健保快易通可查詢部分就醫與用藥紀錄，完整病歷仍需向院所申請。' },
      { q: '病歷與檢查報告可以作為第二意見參考嗎？', a: '可以。取得報告後可作為轉診、尋求第二意見或後續追蹤的參考資料。' },
    ],
  },
];

export const guideSlugs = guides.map((g) => g.slug);

export function getGuide(slug: string): GuideEntry | undefined {
  return guides.find((g) => g.slug === slug);
}

export function getGuidesByCategory(category: GuideCategory): GuideEntry[] {
  return guides.filter((g) => g.category === category);
}