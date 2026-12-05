import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  HelpCircle,
  Smartphone,
  Gamepad2,
  PiggyBank,
  Calculator,
  Gift,
  MapPin,
  ArrowRight,
  Star,
} from 'lucide-react';
import contentData from '../data/contentData.json';
import { FeatureId } from '../types/appTypes';

interface HomeMenuProps {
  onSelectFeature: (id: FeatureId) => void;
}

const FEATURE_ICONS: Record<string, React.ReactNode> = {
  faq: <HelpCircle className="w-6 h-6" />,
  ipay: <Smartphone className="w-6 h-6" />,
  game: <Gamepad2 className="w-6 h-6" />,
  savings: <PiggyBank className="w-6 h-6" />,
  loan: <Calculator className="w-6 h-6" />,
  products: <Gift className="w-6 h-6" />,
  branches: <MapPin className="w-6 h-6" />,
};

export const HomeMenu: React.FC<HomeMenuProps> = ({ onSelectFeature }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-animate',
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
      gsap.fromTo(
        '.feature-card-animate',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.05,
          delay: 0.12,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="space-y-8 md:space-y-10">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#003865] via-[#005993] to-[#006eb6] text-white p-6 sm:p-8 lg:p-10 shadow-sm">
        <div className="relative z-10 max-w-3xl space-y-3">
          <p className="hero-animate text-xs sm:text-sm font-medium text-sky-100/90 tracking-wide">
            {contentData.brand.portalTitle} · {contentData.brand.tagline}
          </p>
          <h1 className="hero-animate text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-tight text-balance">
            {contentData.home.heroTitle}
          </h1>
          <p className="hero-animate text-sm sm:text-base text-sky-100 leading-relaxed max-w-2xl">
            {contentData.home.heroSubtitle}
          </p>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-white/5 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-8 -bottom-20 w-56 h-56 rounded-full bg-[#d9232e]/20 blur-2xl"
        />
      </section>

      <section aria-labelledby="service-menu-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="service-menu-heading"
            className="text-lg sm:text-xl font-bold text-slate-900"
          >
            {contentData.home.quickGuideLabel}
          </h2>
          <span className="hidden sm:inline text-xs font-medium text-slate-500">
            7 tiện ích hỗ trợ tại quầy
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {contentData.home.features.map((feature, index) => {
            const isHighlighted = feature.highlighted;
            const featureId = feature.id as FeatureId;

            return (
              <button
                key={feature.id}
                type="button"
                onClick={() => onSelectFeature(featureId)}
                className={`feature-card-animate group text-left rounded-2xl p-5 sm:p-6 transition-all duration-200 flex flex-col justify-between min-h-[184px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#005993] ${
                  isHighlighted
                    ? 'bg-gradient-to-br from-[#e8f3fa] via-white to-[#fff5f5] border border-[#d9232e]/50 hover:border-[#d9232e] shadow-sm hover:shadow-md'
                    : 'bg-white border border-slate-200/90 hover:border-[#005993]/50 shadow-xs hover:shadow-md'
                } active:scale-[0.99]`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isHighlighted
                          ? 'bg-[#d9232e] text-white'
                          : 'bg-[#e8f3fa] text-[#005993] group-hover:bg-[#005993] group-hover:text-white'
                      }`}
                    >
                      {FEATURE_ICONS[feature.id]}
                    </div>

                    {isHighlighted ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#d9232e] shrink-0">
                        <Star className="w-3.5 h-3.5 fill-[#d9232e]" />
                        {feature.badgeLabel}
                      </span>
                    ) : (
                      <span className="text-xs font-mono font-medium text-slate-400 tabular-nums">
                        0{index + 1}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#005993] transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {feature.description}
                    </p>
                  </div>
                </div>

                <div
                  className={`mt-5 pt-3 border-t flex items-center justify-between text-sm font-semibold ${
                    isHighlighted
                      ? 'border-[#d9232e]/15 text-[#d9232e]'
                      : 'border-slate-100 text-[#005993]'
                  }`}
                >
                  <span>{feature.actionLabel}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
