import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Video,
  CheckCircle2,
  PhoneCall,
  Home,
  MessageSquareOff,
  List,
  Layers,
  KeyRound,
  CreditCard,
  ScanFace,
  ReceiptText,
  CalendarCheck,
} from 'lucide-react';
import contentData from '../data/contentData.json';
import { FaqGuide } from '../types/appTypes';
import { SafeImage } from './SafeImage';

interface FaqGuideViewProps {
  onBackToMenu: () => void;
}

const GUIDE_ICONS: Record<string, React.ReactNode> = {
  'forgot-password': <KeyRound className="w-5 h-5" />,
  'close-card': <CreditCard className="w-5 h-5" />,
  'biometric-cccd': <ScanFace className="w-5 h-5" />,
  'e-tax': <ReceiptText className="w-5 h-5" />,
  'book-appointment': <CalendarCheck className="w-5 h-5" />,
};

export const FaqGuideView: React.FC<FaqGuideViewProps> = ({ onBackToMenu }) => {
  const [selectedGuide, setSelectedGuide] = useState<FaqGuide | null>(null);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'step' | 'all'>('step');
  const [feedbackStatus, setFeedbackStatus] = useState<'none' | 'unresolved'>('none');
  const [sessionEnded, setSessionEnded] = useState(false);

  const viewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.faq-fade',
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    }, viewRef);
    return () => ctx.revert();
  }, [selectedGuide, sessionEnded]);

  const handleSelectGuide = (guide: FaqGuide) => {
    setSelectedGuide(guide);
    setCurrentStepIdx(0);
    setViewMode('step');
    setFeedbackStatus('none');
    setSessionEnded(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (sessionEnded) {
    return (
      <div ref={viewRef} className="max-w-2xl mx-auto py-8">
        <div className="faq-fade bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 text-center space-y-6 shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-[#e8f3fa] text-[#005993] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-900">
              {contentData.brand.name} xin chân thành cảm ơn
            </h2>
            <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
              {contentData.faq.endSessionMessage}
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSessionEnded(false);
                setSelectedGuide(null);
                onBackToMenu();
              }}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#005993] text-white font-semibold hover:bg-[#003865] transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>{contentData.faq.backToMenuLabel}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!selectedGuide) {
    return (
      <div ref={viewRef} className="space-y-6">
        <div className="faq-fade flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBackToMenu}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#005993] hover:text-[#003865] min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{contentData.faq.backToMenuLabel}</span>
            </button>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
              {contentData.faq.questionPrompt}
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              {contentData.faq.subtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {(contentData.faq.guides as FaqGuide[]).map((guide, idx) => (
            <button
              key={guide.id}
              type="button"
              onClick={() => handleSelectGuide(guide)}
              className="faq-fade group text-left bg-white rounded-2xl border border-slate-200 hover:border-[#005993]/60 p-5 sm:p-6 transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between min-h-[172px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005993]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#e8f3fa] text-[#005993] group-hover:bg-[#005993] group-hover:text-white flex items-center justify-center transition-colors">
                    {GUIDE_ICONS[guide.id] || <Layers className="w-5 h-5" />}
                  </div>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    0{idx + 1} · {guide.steps.length} bước
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#005993] transition-colors">
                  {guide.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {guide.shortDesc}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-[#005993]">
                <span>Xem chi tiết từng bước</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>

        <div className="faq-fade pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToMenu}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>{contentData.faq.backToMenuLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => setSessionEnded(true)}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            <MessageSquareOff className="w-4 h-4" />
            <span>{contentData.faq.endSessionLabel}</span>
          </button>
        </div>
      </div>
    );
  }

  const currentStep = selectedGuide.steps[currentStepIdx];
  const totalSteps = selectedGuide.steps.length;

  return (
    <div ref={viewRef} className="space-y-6">
      <div className="faq-fade flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setSelectedGuide(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#005993] hover:text-[#003865] min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Chọn chủ đề thắc mắc khác</span>
          </button>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900">
            {selectedGuide.title}
          </h1>
          <p className="text-sm text-slate-600">{selectedGuide.shortDesc}</p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setViewMode('step')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'step'
                ? 'bg-white text-[#005993] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Từng bước</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('all')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'all'
                ? 'bg-white text-[#005993] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="w-4 h-4" />
            <span>Tất cả ({totalSteps})</span>
          </button>
        </div>
      </div>

      {viewMode === 'step' ? (
        <div className="faq-fade bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
            <div className="text-sm font-bold text-[#005993] tabular-nums">
              Bước {currentStep.stepNumber} / {totalSteps}
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-1">
              {selectedGuide.steps.map((s, idx) => (
                <button
                  key={s.stepNumber}
                  type="button"
                  onClick={() => setCurrentStepIdx(idx)}
                  aria-label={`Bước ${s.stepNumber}`}
                  className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-mono font-semibold tabular-nums transition-colors ${
                    idx === currentStepIdx
                      ? 'bg-[#005993] text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-[#005993]'
                  }`}
                >
                  {s.stepNumber}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-8 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-2">
                <span className="text-xs font-semibold tracking-wide text-[#d9232e]">
                  Hướng dẫn thao tác · Bước {currentStep.stepNumber}
                </span>
                <p className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed">
                  {currentStep.text}
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={currentStepIdx === 0}
                  onClick={() => setCurrentStepIdx((i) => Math.max(0, i - 1))}
                  className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-sm disabled:opacity-40 hover:bg-slate-50 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Bước trước</span>
                </button>
                <button
                  type="button"
                  disabled={currentStepIdx === totalSteps - 1}
                  onClick={() =>
                    setCurrentStepIdx((i) => Math.min(totalSteps - 1, i + 1))
                  }
                  className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#005993] text-white font-semibold text-sm disabled:opacity-40 hover:bg-[#003865] transition-colors"
                >
                  <span>Bước tiếp theo</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 flex justify-center">
              <div className="w-full max-w-md rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-center">
                <SafeImage
                  src={currentStep.image}
                  alt={`Bước ${currentStep.stepNumber}: ${currentStep.text}`}
                  fallbackTitle={`Minh họa Bước ${currentStep.stepNumber}`}
                  objectFit="contain"
                  className="w-full max-h-[440px] rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="faq-fade grid grid-cols-1 md:grid-cols-2 gap-5">
          {selectedGuide.steps.map((step) => (
            <div
              key={step.stepNumber}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="text-xs font-mono font-bold text-[#005993]">
                  Bước {step.stepNumber} / {totalSteps}
                </div>
                <p className="text-base font-semibold text-slate-900 leading-relaxed">
                  {step.text}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-2 flex items-center justify-center">
                <SafeImage
                  src={step.image}
                  alt={`Bước ${step.stepNumber}: ${step.text}`}
                  fallbackTitle={`Minh họa Bước ${step.stepNumber}`}
                  objectFit="contain"
                  className="w-full max-h-[340px] rounded-lg"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedGuide.videoUrl && (
        <div className="faq-fade bg-[#e8f3fa] border border-[#005993]/20 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">
              Cần xem video thao tác trực quan?
            </h3>
            <p className="text-sm text-slate-600">
              Mở video hướng dẫn chi tiết trên ứng dụng YouTube.
            </p>
          </div>
          <a
            href={selectedGuide.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#d9232e] text-white font-semibold text-sm hover:bg-[#b81b25] transition-colors whitespace-nowrap shrink-0"
          >
            <Video className="w-4 h-4" />
            <span>{contentData.faq.videoButtonLabel}</span>
          </a>
        </div>
      )}

      <div className="faq-fade bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5">
        <div className="space-y-1">
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            {contentData.faq.satisfactionPrompt}
          </h3>
          <p className="text-sm text-slate-600">
            Phản hồi của Quý khách giúp VietinBank phục vụ tại quầy tốt hơn mỗi ngày.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onBackToMenu}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#005993] text-white font-semibold text-sm hover:bg-[#003865] transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{contentData.faq.yesLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => setFeedbackStatus('unresolved')}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#d9232e] bg-white text-[#d9232e] font-semibold text-sm hover:bg-red-50 transition-colors"
          >
            <PhoneCall className="w-4 h-4" />
            <span>{contentData.faq.noLabel}</span>
          </button>
        </div>

        {feedbackStatus === 'unresolved' && (
          <div
            role="status"
            className="rounded-2xl bg-amber-50 border border-amber-200 p-4 sm:p-5 text-sm sm:text-base text-slate-800 leading-relaxed space-y-2"
          >
            <p className="font-medium">{contentData.faq.notResolvedMessage}</p>
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToMenu}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>{contentData.faq.backToMenuLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => setSessionEnded(true)}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            <MessageSquareOff className="w-4 h-4" />
            <span>{contentData.faq.endSessionLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
