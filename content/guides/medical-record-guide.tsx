import type { GuideContent } from '@/lib/guides/types';

export const content: GuideContent = {
  intro: (
    <p>
      病歷與檢查報告是就醫與後續追蹤的重要資料。這篇指南整理如何取得病歷與檢查報告、常見申請方式、費用與注意事項。
    </p>
  ),
  highlights: [
    '民眾可依規定申請自己的病歷與檢查報告。',
    '申請方式包含臨櫃、網路或委託他人辦理。',
    '部分情形可能需支付工本費。',
    '取得報告後可作為轉診、第二意見或後續追蹤參考。',
  ],
  body: (
    <>
      <h2>可以申請哪些資料</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li><strong>病歷摘要</strong>：就醫紀錄、診斷與治療摘要。</li>
        <li><strong>檢查報告</strong>：抽血、影像、內視鏡等檢查結果。</li>
        <li><strong>出院摘要</strong>：住院期間的診斷、治療與出院建議。</li>
        <li><strong>影像光碟</strong>：電腦斷層、磁振造影等影像資料。</li>
      </ul>

      <h2>申請方式</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li><strong>臨櫃申請</strong>：至院所病歷室或服務台辦理，攜帶身分證件。</li>
        <li><strong>網路申請</strong>：部分院所提供的線上申請服務。</li>
        <li><strong>委託他人辦理</strong>：需備妥委託書與雙方證件。</li>
        <li><strong>健保快易通</strong>：可查詢部分就醫與用藥紀錄。</li>
      </ul>

      <h2>費用與工作天數</h2>
      <p>
        病歷與報告申請可能需支付工本費，實際金額與工作天數依各院規定。部分情形（如轉診）可能免費或依規定辦理。
      </p>

      <h2>取得報告後的用途</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>轉診或尋求第二意見時提供醫師參考。</li>
        <li>後續追蹤與比較檢查結果。</li>
        <li>商業保險理賠或報稅參考。</li>
        <li>個人健康紀錄保存。</li>
      </ul>

      <h2>常見問題</h2>

      <h3>可以申請家人的病歷嗎</h3>
      <p>
        需依規定辦理，通常需委託書與相關證明文件，實際依各院規定。
      </p>

      <h3>病歷申請要多久</h3>
      <p>
        依各院規定與資料複雜度而異，建議提前申請並確認工作天數。
      </p>

      <h3>健保快易通可以看到所有病歷嗎</h3>
      <p>
        健保快易通可查詢部分就醫與用藥紀錄，完整病歷仍需向院所申請。
      </p>
    </>
  ),
};
