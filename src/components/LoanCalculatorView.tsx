import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Calculator,
  TableProperties,
  X,
  Download,
  AlertCircle,
} from 'lucide-react';
import contentData from '../data/contentData.json';

interface LoanCalculatorViewProps {
  onBackToMenu: () => void;
}

interface ScheduleRow {
  stt: number;
  dueDate: string;
  remainingPrincipal: number;
  principal: number;
  interest: number;
  total: number;
}

const formatVnd = (n: number): string =>
  new Intl.NumberFormat('vi-VN').format(Math.round(n));

const formatDateVi = (date: Date): string => {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
};

const addMonthsWithTargetDay = (
  baseDate: Date,
  monthsToAdd: number,
  targetDay: number
): Date => {
  const targetYear = baseDate.getFullYear();
  const targetMonthZeroBased = baseDate.getMonth() + monthsToAdd;
  const normalizedDate = new Date(targetYear, targetMonthZeroBased, 1);
  const lastDayOfMonth = new Date(
    normalizedDate.getFullYear(),
    normalizedDate.getMonth() + 1,
    0
  ).getDate();
  const clampedDay = Math.min(Math.max(1, targetDay), lastDayOfMonth);
  return new Date(
    normalizedDate.getFullYear(),
    normalizedDate.getMonth(),
    clampedDay
  );
};

const roundByStep = (val: number, step: number): number => {
  if (step <= 1) return Math.round(val);
  return Math.round(val / step) * step;
};

export const LoanCalculatorView: React.FC<LoanCalculatorViewProps> = ({
  onBackToMenu,
}) => {
  const todayIso = new Date().toISOString().split('T')[0];
  const todayDay = new Date().getDate();

  const [loanAmountInput, setLoanAmountInput] = useState<string>('1000000000');
  const [durationMonthsInput, setDurationMonthsInput] = useState<string>('60');
  const [cycleId, setCycleId] = useState<string>('monthly');
  const [annualRateInput, setAnnualRateInput] = useState<string>('8.5');
  const [disbursementDate, setDisbursementDate] = useState<string>(todayIso);
  const [paymentDayInput, setPaymentDayInput] = useState<string>(
    String(Math.min(28, todayDay))
  );
  const [roundingId, setRoundingId] = useState<string>('1');
  const [showModal, setShowModal] = useState<boolean>(false);

  const selectedCycle =
    contentData.loan.cycles.find((c) => c.id === cycleId) ||
    contentData.loan.cycles[0];
  const selectedRounding =
    contentData.loan.roundingOptions.find((r) => r.id === roundingId) ||
    contentData.loan.roundingOptions[0];

  const handleAmountChange = (raw: string) => {
    setLoanAmountInput(raw.replace(/\D/g, ''));
  };

  const handleMonthsChange = (raw: string) => {
    setDurationMonthsInput(raw.replace(/\D/g, ''));
  };

  const handleRateChange = (raw: string) => {
    const normalized = raw.replace(',', '.').replace(/[^0-9.]/g, '');
    const parts = normalized.split('.');
    setAnnualRateInput(
      parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : normalized
    );
  };

  const calculation = useMemo(() => {
    const principalTotal = loanAmountInput ? Number(loanAmountInput) : 0;
    const monthsTotal = durationMonthsInput ? Number(durationMonthsInput) : 0;
    const annualRate = annualRateInput === '' ? NaN : Number(annualRateInput);
    const paymentDay = paymentDayInput ? Number(paymentDayInput) : 1;

    if (
      principalTotal <= 0 ||
      monthsTotal <= 0 ||
      Number.isNaN(annualRate) ||
      annualRate < 0 ||
      !disbursementDate
    ) {
      return {
        valid: false,
        rows: [] as ScheduleRow[],
        totalInterest: 0,
        totalPrincipal: 0,
        totalPayment: 0,
        minInstallment: 0,
        maxInstallment: 0,
        periodCount: 0,
        periodRatePercent: 0,
      };
    }

    const periodCount = Math.max(
      1,
      Math.round(monthsTotal / selectedCycle.monthsStep)
    );
    const periodRateDecimal = annualRate / 100 / selectedCycle.periodsPerYear;
    const step = selectedRounding.step;
    const baseDate = new Date(`${disbursementDate}T00:00:00`);
    const safeBaseDate = Number.isNaN(baseDate.getTime())
      ? new Date()
      : baseDate;

    const rows: ScheduleRow[] = [
      {
        stt: 0,
        dueDate: formatDateVi(safeBaseDate),
        remainingPrincipal: principalTotal,
        principal: 0,
        interest: 0,
        total: 0,
      },
    ];

    const evenPrincipal = roundByStep(principalTotal / periodCount, step);
    let remaining = principalTotal;
    let totalInterest = 0;
    let totalPrincipalPaid = 0;
    let minInstallment = Infinity;
    let maxInstallment = 0;

    for (let i = 1; i <= periodCount; i++) {
      const dueDateObj = addMonthsWithTargetDay(
        safeBaseDate,
        i * selectedCycle.monthsStep,
        paymentDay
      );
      const interestForPeriod = roundByStep(
        remaining * periodRateDecimal,
        step
      );
      const principalForPeriod =
        i === periodCount
          ? Math.max(0, remaining)
          : Math.min(remaining, evenPrincipal);

      remaining = Math.max(0, remaining - principalForPeriod);
      const installmentTotal = principalForPeriod + interestForPeriod;

      totalPrincipalPaid += principalForPeriod;
      totalInterest += interestForPeriod;
      minInstallment = Math.min(minInstallment, installmentTotal);
      maxInstallment = Math.max(maxInstallment, installmentTotal);

      rows.push({
        stt: i,
        dueDate: formatDateVi(dueDateObj),
        remainingPrincipal: remaining,
        principal: principalForPeriod,
        interest: interestForPeriod,
        total: installmentTotal,
      });
    }

    return {
      valid: true,
      rows,
      totalInterest,
      totalPrincipal: totalPrincipalPaid,
      totalPayment: totalPrincipalPaid + totalInterest,
      minInstallment: minInstallment === Infinity ? 0 : minInstallment,
      maxInstallment,
      periodCount,
      periodRatePercent: annualRate / selectedCycle.periodsPerYear,
    };
  }, [
    loanAmountInput,
    durationMonthsInput,
    annualRateInput,
    disbursementDate,
    paymentDayInput,
    selectedCycle,
    selectedRounding,
  ]);

  const handleExportCsv = () => {
    if (!calculation.valid) return;
    const header = [
      'STT',
      'Kỳ trả nợ',
      'Số gốc còn lại (VND)',
      'Gốc (VND)',
      'Lãi (VND)',
      'Tổng gốc + lãi (VND)',
    ];
    const csvLines = [
      header.join(','),
      ...calculation.rows.map((r) =>
        [
          r.stt,
          r.dueDate,
          r.remainingPrincipal,
          r.principal,
          r.interest,
          r.total,
        ].join(',')
      ),
      [
        'TONG',
        '',
        '',
        calculation.totalPrincipal,
        calculation.totalInterest,
        calculation.totalPayment,
      ].join(','),
    ];
    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lich-tra-no-vietinbank.csv';
    link.click();
    URL.revokeObjectURL(url);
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
          {contentData.loan.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          {contentData.loan.subtitle}
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-5">
            <h2 className="text-base font-bold text-[#005993]">
              Bảng Tính Lãi Suất Vay (Dư nợ giảm dần)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label
                  htmlFor="loan-amount"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Số tiền vay (nhập trực tiếp)
                </label>
                <div className="relative">
                  <input
                    id="loan-amount"
                    type="text"
                    inputMode="numeric"
                    value={
                      loanAmountInput ? formatVnd(Number(loanAmountInput)) : ''
                    }
                    onChange={(e) => handleAmountChange(e.target.value)}
                    placeholder="Nhập số tiền muốn vay"
                    className="w-full min-h-[48px] pl-4 pr-16 py-2.5 rounded-xl border border-slate-300 text-base font-mono font-semibold tabular-nums focus:outline-none focus:border-[#005993] focus:ring-2 focus:ring-[#005993]/15"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                    VND
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="loan-months"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Thời gian vay
                </label>
                <div className="relative">
                  <input
                    id="loan-months"
                    type="text"
                    inputMode="numeric"
                    value={durationMonthsInput}
                    onChange={(e) => handleMonthsChange(e.target.value)}
                    placeholder="60"
                    className="w-full min-h-[48px] pl-4 pr-20 py-2.5 rounded-xl border border-slate-300 text-base font-mono font-semibold tabular-nums focus:outline-none focus:border-[#005993] focus:ring-2 focus:ring-[#005993]/15"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                    Tháng
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="loan-rate"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Lãi suất
                </label>
                <div className="relative">
                  <input
                    id="loan-rate"
                    type="text"
                    inputMode="decimal"
                    value={annualRateInput}
                    onChange={(e) => handleRateChange(e.target.value)}
                    placeholder="8.5"
                    className="w-full min-h-[48px] pl-4 pr-20 py-2.5 rounded-xl border border-slate-300 text-base font-mono font-semibold tabular-nums focus:outline-none focus:border-[#005993] focus:ring-2 focus:ring-[#005993]/15"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                    %/Năm
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="loan-cycle"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Chu kỳ trả nợ
                </label>
                <select
                  id="loan-cycle"
                  value={cycleId}
                  onChange={(e) => setCycleId(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white focus:outline-none focus:border-[#005993] focus:ring-2 focus:ring-[#005993]/15"
                >
                  {contentData.loan.cycles.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="loan-rounding"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Làm tròn số
                </label>
                <select
                  id="loan-rounding"
                  value={roundingId}
                  onChange={(e) => setRoundingId(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white focus:outline-none focus:border-[#005993] focus:ring-2 focus:ring-[#005993]/15"
                >
                  {contentData.loan.roundingOptions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="loan-disbursement"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Ngày giải ngân
                </label>
                <input
                  id="loan-disbursement"
                  type="date"
                  value={disbursementDate}
                  onChange={(e) => setDisbursementDate(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-semibold focus:outline-none focus:border-[#005993] focus:ring-2 focus:ring-[#005993]/15"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="loan-payment-day"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Ngày trả nợ định kỳ hằng kỳ
                </label>
                <select
                  id="loan-payment-day"
                  value={paymentDayInput}
                  onChange={(e) => setPaymentDayInput(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-semibold bg-white focus:outline-none focus:border-[#005993] focus:ring-2 focus:ring-[#005993]/15"
                >
                  {Array.from({ length: 31 }, (_, idx) => idx + 1).map((d) => (
                    <option key={d} value={String(d)}>
                      Ngày {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!calculation.valid && (
              <div className="flex items-center gap-2 text-sm text-[#d9232e] bg-red-50 border border-red-200 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  Vui lòng nhập đầy đủ số tiền vay, thời gian vay và lãi suất hợp lệ.
                </span>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#003865] text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
                  <Calculator className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <div className="text-xs text-sky-200">
                    {calculation.periodCount} kỳ · Lãi suất kỳ{' '}
                    {calculation.periodRatePercent.toFixed(3)}%
                  </div>
                  <h2 className="text-base font-bold">Ước tính nghĩa vụ trả nợ</h2>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl bg-white/10 p-4 space-y-2">
                  <div className="text-xs text-sky-200">
                    Số tiền trả mỗi kỳ ({selectedCycle.label.toLowerCase()})
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-[11px] text-sky-200/80">Từ (kỳ cuối)</div>
                      <div className="text-base sm:text-lg font-mono font-bold tabular-nums">
                        {formatVnd(calculation.minInstallment)} VND
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-sky-200/80">Đến (kỳ đầu)</div>
                      <div className="text-base sm:text-lg font-mono font-bold tabular-nums text-amber-300">
                        {formatVnd(calculation.maxInstallment)} VND
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/10 p-4 flex items-center justify-between gap-3">
                  <span className="text-sm text-sky-100">Tổng lãi phải trả</span>
                  <span className="text-lg sm:text-xl font-mono font-bold tabular-nums">
                    {formatVnd(calculation.totalInterest)} VND
                  </span>
                </div>

                <div className="rounded-2xl bg-white/10 p-4 flex items-center justify-between gap-3">
                  <span className="text-sm text-sky-100">Tổng gốc + lãi</span>
                  <span className="text-lg sm:text-xl font-mono font-bold tabular-nums">
                    {formatVnd(calculation.totalPayment)} VND
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!calculation.valid}
              onClick={() => setShowModal(true)}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#003865] font-bold text-sm sm:text-base hover:bg-sky-50 disabled:opacity-40 transition-colors"
            >
              <TableProperties className="w-5 h-5" />
              <span>Xem chi tiết</span>
            </button>
          </div>
        </div>
      </div>

      {showModal && calculation.valid && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="loan-schedule-title"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
        >
          <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-4 sm:p-6 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50">
              <div>
                <h3
                  id="loan-schedule-title"
                  className="text-lg sm:text-xl font-bold text-slate-900"
                >
                  Bảng tính lịch trả nợ với dư nợ giảm dần
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  Trả gốc đều · {selectedCycle.label} · {calculation.periodCount} kỳ
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-100 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Tải CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  aria-label="Đóng bảng chi tiết"
                  className="min-h-[40px] min-w-[40px] rounded-xl text-slate-600 hover:bg-slate-200 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="overflow-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-700 text-white text-xs sm:text-sm">
                  <tr>
                    <th className="py-3 px-3 sm:px-4 font-semibold">Stt</th>
                    <th className="py-3 px-3 sm:px-4 font-semibold">Kỳ trả nợ</th>
                    <th className="py-3 px-3 sm:px-4 font-semibold text-right">
                      Số gốc còn lại
                    </th>
                    <th className="py-3 px-3 sm:px-4 font-semibold text-right">
                      Gốc
                    </th>
                    <th className="py-3 px-3 sm:px-4 font-semibold text-right">
                      Lãi
                    </th>
                    <th className="py-3 px-3 sm:px-4 font-semibold text-right">
                      Tổng gốc + lãi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {calculation.rows.map((row) => (
                    <tr
                      key={row.stt}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-2.5 px-3 sm:px-4 font-mono tabular-nums text-slate-600">
                        {row.stt}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 font-mono tabular-nums text-slate-800 whitespace-nowrap">
                        {row.dueDate}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 font-mono tabular-nums text-right text-slate-700">
                        {formatVnd(row.remainingPrincipal)}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 font-mono tabular-nums text-right text-slate-700">
                        {row.stt === 0 ? '' : formatVnd(row.principal)}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 font-mono tabular-nums text-right text-slate-700">
                        {row.stt === 0 ? '' : formatVnd(row.interest)}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 font-mono tabular-nums text-right font-semibold text-[#003865]">
                        {row.stt === 0 ? '' : formatVnd(row.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="sticky bottom-0 bg-slate-800 text-white text-xs sm:text-sm font-bold">
                  <tr>
                    <td colSpan={3} className="py-3 px-3 sm:px-4">
                      TỔNG
                    </td>
                    <td className="py-3 px-3 sm:px-4 font-mono tabular-nums text-right">
                      {formatVnd(calculation.totalPrincipal)}
                    </td>
                    <td className="py-3 px-3 sm:px-4 font-mono tabular-nums text-right">
                      {formatVnd(calculation.totalInterest)}
                    </td>
                    <td className="py-3 px-3 sm:px-4 font-mono tabular-nums text-right text-amber-300">
                      {formatVnd(calculation.totalPayment)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
