import type { GuideContent } from '@/lib/guides/types';

export const content: GuideContent = {
  intro: (
    <p>
      止痛藥是常見的成藥與處方藥，但不同種類的止痛藥用途與風險不同。這篇指南整理常見止痛藥的類型、正確使用方式、副作用與注意事項，幫助你安全用藥。
    </p>
  ),
  highlights: [
    '常見止痛藥分為乙醯胺酚與非類固醇消炎止痛藥（NSAIDs）兩大類。',
    '依藥品說明或醫師藥師指示使用，不可超過建議劑量。',
    '長期或過量使用止痛藥可能傷肝、傷腎或引起腸胃不適。',
    '服用前應告知醫師或藥師其他用藥與病史。',
  ],
  body: (
    <>
      <h2>常見止痛藥類型</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li><strong>乙醯胺酚（Acetaminophen）</strong>：常見於退燒止痛藥，過量可能傷肝。</li>
        <li><strong>非類固醇消炎止痛藥（NSAIDs）</strong>：如布洛芬、雙氯芬酸等，具消炎作用，可能傷胃或腎。</li>
        <li><strong>阿斯匹靈</strong>：低劑量用於心血管預防，高劑量用於止痛，需依醫師指示。</li>
        <li><strong>其他處方止痛藥</strong>：如類鴉片止痛藥，需由醫師開立並依指示使用。</li>
      </ul>

      <h2>正確使用方式</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li><strong>依藥品說明或醫囑使用</strong>：不可超過建議劑量或頻率。</li>
        <li><strong>注意成分重複</strong>：多種成藥可能含相同成分，同時服用可能過量。</li>
        <li><strong>避免長期自行使用</strong>：疼痛持續超過數日應就醫找出原因。</li>
        <li><strong>與食物併用</strong>：部分止痛藥建議飯後服用以減少腸胃不適。</li>
      </ul>

      <h2>副作用與注意事項</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li><strong>腸胃不適</strong>：NSAIDs 可能引起胃痛、胃潰瘍，建議與食物併用或依醫師指示。</li>
        <li><strong>肝腎負擔</strong>：過量乙醯胺酚可能傷肝，長期 NSAIDs 可能影響腎功能。</li>
        <li><strong>過敏反應</strong>：如皮疹、呼吸困難，出現時應立即停藥並就醫。</li>
        <li><strong>酒精</strong>：服用止痛藥期間應避免過量飲酒，以免增加肝臟負擔。</li>
      </ul>

      <h2>哪些人要特別注意</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>肝臟或腎臟疾病患者</li>
        <li>胃潰瘍或腸胃道出血病史者</li>
        <li>懷孕或哺乳婦女</li>
        <li>正在服用其他藥物者（可能交互作用）</li>
      </ul>

      <h2>常見問題</h2>

      <h3>止痛藥可以空腹吃嗎</h3>
      <p>
        部分止痛藥建議飯後服用以減少腸胃不適，實際依藥品說明或醫師藥師指示。
      </p>

      <h3>止痛藥吃多了會怎樣</h3>
      <p>
        過量可能造成肝臟、腎臟或腸胃傷害，嚴重時可能危及生命。應依建議劑量使用，若不慎過量請立即就醫。
      </p>

      <h3>頭痛可以長期吃止痛藥嗎</h3>
      <p>
        不建議長期自行服用。過度使用止痛藥可能導致藥物過度使用性頭痛，若頭痛頻繁建議就醫評估。
      </p>
    </>
  ),
};
