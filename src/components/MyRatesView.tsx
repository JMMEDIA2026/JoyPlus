import React, { useState } from 'react';
import { ArrowRight, ChevronDown, Plus, Power, Trash2 } from 'lucide-react';
import { FALLBACK_USD_RATES } from '../data/currencies';
import { TranslationStrings } from '../data/i18n';
import { CustomRateRule, LanguageCode } from '../types/currency';
import { formatUnitRate } from '../utils/calculator';
import { CurrencyPickerModal } from './CurrencyPickerModal';
import { FlagIcon } from './FlagIcon';

interface MyRatesViewProps {
  customRules: CustomRateRule[];
  useCustomRates: boolean;
  rates: Record<string, number>;
  favoriteCurrencies: string[];
  language: LanguageCode;
  t: TranslationStrings;
  onToggleGlobalCustomRates: () => void;
  onSaveRule: (rule: CustomRateRule) => void;
  onToggleRule: (id: string) => void;
  onDeleteRule: (id: string) => void;
  onToggleFavoriteCurrency: (code: string) => void;
}

export const MyRatesView: React.FC<MyRatesViewProps> = ({
  customRules,
  useCustomRates,
  rates,
  favoriteCurrencies,
  language,
  t,
  onToggleGlobalCustomRates,
  onSaveRule,
  onToggleRule,
  onDeleteRule,
  onToggleFavoriteCurrency,
}) => {
  const [fromCode, setFromCode] = useState('USD');
  const [toCode, setToCode] = useState('LAK');
  const [mode, setMode] = useState<'fixed' | 'spread'>('fixed');
  const [fixedInput, setFixedInput] = useState('');
  const [spreadInput, setSpreadInput] = useState('-1.5');
  const [note, setNote] = useState('');
  const [pickerSide, setPickerSide] = useState<'from' | 'to' | null>(null);

  const getMarketRate = (from: string, to: string) => {
    const rFrom = rates[from] ?? FALLBACK_USD_RATES[from] ?? 1;
    const rTo = rates[to] ?? FALLBACK_USD_RATES[to] ?? 1;
    return rTo / rFrom;
  };

  const currentMarket = getMarketRate(fromCode, toCode);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (fromCode === toCode) return;

    const fixedVal = parseFloat(fixedInput) || currentMarket;
    const spreadVal = parseFloat(spreadInput) || 0;

    onSaveRule({
      id: `${fromCode}-${toCode}`,
      from: fromCode,
      to: toCode,
      mode,
      fixedRate: fixedVal > 0 ? fixedVal : currentMarket,
      spreadPercent: spreadVal,
      enabled: true,
      note: note.trim() || undefined,
    });

    setFixedInput('');
    setNote('');
  };

  return (
    <div className="h-full flex flex-col gap-2 lg:grid lg:grid-cols-12 lg:gap-3 overflow-hidden">
      {/* Left Column on Desktop / Top Controls on Mobile */}
      <div className="flex flex-col gap-2 lg:col-span-5 lg:gap-3 shrink-0">
        {/* Compact Global Enable Bar */}
        <div className="clay-cavity rounded-[20px] px-3 py-2 lg:p-3 flex items-center justify-between gap-2 shrink-0">
          <span className="text-xs lg:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
            {t.myRatesTitle}
          </span>
          <button
            type="button"
            onClick={onToggleGlobalCustomRates}
            className={`px-3 py-1.5 rounded-xl text-[11px] lg:text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
              useCustomRates
                ? 'clay-gradient-blue text-white'
                : 'clay-tile text-slate-700 dark:text-slate-200'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{t.globalCustomToggle}</span>
          </button>
        </div>

        {/* Compact Rule Creator */}
        <form onSubmit={handleCreate} className="clay-cavity rounded-[20px] p-2.5 lg:p-3.5 space-y-2 lg:space-y-3 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPickerSide('from')}
              className="clay-tile flex-1 px-2.5 py-1.5 lg:py-2 rounded-xl flex items-center justify-between gap-1 text-xs lg:text-sm font-bold text-slate-800 dark:text-slate-100"
            >
              <div className="flex items-center gap-1.5">
                <FlagIcon code={fromCode} className="w-5 h-3.5 lg:w-6 lg:h-4" />
                <span>{fromCode}</span>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400 dark:text-slate-500" />
            </button>

            <ArrowRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />

            <button
              type="button"
              onClick={() => setPickerSide('to')}
              className="clay-tile flex-1 px-2.5 py-1.5 lg:py-2 rounded-xl flex items-center justify-between gap-1 text-xs lg:text-sm font-bold text-slate-800 dark:text-slate-100"
            >
              <div className="flex items-center gap-1.5">
                <FlagIcon code={toCode} className="w-5 h-3.5 lg:w-6 lg:h-4" />
                <span>{toCode}</span>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400 dark:text-slate-500" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setMode('fixed')}
              className={`py-1.5 lg:py-2 px-2 rounded-xl text-[11px] lg:text-xs font-semibold ${
                mode === 'fixed'
                  ? 'clay-gradient-blue text-white'
                  : 'clay-tile text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.rateModeFixed}
            </button>
            <button
              type="button"
              onClick={() => setMode('spread')}
              className={`py-1.5 lg:py-2 px-2 rounded-xl text-[11px] lg:text-xs font-semibold ${
                mode === 'spread'
                  ? 'clay-gradient-blue text-white'
                  : 'clay-tile text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.rateModeSpread}
            </button>
          </div>

          <div className="hidden lg:flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-1">
            <span>{t.marketRateLabel}</span>
            <span className="font-num font-semibold text-slate-700 dark:text-slate-200">
              1 {fromCode} = {formatUnitRate(currentMarket)} {toCode}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {mode === 'fixed' ? (
              <input
                type="number"
                step="any"
                min="0.000001"
                value={fixedInput}
                onChange={(e) => setFixedInput(e.target.value)}
                placeholder={formatUnitRate(currentMarket).replace(/,/g, '')}
                className="clay-tile w-28 rounded-xl px-2.5 py-1.5 lg:py-2 font-num text-xs font-bold text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
              />
            ) : (
              <input
                type="number"
                step="0.1"
                value={spreadInput}
                onChange={(e) => setSpreadInput(e.target.value)}
                className="clay-tile w-20 rounded-xl px-2.5 py-1.5 lg:py-2 font-num text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none"
              />
            )}

            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder}
              className="clay-tile flex-1 min-w-0 rounded-xl px-2.5 py-1.5 lg:py-2 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
            />

            <button
              type="submit"
              className="clay-gradient-warm text-white px-3 py-1.5 lg:py-2 rounded-xl text-xs font-bold flex items-center gap-1 shrink-0 min-h-[34px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.saveRule}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Right Column on Desktop: Saved Rules List */}
      <div className="flex-1 min-h-0 clay-cavity rounded-[22px] p-2.5 lg:p-3 flex flex-col gap-1.5 lg:gap-2 overflow-hidden lg:col-span-7 lg:h-full">
        <p className="text-[11px] lg:text-xs text-slate-500 dark:text-slate-400 px-1 shrink-0">
          {t.globalCustomHint}
        </p>

        <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-0.5">
          {customRules.length === 0 ? (
            <div className="clay-tile rounded-2xl p-5 lg:p-8 text-center text-xs lg:text-sm text-slate-500 dark:text-slate-400">
              {t.emptyCustomRates}
            </div>
          ) : (
            customRules.map((rule) => {
              const market = getMarketRate(rule.from, rule.to);
              const effective =
                rule.mode === 'fixed'
                  ? rule.fixedRate
                  : market * (1 + rule.spreadPercent / 100);
              const diffPct = market > 0 ? ((effective - market) / market) * 100 : 0;

              return (
                <div
                  key={rule.id}
                  className={`rounded-[16px] lg:rounded-[18px] px-3 py-2 lg:px-4 lg:py-3 flex items-center justify-between gap-2 ${
                    rule.enabled ? 'clay-row-active' : 'clay-tile opacity-70'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <FlagIcon code={rule.from} className="w-5 h-3.5" />
                      <span className="font-bold text-xs lg:text-sm text-slate-800 dark:text-slate-100">
                        {rule.from}
                      </span>
                      <ArrowRight className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                      <FlagIcon code={rule.to} className="w-5 h-3.5" />
                      <span className="font-bold text-xs lg:text-sm text-slate-800 dark:text-slate-100">
                        {rule.to}
                      </span>
                      {rule.note && (
                        <span className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400 truncate">
                          · {rule.note}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] lg:text-xs mt-0.5">
                      <span className="font-num font-bold text-slate-900 dark:text-white">
                        {formatUnitRate(effective)}
                      </span>
                      <span
                        className={`font-num font-semibold ${
                          diffPct >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        ({diffPct >= 0 ? '+' : ''}
                        {diffPct.toFixed(1)}%)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleRule(rule.id)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold ${
                        rule.enabled
                          ? 'clay-gradient-blue text-white'
                          : 'clay-tile text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {rule.enabled ? t.activeLabel : t.pausedLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRule(rule.id)}
                      aria-label={`${t.deleteRule} ${rule.id}`}
                      className="w-7 h-7 rounded-xl flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-rose-500 dark:hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <CurrencyPickerModal
        isOpen={pickerSide !== null}
        onClose={() => setPickerSide(null)}
        selectedCode={pickerSide === 'from' ? fromCode : toCode}
        favoriteCurrencies={favoriteCurrencies}
        onToggleFavoriteCurrency={onToggleFavoriteCurrency}
        language={language}
        t={t}
        onSelect={(code) => {
          if (pickerSide === 'from') setFromCode(code);
          if (pickerSide === 'to') setToCode(code);
        }}
      />
    </div>
  );
};
