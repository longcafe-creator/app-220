import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  AlertCircle,
  Video,
  PiggyBank,
  RotateCcw,
} from 'lucide-react';
import contentData from '../data/contentData.json';

interface SavingsCalculatorViewProps {
  onBackToMenu: () => void;
}

const formatVnd = (value: number): string =>
  new Intl.NumberFormat('vi-VN').format(Math.round(value));

export const SavingsCalculatorView: React.FC<SavingsCalculatorViewProps> = ({
  onBackToMenu,
}) => {
  const [amountInput, setAmountInput] = useState<string>('100000000');
  const [selectedMonths, setSelectedMonths] = useState<string>('12');
  const [rateInput, setRateInput] = useState<string>('4.7');
  const [touched, setTouched] = useState<{
    amount: boolean;
    tenor: boolean;
    rate: boolean;
  }>({ amount: true, tenor: true, rate: true });

  const handleAmountChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '');
    setAmountInput(digitsOnly);
    setTouched((prev) => ({ ...prev, amount: true }));
  };

  const handleTenorChange = (monthsStr: string) => {
    setSelectedMonths(monthsStr);
    setTouched((prev) => ({ ...prev, tenor: true }));
    const found = contentData.savings.tenors.find(
      (t) => String(t.months) === monthsStr
    );
    if (found) {
      setRateInput(String(found.suggestedRate));
    }
  };

  const handleRateChange = (raw: string) => {
    const normalized = raw.replace(',', '.').replace(/[^0-9.]/g, '');
    const parts = normalized.split('.');
    const sanitized =
      parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : normalized;
    setRateInput(sanitized);
    setTouched((prev) => ({ ...prev, rate: true }));
  };

  const validation = useMemo(() => {
    const amountNum = amountInput ? Number(amountInput) : 0;
    const monthsNum = selectedMonths ? Number(selectedMonths) : 0;
    const rateNum = rateInput === '' ? NaN : Number(rateInput);

    let amountError = '';
    let amountWarning = '';
    if (!amountInput || Number.isNaN(amountNum) || amountNum <= 0) {
      amountError = contentData.savings.errors.invalidAmount;
    } else if (amountNum < contentData.savings.minAmount) {
      amountWarning = contentData.savings.errors.belowMinAmount;
    }

    let tenorError = '';
    const validTenor = contentData.savings.tenors.some(
      (t) => t.months === monthsNum
    );
    if (!selectedMonths || !validTenor) {
      tenorError = contentData.savings.errors.invalidTenor;
    }

    let rateError = '';
    if (
      rateInput === '' ||
      Number.isNaN(rateNum) ||
      rateNum < 0 ||
      rateNum > contentData.savings.maxRate
    ) {
      rateError = contentData.savings.errors.invalidRate;
    }

    const isValid = !amountError && !tenorError && !rateError;

    const interest = isValid
      ? Math.round(amountNum * (rateNum / 100) * (monthsNum / 12))
      : 0;
    const total = isValid ? amountNum + interest : 0;

    return {
      amountNum,
      monthsNum,
      rateNum,
      amountError,
      amountWarning,
      tenorError,
      rateError,
      isValid,
      interest,
      total,
    };
  }, [amountInput, selectedMonths, rateInput]);

  const formattedAmountDisplay = amountInput
    ? formatVnd(Number(amountInput))
    : '';

  const handleReset = () => {
    setAmountInput('');
    setSelectedMonths('');
    setRateInput('');
    setTouched({ amount: false, tenor: false, rate: false });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <button
          type="button"
          onClick={onBackToMenu}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#005993] hover:text-[#003865] min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại menu chính</span>
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          {contentData.savings.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          {contentData.savings.subtitle}
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#005993]">
                Tiền gửi dự tính
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Làm mới</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="savings-amount"
                className="block text-sm font-semibold text-slate-700"
              >
                Tổng tiền gửi
              </label>
              <div className="relative">
                <input
                  id="savings-amount"
                  type="text"
                  inputMode="numeric"
                  value={formattedAmountDisplay}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, amount: true }))}
                  placeholder="0"
                  className={`w-full min-h-[48px] pl-4 pr-16 py-2.5 rounded-xl border text-base font-mono font-semibold tabular-nums focus:outline-none focus:ring-2 ${
                    touched.amount && validation.amountError
                      ? 'border-[#d9232e] focus:ring-[#d9232e]/20'
                      : 'border-slate-300 focus:border-[#005993] focus:ring-[#005993]/15'
                  }`}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                  VND
                </span>
              </div>
              {touched.amount && validation.amountError && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#d9232e] pt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{validation.amountError}</span>
                </p>
              )}
              {!validation.amountError && validation.amountWarning && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-amber-700 pt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{validation.amountWarning}</span>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="savings-tenor"
                className="block text-sm font-semibold text-slate-700"
              >
                Kỳ hạn (Tháng)
              </label>
              <select
                id="savings-tenor"
                value={selectedMonths}
                onChange={(e) => handleTenorChange(e.target.value)}
                onBlur={() => setTouched((p) => ({ ...p, tenor: true }))}
                className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border text-sm sm:text-base font-medium bg-white focus:outline-none focus:ring-2 ${
                  touched.tenor && validation.tenorError
                    ? 'border-[#d9232e] focus:ring-[#d9232e]/20'
                    : 'border-slate-300 focus:border-[#005993] focus:ring-[#005993]/15'
                }`}
              >
                <option value="">Chọn kỳ hạn</option>
                {contentData.savings.tenors.map((t) => (
                  <option key={t.months} value={String(t.months)}>
                    {t.label} (Lãi suất gợi ý {t.suggestedRate}%/năm)
                  </option>
                ))}
              </select>
              {touched.tenor && validation.tenorError && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#d9232e] pt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{validation.tenorError}</span>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="savings-rate"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Lãi suất
                </label>
                <span className="text-xs text-slate-500">
                  Tối đa {contentData.savings.maxRate}%/năm
                </span>
              </div>
              <div className="relative">
                <input
                  id="savings-rate"
                  type="text"
                  inputMode="decimal"
                  value={rateInput}
                  onChange={(e) => handleRateChange(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, rate: true }))}
                  placeholder="0"
                  className={`w-full min-h-[48px] pl-4 pr-20 py-2.5 rounded-xl border text-base font-mono font-semibold tabular-nums focus:outline-none focus:ring-2 ${
                    touched.rate && validation.rateError
                      ? 'border-[#d9232e] focus:ring-[#d9232e]/20'
                      : 'border-slate-300 focus:border-[#005993] focus:ring-[#005993]/15'
                  }`}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                  %/năm
                </span>
              </div>
              {touched.rate && validation.rateError && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#d9232e] pt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{validation.rateError}</span>
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#e8f3fa]/80 p-6 sm:p-8 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-slate-200/70">
            <div className="space-y-5">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#005993] text-white flex items-center justify-center">
                  <PiggyBank className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#003865]">
                  Tiền lãi dự tính
                </h2>
              </div>

              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex items-center justify-between gap-4">
                  <span className="text-sm font-medium text-slate-600">
                    Số tiền lãi
                  </span>
                  <div className="text-right">
                    <span className="text-xl sm:text-2xl font-mono font-bold text-[#005993] tabular-nums">
                      {formatVnd(validation.interest)}
                    </span>
                    <span className="ml-1.5 text-xs font-bold text-slate-500">
                      VND
                    </span>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#005993]/25 p-4 sm:p-5 flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-slate-800">
                    Tổng tiền nhận cuối kỳ
                  </span>
                  <div className="text-right">
                    <span className="text-xl sm:text-2xl font-mono font-bold text-[#003865] tabular-nums">
                      {formatVnd(validation.total)}
                    </span>
                    <span className="ml-1.5 text-xs font-bold text-slate-500">
                      VND
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-600 leading-relaxed bg-white/70 rounded-xl p-3.5 border border-slate-200/60">
              Công thức ước tính trả lãi sau: Số tiền gửi × Lãi suất (%/năm) ×
              Số tháng / 12. Kết quả mang tính chất tham khảo tại thời điểm tra
              cứu.
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">
            {contentData.savings.videoGuideTitle}
          </h3>
          <p className="text-sm text-slate-600">
            Xem hướng dẫn thao tác gửi tiết kiệm nhanh chóng qua video ngắn.
          </p>
        </div>
        <a
          href={contentData.savings.videoGuideUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#d9232e] text-white font-semibold text-sm hover:bg-[#b81b25] transition-colors whitespace-nowrap shrink-0"
        >
          <Video className="w-4 h-4" />
          <span>Xem video hướng dẫn gửi tiết kiệm</span>
        </a>
      </div>
    </div>
  );
};
