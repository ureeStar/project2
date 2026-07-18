const CATEGORY_LABELS = {
  coffee: "Coffee",
  tea: "Non-Coffee",
  ade: "Non-Coffee",
  dessert: "Dessert",
};

const CATEGORY_INITIALS = {
  coffee: "C",
  tea: "N",
  ade: "N",
  dessert: "D",
};

const MENU_IMAGE_FALLBACKS = {
  americano: "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=1200&q=80",
  latte: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1200&q=80",
  cappuccino: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=1200&q=80",
  "vanilla-latte": "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=1200&q=80",
  "earl-grey": "https://images.unsplash.com/photo-1547825407-2d060104b7f8?auto=format&fit=crop&w=1200&q=80",
  peppermint: "https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?auto=format&fit=crop&w=1200&q=80",
  "lemon-ade": "https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=1200&q=80",
  "grapefruit-ade": "https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1200&q=80",
  cheesecake: "https://images.unsplash.com/photo-1524351199678-941a58a3df50?auto=format&fit=crop&w=1200&q=80",
  croissant: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1200&q=80",
};

const PREFERENCE_LABELS = {
  moods: {
    calm: "편안한 무드",
    focused: "집중하고 싶은 순간",
    tired: "피곤한 순간",
    cheerful: "달콤한 기분 전환",
    comfort: "쉬어 가고 싶은 무드",
    classic: "기본에 충실한 취향",
    refresh: "상쾌한 기분",
    bold: "강한 한 잔이 필요한 순간",
  },
  weathers: {
    sunny: "맑은 날씨",
    hot: "더운 날씨",
    rainy: "비 오는 날씨",
    cold: "추운 날씨",
    cloudy: "흐린 날씨",
  },
  tastes: {
    sweet: "달콤한 맛",
    creamy: "크리미한 맛",
    bold: "진한 맛",
    clean: "깔끔한 맛",
    refreshing: "상쾌한 맛",
    citrus: "산미 있는 맛",
    nutty: "고소한 맛",
    rich: "묵직한 맛",
    bitter: "쌉싸름한 맛",
    soft: "부드러운 맛",
    floral: "은은한 향",
    herbal: "허브 계열의 향",
    tart: "톡 쏘는 산뜻함",
    buttery: "버터리한 풍미",
    light: "가벼운 질감",
    savory: "담백한 풍미",
  },
  temperatures: {
    hot: "따뜻한 음료",
    cold: "차가운 음료",
  },
  caffeine: {
    none: "카페인이 거의 없는 구성이에요",
    low: "카페인 부담이 적은 편이에요",
    medium: "적당한 카페인으로 리듬을 살리기 좋아요",
    high: "카페인이 또렷하게 들어 있어요",
  },
};

const RECOMMENDATION_STEPS = [
  { index: 1, title: "1단계 · 기분 선택", key: "mood", required: true },
  { index: 2, title: "2단계 · 날씨 선택", key: "weather", required: true },
  { index: 3, title: "3단계 · 취향 선택", key: "tastes", required: false },
];

const recommendationState = {
  step: 1,
};

function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function renderMenuImage(menu, className = "featured-card-image") {
  const initial = CATEGORY_INITIALS[menu.categoryId] || "M";
  const safeInitial = escapeHTML(initial);
  const imageUrl = menu.image || MENU_IMAGE_FALLBACKS[menu.id] || "";

  if (!imageUrl) {
    return `<div class="${className}" data-initial="${safeInitial}"></div>`;
  }

  return `
    <div class="${className} has-image" data-initial="${safeInitial}" data-menu-id="${escapeHTML(menu.id)}">
      <img src="${escapeHTML(imageUrl)}" alt="${escapeHTML(menu.name)}" loading="lazy" />
    </div>
  `;
}

function getAvailableMenus() {
  return getAllMenus().filter((menu) => !menu.soldOut && menu.isActive !== false);
}

function normalizeServing(serving) {
  if (serving === "warm") {
    return "hot";
  }

  return serving || null;
}

function getWeatherTemperatureMatch(weather) {
  if (weather === "sunny" || weather === "hot") {
    return "cold";
  }

  if (weather === "rainy" || weather === "cold") {
    return "hot";
  }

  return null;
}

function calculateRecommendationScore(menu, preferences) {
  const meta = menu.recommendation || {};
  const moods = Array.isArray(meta.moods) ? meta.moods : [];
  const weathers = Array.isArray(meta.weathers) ? meta.weathers : [];
  const tastes = Array.isArray(meta.tastes) ? meta.tastes : [];
  const normalizedServing = normalizeServing(meta.serving);
  const matchedTastes = preferences.tastes.filter((taste) => tastes.includes(taste));
  let score = 0;

  if (preferences.mood && moods.includes(preferences.mood)) {
    score += 4;
  }

  if (preferences.weather && weathers.includes(preferences.weather)) {
    score += 3;
  }

  if (matchedTastes.length) {
    score += matchedTastes.length * 2;
  }

  if (preferences.temperature && preferences.temperature === normalizedServing) {
    score += 2;
  }

  if (preferences.decaf && meta.decaf) {
    score += 4;
  }

  if ((preferences.mood === "focused" || preferences.mood === "tired") && ["medium", "high"].includes(meta.caffeine)) {
    score += 2;
  }

  if (preferences.weather && getWeatherTemperatureMatch(preferences.weather) === normalizedServing) {
    score += 2;
  }

  score += (Number(meta.popularity) || 0) * 0.35;

  return {
    score,
    matchedTastes,
    normalizedServing,
    popularity: Number(meta.popularity) || 0,
  };
}

function getRecommendedMenus(menus, preferences) {
  return menus
    .map((menu, index) => ({
      menu,
      scoreData: calculateRecommendationScore(menu, preferences),
      originalIndex: index,
    }))
    .sort((a, b) => {
      if (b.scoreData.score !== a.scoreData.score) {
        return b.scoreData.score - a.scoreData.score;
      }

      if (b.scoreData.popularity !== a.scoreData.popularity) {
        return b.scoreData.popularity - a.scoreData.popularity;
      }

      return a.originalIndex - b.originalIndex;
    })
    .slice(0, 3);
}

function createRecommendationReason(menu, preferences, scoreData = null) {
  const meta = menu.recommendation || {};
  const moods = Array.isArray(meta.moods) ? meta.moods : [];
  const weathers = Array.isArray(meta.weathers) ? meta.weathers : [];
  const resolvedScoreData = scoreData || calculateRecommendationScore(menu, preferences);
  const reasons = [];

  if (preferences.mood && moods.includes(preferences.mood)) {
    reasons.push(`${PREFERENCE_LABELS.moods[preferences.mood] || "오늘 무드"}에 잘 어울려요`);
  }

  if (preferences.weather && weathers.includes(preferences.weather)) {
    reasons.push(`${PREFERENCE_LABELS.weathers[preferences.weather] || "오늘 날씨"}와 균형이 좋아요`);
  }

  if (resolvedScoreData.matchedTastes.length) {
    reasons.push(`${PREFERENCE_LABELS.tastes[resolvedScoreData.matchedTastes[0]] || "원하시는 맛"}을 살렸어요`);
  }

  if (preferences.temperature && resolvedScoreData.normalizedServing === preferences.temperature) {
    reasons.push(`${PREFERENCE_LABELS.temperatures[preferences.temperature]} 취향과 맞아요`);
  }

  if (preferences.decaf && meta.decaf) {
    reasons.push("디카페인으로 가볍게 즐기기 좋아요");
  }

  if ((preferences.mood === "focused" || preferences.mood === "tired") && ["medium", "high"].includes(meta.caffeine)) {
    reasons.push("카페인이 있어 리듬을 끌어올리기 좋아요");
  }

  if (!reasons.length) {
    reasons.push("오늘 선택하신 조건에 무난하게 어울리는 메뉴예요");
  }

  const closing = meta.caffeine ? ` ${PREFERENCE_LABELS.caffeine[meta.caffeine] || ""}` : "";
  return `${reasons.join(", ")}.${closing}`.trim();
}

function getCurrentPreferences() {
  const moodChip = document.querySelector('.preference-chip.is-active[data-preference-key="mood"]');
  const weatherChip = document.querySelector('.preference-chip.is-active[data-preference-key="weather"]');
  const temperatureChip = document.querySelector('.preference-chip.is-active[data-preference-key="temperature"]');
  const tastes = [...document.querySelectorAll('.preference-chip.is-active[data-preference-key="tastes"]')].map(
    (chip) => chip.dataset.preferenceValue
  );

  return {
    mood: moodChip?.dataset.preferenceValue || null,
    weather: weatherChip?.dataset.preferenceValue || null,
    tastes,
    temperature: temperatureChip?.dataset.preferenceValue || null,
    decaf: Boolean(document.querySelector('.preference-chip.is-active[data-preference-key="decaf"]')),
  };
}

function getCurrentStepConfig() {
  return RECOMMENDATION_STEPS.find((step) => step.index === recommendationState.step) || RECOMMENDATION_STEPS[0];
}

function setRecommendationFeedback(message) {
  const feedbackEl = document.getElementById("recommendationFeedback");
  if (feedbackEl) {
    feedbackEl.textContent = message;
  }
}

function clearRecommendationResults() {
  const resultsEl = document.getElementById("recommendationResults");
  const resetWrapEl = document.getElementById("recommendationResetWrap");

  if (resultsEl) {
    resultsEl.innerHTML = "";
  }

  if (resetWrapEl) {
    resetWrapEl.hidden = true;
  }
}

function renderRecommendationEmpty(message) {
  const resultsEl = document.getElementById("recommendationResults");
  const resetWrapEl = document.getElementById("recommendationResetWrap");

  if (!resultsEl) return;

  resultsEl.innerHTML = `<div class="empty-state">${escapeHTML(message)}</div>`;

  if (resetWrapEl) {
    resetWrapEl.hidden = false;
  }
}

function scrollResultsIntoView() {
  const resultsEl = document.getElementById("recommendationResults");
  if (!resultsEl) return;

  resultsEl.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
}

function renderRecommendationResults(preferences) {
  const resultsEl = document.getElementById("recommendationResults");
  const resetWrapEl = document.getElementById("recommendationResetWrap");
  if (!resultsEl) return;

  if (!preferences.mood || !preferences.weather) {
    setRecommendationFeedback("기분과 날씨를 먼저 골라 주시면 추천을 시작할 수 있어요.");
    renderRecommendationEmpty("선택을 마치면 최대 3개의 메뉴를 골라 드릴게요.");
    return;
  }

  const recommendations = getRecommendedMenus(getAvailableMenus(), preferences);

  if (!recommendations.length) {
    setRecommendationFeedback("현재 조건에 맞는 메뉴를 찾지 못했어요.");
    renderRecommendationEmpty("다른 취향 조합으로 다시 추천받아 보세요.");
    return;
  }

  setRecommendationFeedback("선택하신 조건을 바탕으로 가장 잘 맞는 메뉴를 골랐어요.");

  resultsEl.innerHTML = recommendations
    .map(({ menu, scoreData }, rankIndex) => {
      const category = CATEGORY_LABELS[menu.categoryId] || "Seasonal";
      const isSaved = isWishlisted(menu.id);
      const reason = createRecommendationReason(menu, preferences, scoreData);
      const bestMatchBadge = rankIndex === 0 ? '<span class="recommendation-badge">Best Match</span>' : "";
      const bestMatchClass = rankIndex === 0 ? " is-best-match" : "";

      return `
        <article class="featured-card recommendation-card${bestMatchClass}">
          <a class="featured-card-link" href="./menus/detail.html?id=${encodeURIComponent(menu.id)}">
            ${renderMenuImage(menu)}
            <div class="featured-card-body">
              <div class="recommendation-card-top">
                ${bestMatchBadge}
                <span class="recommendation-rank">Pick ${rankIndex + 1}</span>
              </div>
              <span class="featured-card-category">${escapeHTML(category)}</span>
              <h3 class="featured-card-name">${escapeHTML(menu.name)}</h3>
              <p class="featured-card-desc">${escapeHTML(menu.description || "오늘의 취향에 맞춰 고른 메뉴입니다.")}</p>
              <p class="recommendation-reason">${escapeHTML(reason)}</p>
            </div>
          </a>
          <div class="featured-card-footer recommendation-footer">
            <span class="featured-card-price">${formatPrice(Number(menu.price) || 0)}</span>
            <div class="recommendation-actions">
              <a class="recommendation-action recommendation-action-secondary" href="./menus/detail.html?id=${encodeURIComponent(menu.id)}">상세 보기</a>
              <button
                class="recommendation-action recommendation-action-secondary"
                type="button"
                data-menu-action="wish"
                data-menu-id="${escapeHTML(menu.id)}"
                aria-pressed="${isSaved ? "true" : "false"}"
              >
                ${isSaved ? "좋아요 취소" : "좋아요"}
              </button>
              <button
                class="recommendation-action"
                type="button"
                data-menu-action="cart"
                data-menu-id="${escapeHTML(menu.id)}"
              >
                장바구니
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  if (resetWrapEl) {
    resetWrapEl.hidden = false;
  }

  scrollResultsIntoView();
}

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTodayMenu(menus, date = new Date()) {
  if (!menus.length) return null;

  const dateKey = getLocalDateKey(date);
  const seed = [...dateKey].reduce((total, character, index) => total + character.charCodeAt(0) * (index + 1), 0);
  return menus[seed % menus.length];
}

function createTodayMenuReason(menu) {
  const meta = menu.recommendation || {};
  const tasteLabel = Array.isArray(meta.tastes) && meta.tastes.length ? PREFERENCE_LABELS.tastes[meta.tastes[0]] : null;
  const servingLabel = meta.serving ? PREFERENCE_LABELS.temperatures[normalizeServing(meta.serving)] : null;
  const moodLabel = Array.isArray(meta.moods) && meta.moods.length ? PREFERENCE_LABELS.moods[meta.moods[0]] : null;
  const parts = [];

  if (moodLabel) {
    parts.push(`${moodLabel}에 잘 스며드는 메뉴예요`);
  }

  if (tasteLabel) {
    parts.push(`${tasteLabel}이 또렷하게 살아 있어요`);
  }

  if (servingLabel) {
    parts.push(`${servingLabel}으로 즐기기 좋아요`);
  }

  if (!parts.length) {
    parts.push("오늘 한 잔의 기준으로 가볍게 권하기 좋은 메뉴예요");
  }

  return parts.join(", ");
}

function renderTodayMenu() {
  const todayMenuEl = document.getElementById("todayMenuCard");
  if (!todayMenuEl) return;

  const menu = getTodayMenu(getAvailableMenus());

  if (!menu) {
    todayMenuEl.innerHTML = '<div class="empty-state">현재 소개할 수 있는 오늘의 메뉴가 없습니다.</div>';
    return;
  }

  const category = CATEGORY_LABELS[menu.categoryId] || "Seasonal";
  const isSaved = isWishlisted(menu.id);
  const reason = createTodayMenuReason(menu);

  todayMenuEl.innerHTML = `
    <article class="featured-card today-menu-card">
      <div class="today-menu-layout">
        <a class="featured-card-link today-menu-link" href="./menus/detail.html?id=${encodeURIComponent(menu.id)}">
          ${renderMenuImage(menu, "today-menu-image")}
        </a>
        <div class="today-menu-copy">
          <span class="recommendation-badge">Today&apos;s Menu</span>
          <span class="featured-card-category">${escapeHTML(category)}</span>
          <h3 class="today-menu-title">${escapeHTML(menu.name)}</h3>
          <p class="today-menu-desc">${escapeHTML(menu.description || "오늘의 분위기에 맞춰 고른 메뉴예요.")}</p>
          <p class="today-menu-reason">${escapeHTML(reason)}</p>
          <div class="today-menu-footer">
            <span class="featured-card-price">${formatPrice(Number(menu.price) || 0)}</span>
            <div class="recommendation-actions">
              <a class="recommendation-action recommendation-action-secondary" href="./menus/detail.html?id=${encodeURIComponent(menu.id)}">상세 보기</a>
              <button
                class="recommendation-action recommendation-action-secondary"
                type="button"
                data-menu-action="wish"
                data-menu-id="${escapeHTML(menu.id)}"
                aria-pressed="${isSaved ? "true" : "false"}"
              >
                ${isSaved ? "좋아요 취소" : "좋아요"}
              </button>
              <button
                class="recommendation-action"
                type="button"
                data-menu-action="cart"
                data-menu-id="${escapeHTML(menu.id)}"
              >
                장바구니
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  `;
}

function updateCartBadge() {
  const badgeEl = document.getElementById("cartBadge");
  if (!badgeEl) return;

  const count = getCartTotalCount();
  if (count > 0) {
    badgeEl.textContent = count > 99 ? "99+" : String(count);
    badgeEl.hidden = false;
    return;
  }

  badgeEl.hidden = true;
}

function showCartFeedback(menuName) {
  const feedbackEl = document.getElementById("cartFeedback");
  if (!feedbackEl) return;

  feedbackEl.textContent = `${menuName}을(를) 장바구니에 담았습니다.`;

  window.clearTimeout(showCartFeedback.timer);
  showCartFeedback.timer = window.setTimeout(() => {
    feedbackEl.textContent = "";
  }, 1800);
}

function setActiveStep(stepIndex) {
  recommendationState.step = Math.max(1, Math.min(RECOMMENDATION_STEPS.length, stepIndex));
  const currentStep = getCurrentStepConfig();
  const stepLabelEl = document.getElementById("recommendationStepLabel");
  const prevButtonEl = document.getElementById("recommendationPrev");
  const nextButtonEl = document.getElementById("recommendationNext");
  const submitButtonEl = document.getElementById("recommendationSubmit");

  document.querySelectorAll("[data-step-panel]").forEach((panel) => {
    panel.hidden = Number(panel.dataset.stepPanel) !== recommendationState.step;
  });

  document.querySelectorAll("#recommendationSteps .recommendation-step").forEach((item, index) => {
    const stepNumber = index + 1;
    item.classList.toggle("is-current", stepNumber === recommendationState.step);
    item.classList.toggle("is-complete", stepNumber < recommendationState.step);
  });

  if (stepLabelEl) {
    stepLabelEl.textContent = currentStep.title;
  }

  if (prevButtonEl) {
    prevButtonEl.hidden = recommendationState.step === 1;
  }

  if (nextButtonEl) {
    nextButtonEl.hidden = recommendationState.step === RECOMMENDATION_STEPS.length;
  }

  if (submitButtonEl) {
    submitButtonEl.hidden = recommendationState.step !== RECOMMENDATION_STEPS.length;
  }
}

function validateCurrentStep(stepIndex = recommendationState.step) {
  const preferences = getCurrentPreferences();

  if (stepIndex === 1 && !preferences.mood) {
    setRecommendationFeedback("먼저 오늘 기분을 하나 선택해 주세요.");
    return false;
  }

  if (stepIndex === 2 && !preferences.weather) {
    setRecommendationFeedback("날씨를 하나 고르면 다음 단계로 넘어갈 수 있어요.");
    return false;
  }

  return true;
}

function handlePreferenceChipClick(event) {
  if (!(event.target instanceof Element)) return;

  const chip = event.target.closest(".preference-chip");
  if (!chip) return;

  const groupEl = chip.closest("[data-preference-group]");
  const selectionMode = groupEl?.dataset.selectionMode || "single";

  if (selectionMode === "single" && groupEl) {
    const shouldActivate = !chip.classList.contains("is-active");
    groupEl.querySelectorAll(".preference-chip").forEach((button) => {
      button.classList.toggle("is-active", shouldActivate && button === chip);
      button.setAttribute("aria-pressed", shouldActivate && button === chip ? "true" : "false");
    });
  } else {
    const nextState = !chip.classList.contains("is-active");
    chip.classList.toggle("is-active", nextState);
    chip.setAttribute("aria-pressed", nextState ? "true" : "false");
  }

  const currentStep = getCurrentStepConfig();
  if (currentStep.index === 3) {
    setRecommendationFeedback("취향 선택을 마치면 추천 보기를 눌러 결과를 확인해 보세요.");
  } else if (validateCurrentStep(currentStep.index)) {
    setRecommendationFeedback("좋아요. 다음 단계로 넘어가 볼게요.");
  }
}

function resetPreferenceSelections() {
  document.querySelectorAll(".preference-chip.is-active").forEach((chip) => {
    chip.classList.remove("is-active");
    chip.setAttribute("aria-pressed", "false");
  });
}

function handleRecommendationPrev() {
  clearRecommendationResults();
  setActiveStep(recommendationState.step - 1);
  setRecommendationFeedback("이전 단계로 돌아왔어요.");
}

function handleRecommendationNext() {
  if (!validateCurrentStep()) {
    return;
  }

  clearRecommendationResults();
  setActiveStep(recommendationState.step + 1);

  if (recommendationState.step === 3) {
    setRecommendationFeedback("취향을 여러 개 고르거나 바로 추천을 받아 보세요.");
  } else {
    setRecommendationFeedback("좋아요. 다음 선택도 이어서 골라 주세요.");
  }
}

function handleRecommendationSubmit() {
  if (!validateCurrentStep(1) || !validateCurrentStep(2)) {
    return;
  }

  renderRecommendationResults(getCurrentPreferences());
}

function handleRecommendationReset() {
  resetPreferenceSelections();
  clearRecommendationResults();
  setActiveStep(1);
  setRecommendationFeedback("선택을 모두 초기화했어요. 다시 천천히 골라 보세요.");
}

function handleRecommendationRestart() {
  handleRecommendationReset();
}

function handleMenuActionClick(event) {
  if (!(event.target instanceof Element)) return;

  const button = event.target.closest("[data-menu-action]");
  if (!button) return;

  const menuId = button.dataset.menuId;
  const action = button.dataset.menuAction;
  const menu = menuId ? getMenuById(menuId) : null;

  if (!menu || menu.soldOut || menu.isActive === false) {
    return;
  }

  if (action === "cart") {
    addToCart(menu.id, 1);
    updateCartBadge();
    showCartFeedback(menu.name);
    return;
  }

  if (action === "wish") {
    if (!isLoggedIn()) {
      showLoginRequiredModal({
        title: "로그인이 필요해요",
        message: "좋아요는 로그인한 계정에서 저장할 수 있어요.",
        pendingAction: { type: "wishlist", menuId: menu.id },
      });
      return;
    }

    const result = toggleWishlistItem(menu);
    showAppToast(result.wishlisted ? `${menu.name}을(를) 좋아요에 담았어요.` : `${menu.name} 좋아요를 취소했어요.`);
    renderTodayMenu();
    const preferences = getCurrentPreferences();
    if (preferences.mood && preferences.weather) {
      renderRecommendationResults(preferences);
    }
  }
}

function updateHeaderState() {
  const header = document.getElementById("siteHeader");
  if (!header) return;

  header.classList.toggle("scrolled", window.scrollY > 12);
}

function initRecommendationUI() {
  const formEl = document.getElementById("recommendationForm");
  const prevButtonEl = document.getElementById("recommendationPrev");
  const nextButtonEl = document.getElementById("recommendationNext");
  const submitButtonEl = document.getElementById("recommendationSubmit");
  const resetButtonEl = document.getElementById("recommendationReset");
  const restartButtonEl = document.getElementById("recommendationRestart");
  const resultsEl = document.getElementById("recommendationResults");
  const todayMenuEl = document.getElementById("todayMenuCard");

  if (formEl) {
    formEl.addEventListener("click", handlePreferenceChipClick);
  }

  prevButtonEl?.addEventListener("click", handleRecommendationPrev);
  nextButtonEl?.addEventListener("click", handleRecommendationNext);
  submitButtonEl?.addEventListener("click", handleRecommendationSubmit);
  resetButtonEl?.addEventListener("click", handleRecommendationReset);
  restartButtonEl?.addEventListener("click", handleRecommendationRestart);
  resultsEl?.addEventListener("click", handleMenuActionClick);
  todayMenuEl?.addEventListener("click", handleMenuActionClick);

  setActiveStep(1);
  clearRecommendationResults();
}

function init() {
  initializeSharedCustomerUI();
  initRecommendationUI();
  renderTodayMenu();
  updateCartBadge();
  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });
}

init();
