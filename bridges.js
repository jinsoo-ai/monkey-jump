/* ============================================================================
 *  🐒 몽키 점프 v54 — AdBridge / StoreBridge (광고·스토어 결제 추상화 · 웹 모의 체험)
 *
 *  웹(GitHub Pages) 빌드에서는 실제 AdMob SDK·Google Play Billing·StoreKit 을
 *  호출하지 않는다. 대신 이 파일이 안전한 "모의 체험(Mock)" 구현을 제공한다.
 *
 *  ▶ 스토어 패키징(Capacitor + @capacitor-community/admob + Play Billing 등) 시
 *    index.html 의 <script src="bridges.js"> 를 앱 빌드용 브리지 파일 하나로만
 *    교체하면 게임 코드(game.js)는 그대로 재사용할 수 있다.
 *
 *  공개 API (game.js 가 쓰는 전부)
 *  ── AdBridge ─────────────────────────────────────────────────────────────
 *   AdBridge.isMock           : true (웹 모의 체험) / false (실 SDK 브리지)
 *   AdBridge.provider         : 'mock' | 'admob' | ...
 *   AdBridge.rewarded(opts)   : Promise<{ ok, rewarded, placement }>
 *                               opts.placement = 'revive' | 'gacha_ticket'
 *   AdBridge.interstitial(opts): Promise<{ ok, shown, placement }>
 *                               opts.placement = 'gameover_result' 등 (요청 시점에만)
 *   AdBridge.isRewardedReady() : boolean
 *  ── StoreBridge ───────────────────────────────────────────────────────────
 *   StoreBridge.isMock        : true (모의 결제) / false (실 IAP 브리지)
 *   StoreBridge.provider      : 'mock' | 'play_billing' | 'storekit'
 *   StoreBridge.products      : { starter_bundle, skin_single, face_color_ticket, gender_change_ticket, nick_change_ticket }
 *   StoreBridge.purchase(id)  : Promise<{ ok, productId, mock, token, reason? }>
 *   StoreBridge.restore()     : Promise<{ ok, owned: [productId...] }>
 *
 *  ※ 실제 결제·광고 노출은 이 웹 빌드에서 절대 일어나지 않는다. 가격 표시는
 *    engine.js 의 SHOP_STARTER / SHOP_SKIN_SINGLE 상수가 단일 출처다.
 * ========================================================================== */
(function (global) {
  'use strict';

  /* 모의 체험 지연(ms) — UI 전환만 잠깐 보여 주는 용도 */
  var MOCK_DELAY = 260;

  function mockDelay(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, Math.max(0, ms || 0)); });
  }

  /* ── 보상형 광고 브리지 ─────────────────────────────────────────────── */
  var AdBridge = {
    isMock: true,
    provider: 'mock',
    rewarded: function (opts) {
      opts = opts || {};
      /* 웹 모의 체험: 실제 광고 없이 시청 완료로 처리한다(실제 보상 지급 규칙은
       *  게임 코드의 하루 2장 제한·판당 부활 1회·천장 등 순수 로직이 담당). */
      return mockDelay(MOCK_DELAY).then(function () {
        return { ok: true, rewarded: true, placement: opts.placement || 'unknown', mock: true };
      });
    },
    interstitial: function (opts) {
      opts = opts || {};
      /* 전면광고: 게임코드가 게임오버→결과 전환 시점에만 호출한다. 앱 시작/로딩 시 호출 금지. */
      return mockDelay(MOCK_DELAY).then(function () {
        return { ok: true, shown: true, placement: opts.placement || 'gameover_result', mock: true };
      });
    },
    isRewardedReady: function () { return true; }
  };

  /* ── 스토어(인앱 결제) 브리지 ────────────────────────────────────────── */
  var PRODUCTS = {
    starter_bundle: { id: 'starter_bundle', title: '스타터 번들', price: 4900, priceLabel: '₩4,900', consumable: false },
    skin_single: { id: 'skin_single', title: '스페셜 스킨 단품', price: 3300, priceLabel: '₩3,300', consumable: false },
    /* v54: 소모형 변경권 2종 — 구매할 때마다 1장 지급 · 재구매 가능 */
    face_color_ticket: { id: 'face_color_ticket', title: '얼굴색 변경권 (1회)', price: 1100, priceLabel: '₩1,100', consumable: true },
    gender_change_ticket: { id: 'gender_change_ticket', title: '성별 변경권 (1회)', price: 600, priceLabel: '₩600', consumable: true },
    /* v61 (#28519 #3): 닉네임 변경권 ₩600 — 구매할 때마다 1장 지급 · 재구매 가능 */
    nick_change_ticket: { id: 'nick_change_ticket', title: '닉네임 변경권 (1회)', price: 600, priceLabel: '₩600', consumable: true }
  };

  var StoreBridge = {
    isMock: true,
    provider: 'mock',
    products: PRODUCTS,
    purchase: function (productId) {
      /* 웹 모의 체험: 실제 청구 없이 구매 성공을 돌려준다. 게임 코드는 이 결과를
       *  로컬(모의) 소유 기록에만 저장하고, 실제 결제 영수증 검증은 스토어 브리지가 맡는다. */
      if (!PRODUCTS[productId]) {
        return Promise.resolve({ ok: false, productId: productId, mock: true, reason: 'unknown-product' });
      }
      return mockDelay(MOCK_DELAY).then(function () {
        return { ok: true, productId: productId, mock: true, token: 'mock-' + productId + '-' + Date.now() };
      });
    },
    restore: function () {
      return mockDelay(0).then(function () { return { ok: true, owned: [], mock: true }; });
    }
  };

  global.AdBridge = AdBridge;
  global.StoreBridge = StoreBridge;
  if (typeof module !== 'undefined' && module.exports) module.exports = { AdBridge: AdBridge, StoreBridge: StoreBridge };
})(typeof globalThis !== 'undefined' ? globalThis : this);
