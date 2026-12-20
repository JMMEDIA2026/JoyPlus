import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronDown,
  Delete,
  Plus,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import { CURRENCY_MAP, FALLBACK_USD_RATES } from '../data/currencies';
import { TranslationStrings } from '../data/i18n';
import { CustomRateRule, LanguageCode } from '../types/currency';
import {
  evaluateExpression,
  formatCurrencyAmount,
  formatExpressionDisplay,
  formatUnitRate,
} from '../utils/calculator';
import { CurrencyPickerModal } from './CurrencyPickerModal';
import { FlagIcon } from './FlagIcon';

interface ConverterViewProps {
  converterCurrencies: string[];
  activeIndex: number;
  expression: string;
  rates: Record<string, number>;
  favoriteCurrencies: string[];
  customRules: CustomRateRule[];
  useCustomRates: boolean;
  language: LanguageCode;
  t: TranslationStrings;
  onSelectRow: (index: number, currentConvertedValue: number) => void;
  onChangeRowCurrency: (index: number, newCode: string) => void;
  onAddCurrency: (code: string) => void;
  onRemoveCurrency: (index: number) => void;
  onSwapTopCurrencies: () => void;
  onExpressionChange: (nextExpr: string) => void;
  onToggleFavoriteCurrency: (code: string) => void;
  onOpenChart: (fromCode: string, toCode: string) => void;
}

export const ConverterView: React.FC<ConverterViewProps> = ({
  converterCurrencies,
  activeIndex,
  expression,
  rates,
  favoriteCurrencies,
  customRules,
  useCustomRates,
  language,
  t,
  onSelectRow,
  onChangeRowCurrency,
  onAddCurrency,
  onRemoveCurrency,
  onSwapTopCurrencies,
  onExpressionChange,
  onToggleFavoriteCurrency,
  onOpenChart,
}) => {
  const [pickerState, setPickerState] = useState<{
    open: boolean;
    mode: 'replace' | 'add';
    targetIndex: number;
  }>({ open: false, mode: 'replace', targetIndex: 0 });

  const safeActiveIndex = activeIndex < converterCurrencies.length ? activeIndex : 0;
  const activeCode = converterCurrencies[safeActiveIndex] ?? 'LAK';
  const activeNumericValue = useMemo(() => evaluateExpression(expression), [expression]);
  const hasOperator = /[+\-×÷*/]/.test(expression.replace(/^-/, ''));

  const getUsdRate = (code: string): number => {
    return rates[code] ?? FALLBACK_USD_RATES[code] ?? 1;
  };

  const getEffectiveRate = (fromCode: string, toCode: string): { rate: number; isCustom: boolean } => {
    if (fromCode === toCode) return { rate: 1, isCustom: false };

    const marketRate = getUsdRate(toCode) / getUsdRate(fromCode);

    if (useCustomRates) {
      const directRule = customRules.find(
        (r) => r.enabled && r.from === fromCode && r.to === toCode
      );
      if (directRule) {
        const applied =
          directRule.mode === 'fixed'
            ? directRule.fixedRate
            : marketRate * (1 + directRule.spreadPercent / 100);
        return { rate: applied > 0 ? applied : marketRate, isCustom: true };
      }

      const inverseRule = customRules.find(
        (r) => r.enabled && r.from === toCode && r.to === fromCode
      );
      if (inverseRule) {
        const inverseMarket = getUsdRate(fromCode) / getUsdRate(toCode);
        const appliedInverse =
          inverseRule.mode === 'fixed'
            ? inverseRule.fixedRate
            : inverseMarket * (1 + inverseRule.spreadPercent / 100);
        if (appliedInverse > 0) {
          return { rate: 1 / appliedInverse, isCustom: true };
        }
      }
    }

    return { rate: marketRate, isCustom: false };
  };

  const handleDigit = (digit: string) => {
    if (expression === '0' && digit !== '.') {
      onExpressionChange(digit);
      return;
    }
    if (digit === '.') {
      const lastSegment = expression.split(/[+\-×÷]/).pop() ?? '';
      if (lastSegment.includes('.')) return;
      if (lastSegment === '') {
        onExpressionChange(expression + '0.');
        return;
      }
    }
    if (expression.length >= 20) return;
    onExpressionChange(expression + digit);
  };

  const handleOperator = (op: string) => {
    if (!expression || expression === '0') {
      if (op === '−') return;
      onExpressionChange('0' + op);
      return;
    }
    const lastChar = expression.slice(-1);
    if (['+', '−', '×', '÷'].includes(lastChar)) {
      onExpressionChange(expression.slice(0, -1) + op);
      return;
    }
    if (lastChar === '.') {
      onExpressionChange(expression.slice(0, -1) + op);
      return;
    }
    onExpressionChange(expression + op);
  };

  const handleBackspace = () => {
    if (expression.length <= 1) {
      onExpressionChange('0');
      return;
    }
    onExpressionChange(expression.slice(0, -1));
  };

  const handleClear = () => {
    onExpressionChange('0');
  };

  const handleEquals = () => {
    const val = evaluateExpression(expression);
    if (!Number.isFinite(val)) {
      onExpressionChange('0');
      return;
    }
    onExpressionChange(Number(val.toFixed(6)).toString());
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (pickerState.open) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === '.') {
        e.preventDefault();
        handleDigit('.');
      } else if (e.key === '+') {
        e.preventDefault();
        handleOperator('+');
      } else if (e.key === '-') {
        e.preventDefault();
        handleOperator('−');
      } else if (e.key === '*') {
        e.preventDefault();
        handleOperator('×');
      } else if (e.key === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const canFitGridRows = converterCurrencies.length <= 4;
  const primaryChartTarget =
    converterCurrencies.find((_, idx) => idx !== safeActiveIndex) ??
    (activeCode === 'USD' ? 'LAK' : 'USD');

  return (
    <div className="h-full flex flex-col gap-2 lg:grid lg:grid-cols-12 lg:gap-3 overflow-hidden">
      {/* Left Column on Desktop / Top Compartment on Mobile: Live Rows + Utility Strip */}
      <div className="flex-[4.4] min-h-0 flex flex-col gap-2 lg:col-span-7 lg:h-full overflow-hidden">
        <section className="flex-1 min-h-0 clay-cavity rounded-[22px] p-2 lg:p-3 flex flex-col overflow-hidden">
          <div
            className={
              canFitGridRows
                ? 'grid grid-cols-1 gap-1.5 lg:gap-2.5 h-full'
                : 'flex flex-col gap-1.5 lg:gap-2.5 h-full overflow-y-auto pr-0.5'
            }
            style={
              canFitGridRows
                ? { gridTemplateRows: `repeat(${converterCurrencies.length}, minmax(0, 1fr))` }
                : undefined
            }
          >
            {converterCurrencies.map((code, index) => {
              const meta = CURRENCY_MAP[code] ?? {
                code,
                symbol: code,
                decimals: 2,
                countryCode: code,
                names: { ko: code, en: code, lo: code, zh: code, ja: code, vi: code, th: code },
              };
              const isActive = index === safeActiveIndex;
              const { rate, isCustom } = getEffectiveRate(activeCode, code);
              const convertedValue = isActive ? activeNumericValue : activeNumericValue * rate;
              const isFav = favoriteCurrencies.includes(code);

              return (
                <div
                  key={`${code}-${index}`}
                  onClick={() => onSelectRow(index, convertedValue)}
                  className={`rounded-[16px] lg:rounded-[18px] px-2.5 lg:px-4 py-1 flex items-center justify-between gap-1.5 lg:gap-3 cursor-pointer min-h-0 transition-all ${
                    isActive ? 'clay-row-active' : 'clay-tile'
                  } ${!canFitGridRows ? 'shrink-0 min-h-[50px] lg:min-h-[68px]' : ''}`}
                >
                  {/* Left: Flag + Currency Code */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPickerState({ open: true, mode: 'replace', targetIndex: index });
                    }}
                    className="flex items-center gap-2 lg:gap-3 py-0.5 px-1 -ml-1 rounded-xl hover:bg-white/60 dark:hover:bg-white/5 transition-colors min-w-0 shrink-0"
                    title={t.selectCurrency}
                  >
                    <FlagIcon code={code} className="w-8 h-[22px] lg:w-10 lg:h-[28px]" />
                    <div className="text-left leading-tight">
                      <div className="flex items-center gap-0.5">
                        <span className="font-bold text-[15px] lg:text-[17px] text-slate-800 dark:text-slate-100 tracking-tight">
                          {code}
                        </span>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      </div>
                      <div className="text-[10px] lg:text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[115px] lg:max-w-[180px]">
                        {isActive
                          ? meta.names[language]
                          : `1 ${activeCode} = ${formatUnitRate(rate)}`}
                        {isCustom && !isActive ? ` · ${t.customRateApplied}` : ''}
                      </div>
                    </div>
                  </button>

                  {/* Right: Value + Star + Chart/Remove */}
                  <div className="flex items-center gap-1 lg:gap-1.5 min-w-0 flex-1 justify-end">
                    <div className="flex items-center justify-end min-w-0 truncate">
                      <span
                        className={`font-num font-bold tracking-tight truncate ${
                          isActive
                            ? 'text-[19px] lg:text-[26px] text-slate-900 dark:text-white'
                            : 'text-[17px] lg:text-[22px] text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {isActive && hasOperator
                          ? formatCurrencyAmount(convertedValue, meta.decimals)
                          : isActive
                            ? formatExpressionDisplay(expression)
                            : formatCurrencyAmount(convertedValue, meta.decimals)}
                      </span>
                      {isActive && (
                        <span
                          className="inline-block w-[2px] h-5 lg:h-6 rounded-full bg-gradient-to-b from-[#4FB6FF] to-[#8C6BFF] caret-blink ml-0.5 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavoriteCurrency(code);
                      }}
                      aria-label={`Favorite ${code}`}
                      className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg flex items-center justify-center hover:bg-white/70 dark:hover:bg-white/10 shrink-0"
                    >
                      <Star
                        className={`w-3.5 h-3.5 lg:w-4 lg:h-4 ${
                          isFav
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </button>

                    {!isActive && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenChart(activeCode, code);
                        }}
                        title={t.viewChart}
                        aria-label={`${t.viewChart} ${activeCode} to ${code}`}
                        className="clay-tile w-7 h-7 lg:w-8 lg:h-8 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#4F6EF7] dark:hover:text-[#86A0FF] shrink-0"
                      >
                        <TrendingUp className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                      </button>
                    )}

                    {converterCurrencies.length > 2 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveCurrency(index);
                        }}
                        title={t.removeCurrency}
                        aria-label={`${t.removeCurrency} ${code}`}
                        className="w-5 h-7 lg:w-6 lg:h-8 rounded-lg flex items-center justify-center text-slate-300 dark:text-slate-600 hover:text-rose-500 dark:hover:text-rose-400 shrink-0"
                      >
                        <X className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Utility Strip: Add Currency + Prominent Chart Entry + Live Expression Readout */}
        <div className="flex items-center justify-between gap-2 px-0.5 shrink-0 h-8 lg:h-9">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setPickerState({ open: true, mode: 'add', targetIndex: converterCurrencies.length })
              }
              className="clay-tile px-2.5 lg:px-3 py-1 rounded-xl text-[11px] lg:text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1 whitespace-nowrap shrink-0 h-7 lg:h-8"
            >
              <Plus className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-[#5874F5] dark:text-[#86A0FF]" />
              <span>{t.addCurrency}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenChart(activeCode, primaryChartTarget)}
              className="clay-key-op px-2.5 lg:px-3 py-1 rounded-xl text-[11px] lg:text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 h-7 lg:h-8"
            >
              <TrendingUp className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
              <span>{t.viewChart}</span>
            </button>
          </div>

          <div className="font-num text-[11px] lg:text-xs font-semibold text-slate-600 dark:text-slate-300 truncate text-right">
            {hasOperator ? (
              <>
                <span>{formatExpressionDisplay(expression)}</span>
                <span className="text-[#5874F5] dark:text-[#86A0FF] ml-1">
                  = {formatCurrencyAmount(activeNumericValue, CURRENCY_MAP[activeCode]?.decimals ?? 2)}{' '}
                  {activeCode}
                </span>
              </>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">
                {activeCode} · {CURRENCY_MAP[activeCode]?.names[language]}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right Column on Desktop / Bottom Compartment on Mobile: Tactile Calculator Keypad */}
      <section className="flex-[5.6] min-h-0 clay-cavity rounded-[22px] p-2 lg:p-3 lg:col-span-5 lg:h-full">
        <div className="grid grid-cols-4 grid-rows-5 gap-1.5 lg:gap-2.5 h-full">
          {/* Row 1 */}
          <button
            type="button"
            onClick={handleClear}
            className="col-span-2 clay-tile rounded-[15px] lg:rounded-[18px] text-lg lg:text-xl font-bold text-[#DC586D] dark:text-[#FF7A91] flex items-center justify-center min-h-0"
          >
            C
          </button>
          <button
            type="button"
            onClick={onSwapTopCurrencies}
            title={t.swapTop}
            aria-label={t.swapTop}
            className="clay-key-op rounded-[15px] lg:rounded-[18px] flex items-center justify-center min-h-0"
          >
            <ArrowUpDown className="w-4 h-4 lg:w-5 lg:h-5" />
          </button>
          <button
            type="button"
            onClick={() => handleOperator('÷')}
            className="clay-key-op rounded-[15px] lg:rounded-[18px] text-xl lg:text-2xl font-semibold flex items-center justify-center min-h-0"
          >
            ÷
          </button>

          {/* Row 2 */}
          {['7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="clay-tile rounded-[15px] lg:rounded-[18px] font-num text-xl lg:text-2xl font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center min-h-0"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleOperator('×')}
            className="clay-key-op rounded-[15px] lg:rounded-[18px] text-xl lg:text-2xl font-semibold flex items-center justify-center min-h-0"
          >
            ×
          </button>

          {/* Row 3 */}
          {['4', '5', '6'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="clay-tile rounded-[15px] lg:rounded-[18px] font-num text-xl lg:text-2xl font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center min-h-0"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleOperator('−')}
            className="clay-key-op rounded-[15px] lg:rounded-[18px] text-xl lg:text-2xl font-semibold flex items-center justify-center min-h-0"
          >
            −
          </button>

          {/* Row 4 */}
          {['1', '2', '3'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="clay-tile rounded-[15px] lg:rounded-[18px] font-num text-xl lg:text-2xl font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center min-h-0"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleOperator('+')}
            className="clay-key-op rounded-[15px] lg:rounded-[18px] text-xl lg:text-2xl font-semibold flex items-center justify-center min-h-0"
          >
            +
          </button>

          {/* Row 5 */}
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="clay-tile rounded-[15px] lg:rounded-[18px] font-num text-xl lg:text-2xl font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center min-h-0"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => handleDigit('.')}
            className="clay-tile rounded-[15px] lg:rounded-[18px] font-num text-xl lg:text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center min-h-0"
          >
            .
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Backspace"
            className="clay-tile rounded-[15px] lg:rounded-[18px] text-slate-700 dark:text-slate-200 flex items-center justify-center min-h-0"
          >
            <Delete className="w-[18px] h-[18px] lg:w-5 lg:h-5" />
          </button>
          <button
            type="button"
            onClick={handleEquals}
            aria-label="Equals"
            className="clay-gradient-warm rounded-[15px] lg:rounded-[18px] text-xl lg:text-2xl font-bold text-white flex items-center justify-center min-h-0"
          >
            =
          </button>
        </div>
      </section>

      <CurrencyPickerModal
        isOpen={pickerState.open}
        onClose={() => setPickerState((s) => ({ ...s, open: false }))}
        selectedCode={
          pickerState.mode === 'replace'
            ? converterCurrencies[pickerState.targetIndex]
            : undefined
        }
        excludeCodes={converterCurrencies}
        favoriteCurrencies={favoriteCurrencies}
        onToggleFavoriteCurrency={onToggleFavoriteCurrency}
        language={language}
        t={t}
        onSelect={(code) => {
          if (pickerState.mode === 'replace') {
            onChangeRowCurrency(pickerState.targetIndex, code);
          } else {
            onAddCurrency(code);
          }
        }}
      />
    </div>
  );
};
