import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Globe,
  Languages,
  Moon,
  RefreshCw,
  Share2,
  SlidersHorizontal,
  Store,
  Sun,
} from 'lucide-react';
import { AdminPage } from './components/AdminPage';
import { BusinessesView } from './components/BusinessesView';
import { ChartsView } from './components/ChartsView';
import { ConverterView } from './components/ConverterView';
import { MyRatesView } from './components/MyRatesView';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { TranslatorView } from './components/TranslatorView';
import {
  DEFAULT_CONVERTER_CURRENCIES,
  DEFAULT_FAVORITE_CURRENCIES,
  DEFAULT_FAVORITE_PAIRS,
  FALLBACK_USD_RATES,
} from './data/currencies';
import { LANGUAGES, TRANSLATIONS } from './data/i18n';
import { fetchLiveRates } from './services/exchangeApi';
import {
  ActiveTab,
  CustomRateRule,
  FavoritePair,
  LanguageCode,
  LiveRatesData,
} from './types/currency';

const STORAGE_KEYS = {
  language: 'currency_plus_lang_v1',
  currencies: 'currency_plus_list_v1',
  favCurrencies: 'currency_plus_fav_curr_v1',
  favPairs: 'currency_plus_fav_pairs_v1',
  customRules: 'currency_plus_custom_rules_v1',
  useCustom: 'currency_plus_use_custom_v1',
  theme: 'joy_plus_theme_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>(() =>
    readStorage<LanguageCode>(STORAGE_KEYS.language, 'ko')
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('converter');

  const [converterCurrencies, setConverterCurrencies] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.currencies, DEFAULT_CONVERTER_CURRENCIES)
  );
  const [activeRowIndex, setActiveRowIndex] = useState<number>(0);
  const [expression, setExpression] = useState<string>('0');

  const [favoriteCurrencies, setFavoriteCurrencies] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.favCurrencies, DEFAULT_FAVORITE_CURRENCIES)
  );
  const [favoritePairs, setFavoritePairs] = useState<FavoritePair[]>(() =>
    readStorage<FavoritePair[]>(STORAGE_KEYS.favPairs, DEFAULT_FAVORITE_PAIRS)
  );

  const [customRules, setCustomRules] = useState<CustomRateRule[]>(() =>
    readStorage<CustomRateRule[]>(STORAGE_KEYS.customRules, [])
  );
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [useCustomRates, setUseCustomRates] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.useCustom, true)
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = readStorage<string>(STORAGE_KEYS.theme, 'light');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [chartPair, setChartPair] = useState<{ from: string; to: string }>({
    from: 'LAK',
    to: 'KRW',
  });

  const [liveRates, setLiveRates] = useState<LiveRatesData>({
    base: 'USD',
    rates: FALLBACK_USD_RATES,
    updatedAt: Date.now(),
    source: 'Initial',
  });
  const [isRefreshing, setIsRefreshing] = useState<boolean>(true);
  const [isFallback, setIsFallback] = useState<boolean>(false);
  const [shareCopied, setShareCopied] = useState<boolean>(false);

  const t = TRANSLATIONS[language] ?? TRANSLATIONS.ko;
  const activeLocale = LANGUAGES.find((l) => l.code === language)?.locale ?? 'ko-KR';

  const loadRates = useCallback(async (force = false) => {
    setIsRefreshing(true);
    try {
      const res = await fetchLiveRates(force);
      setLiveRates(res.data);
      setIsFallback(res.isFallback);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRates(false);
  }, [loadRates]);

  useEffect(() => {
    const isAdminRoute = currentPath === '/admin' || currentPath === '/admin/';
    const isDark = theme === 'dark' && !isAdminRoute;
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#131926' : '#edf2fa');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    } catch {
      // ignore
    }
  }, [theme, currentPath]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.language, JSON.stringify(language));
      document.documentElement.lang = language;
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.currencies, JSON.stringify(converterCurrencies));
    } catch {
      // ignore
    }
  }, [converterCurrencies]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favCurrencies, JSON.stringify(favoriteCurrencies));
    } catch {
      // ignore
    }
  }, [favoriteCurrencies]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favPairs, JSON.stringify(favoritePairs));
    } catch {
      // ignore
    }
  }, [favoritePairs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customRules, JSON.stringify(customRules));
    } catch {
      // ignore
    }
  }, [customRules]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.useCustom, JSON.stringify(useCustomRates));
    } catch {
      // ignore
    }
  }, [useCustomRates]);

  useEffect(() => {
    const onPopState = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
  }, []);

  const formattedUpdateTime = new Intl.DateTimeFormat(activeLocale, {
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(liveRates.updatedAt));

  const handleSelectRow = (index: number, currentConvertedValue: number) => {
    if (index === activeRowIndex) return;
    setActiveRowIndex(index);
    if (currentConvertedValue <= 0 || !Number.isFinite(currentConvertedValue)) {
      setExpression('0');
    } else {
      setExpression(String(Number(currentConvertedValue.toFixed(4))));
    }
  };

  const handleChangeRowCurrency = (index: number, newCode: string) => {
    setConverterCurrencies((prev) => {
      const existingIdx = prev.indexOf(newCode);
      const next = [...prev];
      if (existingIdx !== -1 && existingIdx !== index) {
        const oldCode = next[index];
        next[index] = newCode;
        next[existingIdx] = oldCode;
      } else {
        next[index] = newCode;
      }
      return next;
    });
  };

  const handleAddCurrency = (code: string) => {
    setConverterCurrencies((prev) => (prev.includes(code) ? prev : [...prev, code]));
  };

  const handleRemoveCurrency = (index: number) => {
    setConverterCurrencies((prev) => {
      if (prev.length <= 2) return prev;
      const next = prev.filter((_, i) => i !== index);
      if (activeRowIndex >= next.length || activeRowIndex === index) {
        setActiveRowIndex(0);
      } else if (activeRowIndex > index) {
        setActiveRowIndex((idx) => Math.max(0, idx - 1));
      }
      return next;
    });
  };

  const handleSwapTopCurrencies = () => {
    setConverterCurrencies((prev) => {
      if (prev.length < 2) return prev;
      const next = [...prev];
      const targetIdx = activeRowIndex === 0 ? 1 : 0;
      const temp = next[activeRowIndex];
      next[activeRowIndex] = next[targetIdx];
      next[targetIdx] = temp;
      return next;
    });
  };

  const handleToggleFavoriteCurrency = (code: string) => {
    setFavoriteCurrencies((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleToggleFavoritePair = (from: string, to: string) => {
    const id = `${from}-${to}`;
    setFavoritePairs((prev) =>
      prev.some((p) => p.id === id) ? prev.filter((p) => p.id !== id) : [{ id, from, to }, ...prev]
    );
  };

  const handleAddFavoritePair = (from: string, to: string) => {
    const id = `${from}-${to}`;
    setFavoritePairs((prev) => (prev.some((p) => p.id === id) ? prev : [{ id, from, to }, ...prev]));
  };

  const handleRemoveFavoritePair = (id: string) => {
    setFavoritePairs((prev) => prev.filter((p) => p.id !== id));
  };

  const handleOpenChart = (fromCode: string, toCode: string) => {
    setChartPair({ from: fromCode, to: toCode });
    setActiveTab('charts');
  };

  const handleOpenPairInConverter = (from: string, to: string, amount: number) => {
    setConverterCurrencies((prev) => {
      const rest = prev.filter((c) => c !== from && c !== to);
      return [from, to, ...rest];
    });
    setActiveRowIndex(0);
    setExpression(String(amount > 0 ? amount : 1));
    setActiveTab('converter');
  };

  const handleSaveCustomRule = (rule: CustomRateRule) => {
    setCustomRules((prev) => [rule, ...prev.filter((r) => r.id !== rule.id)]);
  };

  const handleToggleCustomRule = (id: string) => {
    setCustomRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleDeleteCustomRule = (id: string) => {
    setCustomRules((prev) => prev.filter((r) => r.id !== id));
  };

  const handleShareApp = async () => {
    const shareTexts: Record<LanguageCode, { title: string; text: string }> = {
      ko: {
        title: 'Joy Plus – 실시간 환율 계산기',
        text: '실시간 환율 계산부터 과거 환율 추이 그래프, 즐겨찾기까지 한 화면에서 간편하게 확인해 보세요!',
      },
      en: {
        title: 'Joy Plus – Live Currency Converter',
        text: 'Check live exchange rates, calculator, favorites, and historical trends on one screen!',
      },
      lo: {
        title: 'Joy Plus – ເຄື່ອງຄິດໄລ່ອັດຕາແລກປ່ຽນ',
        text: 'ກວດສອບອັດຕາແລກປ່ຽນສົດ, ກຣາຟຍ້ອນຫຼັງ ແລະ ລາຍການໂປດໄດ້ໃນໜ້າດຽວ!',
      },
      zh: {
        title: 'Joy Plus – 实时汇率换算器',
        text: '一屏查看实时汇率计算、历史趋势图和常用货币收藏！',
      },
      ja: {
        title: 'Joy Plus – リアルタイム為替計算機',
        text: 'リアルタイム為替計算、過去チャート、お気に入りを1画面でチェック！',
      },
      vi: {
        title: 'Joy Plus – Quy đổi tiền tệ trực tiếp',
        text: 'Xem tỷ giá trực tiếp, máy tính, biểu đồ lịch sử và mục yêu thích trên 1 màn hình!',
      },
      th: {
        title: 'Joy Plus – เครื่องคำนวณอัตราแลกเปลี่ยน',
        text: 'เช็กเรทเงินสด กราฟย้อนหลัง และรายการโปรดได้ครบในหน้าเดียว!',
      },
    };

    const msg = shareTexts[language] ?? shareTexts.ko;
    const shareUrl = window.location.origin + window.location.pathname;
    const lak = Math.round(liveRates.rates.LAK ?? FALLBACK_USD_RATES.LAK).toLocaleString('en-US');
    const krw = Math.round(liveRates.rates.KRW ?? FALLBACK_USD_RATES.KRW).toLocaleString('en-US');
    const fullText = `${msg.title}\n${msg.text}\n(1 USD = ${lak} LAK · ${krw} KRW)`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: msg.title,
          text: fullText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(`${fullText}\n${shareUrl}`);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'converter', label: t.tabConverter, icon: <ArrowLeftRight className="w-4 h-4" /> },
    { id: 'translate', label: t.tabTranslate, icon: <Languages className="w-4 h-4" /> },
    { id: 'favorites', label: t.tabFavorites, icon: <Store className="w-4 h-4" /> },
    { id: 'myrates', label: t.tabMyRates, icon: <SlidersHorizontal className="w-4 h-4" /> },
  ];

  if (currentPath === '/admin' || currentPath === '/admin/') {
    return <AdminPage onNavigateHome={() => navigate('/')} />;
  }

  return (
    <div className="h-[100dvh] w-full overflow-hidden flex items-center justify-center sm:p-3 lg:p-6">
      {/* Mobile Single-Screen Bento Shell / Desktop Wide Card Expansion */}
      <div className="clay-tray w-full max-w-[430px] lg:max-w-[960px] xl:max-w-[1040px] h-full sm:max-h-[860px] lg:max-h-[720px] sm:rounded-[34px] lg:rounded-[36px] p-2.5 lg:p-4 flex flex-col gap-1.5 lg:gap-2.5 overflow-hidden">
        {/* Compact Top Header */}
        <header className="flex items-center justify-between gap-2 px-1 shrink-0 h-10 lg:h-11">
          <button
            type="button"
            onClick={() => setActiveTab('converter')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <img
              src="/logo.png"
              alt={t.appName}
              className="w-8 h-8 lg:w-9 lg:h-9 rounded-xl shadow-[2px_3px_8px_rgba(148,163,184,0.35)] dark:shadow-[2px_3px_10px_rgba(0,0,0,0.45)] object-cover shrink-0 transition-transform group-hover:scale-[1.03]"
            />
            <span className="text-[17px] lg:text-[19px] font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
              {t.appName}
            </span>
          </button>

          <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
            <div className="clay-tile rounded-xl px-2 py-1 flex items-center gap-1 h-8 lg:h-9">
              <Globe className="w-3.5 h-3.5 text-[#5874F5] dark:text-[#7F9AFF] shrink-0" />
              <select
                aria-label={t.languageLabel}
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="bg-transparent text-[11px] lg:text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="clay-tile w-8 h-8 lg:w-9 lg:h-9 rounded-xl flex items-center justify-center text-slate-600 dark:text-amber-300 hover:text-[#4F6EF7] shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
              ) : (
                <Moon className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={handleShareApp}
              title="Share"
              aria-label="Share"
              className="clay-tile w-8 h-8 lg:w-9 lg:h-9 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#4F6EF7] dark:hover:text-[#7F9AFF] shrink-0"
            >
              {shareCopied ? (
                <Check className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Share2 className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => loadRates(true)}
              title={t.refreshRates}
              aria-label={t.refreshRates}
              className="clay-tile w-8 h-8 lg:w-9 lg:h-9 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#4F6EF7] dark:hover:text-[#7F9AFF] shrink-0"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 lg:w-4 lg:h-4 ${isRefreshing ? 'animate-spin text-[#4F6EF7] dark:text-[#7F9AFF]' : ''}`}
              />
            </button>
          </div>
        </header>

        {/* Compact Single-Line Update Metadata (timestamp/source text hidden as requested) */}
        {useCustomRates && customRules.some((r) => r.enabled) && (
          <div className="flex items-center justify-end px-1.5 text-[11px] lg:text-xs text-slate-500 dark:text-slate-400 shrink-0 leading-none h-4">
            <span className="hidden truncate">
              {isRefreshing
                ? t.updating
                : `${t.updatedLabel}: ${formattedUpdateTime} · ${isFallback ? t.offlineFallback : liveRates.source}`}
            </span>

            <button
              type="button"
              onClick={() => setActiveTab('myrates')}
              className="text-[11px] lg:text-xs font-semibold text-[#5874F5] dark:text-[#86A0FF] whitespace-nowrap shrink-0 ml-2 hover:underline"
            >
              {t.customRateApplied}
            </button>
          </div>
        )}

        {/* Mobile Home-Screen Install Prompt (hidden automatically if already installed) */}
        <PWAInstallBanner language={language} appName={t.appName} />

        {/* Main Viewport Content (Fills remaining height with zero page scroll) */}
        <main className="flex-1 min-h-0 overflow-hidden">
          {activeTab === 'converter' && (
            <ConverterView
              converterCurrencies={converterCurrencies}
              activeIndex={activeRowIndex}
              expression={expression}
              rates={liveRates.rates}
              favoriteCurrencies={favoriteCurrencies}
              customRules={customRules}
              useCustomRates={useCustomRates}
              language={language}
              t={t}
              onSelectRow={handleSelectRow}
              onChangeRowCurrency={handleChangeRowCurrency}
              onAddCurrency={handleAddCurrency}
              onRemoveCurrency={handleRemoveCurrency}
              onSwapTopCurrencies={handleSwapTopCurrencies}
              onExpressionChange={setExpression}
              onToggleFavoriteCurrency={handleToggleFavoriteCurrency}
              onOpenChart={handleOpenChart}
            />
          )}

          {activeTab === 'translate' && <TranslatorView language={language} />}

          {activeTab === 'charts' && (
            <ChartsView
              fromCode={chartPair.from}
              toCode={chartPair.to}
              rates={liveRates.rates}
              favoriteCurrencies={favoriteCurrencies}
              isPairFavorite={favoritePairs.some(
                (p) => p.from === chartPair.from && p.to === chartPair.to
              )}
              language={language}
              t={t}
              onChangePair={(from, to) => setChartPair({ from, to })}
              onToggleFavoriteCurrency={handleToggleFavoriteCurrency}
              onToggleFavoritePair={handleToggleFavoritePair}
              onBack={() => setActiveTab('converter')}
            />
          )}

          {activeTab === 'favorites' && (
            <BusinessesView language={language} onOpenAdmin={() => navigate('/admin')} />
          )}

          {activeTab === 'myrates' && (
            <MyRatesView
              customRules={customRules}
              useCustomRates={useCustomRates}
              rates={liveRates.rates}
              favoriteCurrencies={favoriteCurrencies}
              language={language}
              t={t}
              onToggleGlobalCustomRates={() => setUseCustomRates((v) => !v)}
              onSaveRule={handleSaveCustomRule}
              onToggleRule={handleToggleCustomRule}
              onDeleteRule={handleDeleteCustomRule}
              onToggleFavoriteCurrency={handleToggleFavoriteCurrency}
            />
          )}
        </main>

        {/* Bottom Navigation Dock (4 tabs preserved, expanded inline on desktop) */}
        <nav
          aria-label="Navigation"
          className="clay-cavity rounded-[20px] p-1 grid grid-cols-4 gap-1 lg:gap-2 shrink-0 h-[52px] lg:h-[50px]"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id || (activeTab === 'charts' && item.id === 'converter');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-full rounded-[15px] flex flex-col lg:flex-row items-center justify-center gap-0.5 lg:gap-2 px-1 lg:px-3 transition-all ${
                  isActive
                    ? 'clay-gradient-blue text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.icon}
                <span className="text-[10px] lg:text-xs font-semibold tracking-tight whitespace-nowrap truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
