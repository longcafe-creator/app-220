import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Home, HelpCircle, PiggyBank, Gift } from 'lucide-react';
import contentData from './data/contentData.json';
import { FeatureId } from './types/appTypes';
import { Header } from './components/Header';
import { HomeMenu } from './components/HomeMenu';
import { FaqGuideView } from './components/FaqGuideView';
import { IpayDownloadView } from './components/IpayDownloadView';
import { FlappyGameView } from './components/FlappyGameView';
import { SavingsCalculatorView } from './components/SavingsCalculatorView';
import { LoanCalculatorView } from './components/LoanCalculatorView';
import { FeaturedProductsView } from './components/FeaturedProductsView';
import { BranchesView } from './components/BranchesView';

const MOBILE_TABS: { id: FeatureId; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Trang chủ', icon: <Home className="w-5 h-5" /> },
  { id: 'faq', label: 'Giải đáp', icon: <HelpCircle className="w-5 h-5" /> },
  { id: 'savings', label: 'Lãi gửi', icon: <PiggyBank className="w-5 h-5" /> },
  { id: 'products', label: 'Sản phẩm', icon: <Gift className="w-5 h-5" /> },
];

export default function App() {
  const [activeFeature, setActiveFeature] = useState<FeatureId>('home');
  const mainRef = useRef<HTMLDivElement>(null);

  const handleSelectFeature = (id: FeatureId) => {
    setActiveFeature(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!mainRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        mainRef.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    }, mainRef);
    return () => ctx.revert();
  }, [activeFeature]);

  const renderFeature = () => {
    switch (activeFeature) {
      case 'faq':
        return <FaqGuideView onBackToMenu={() => handleSelectFeature('home')} />;
      case 'ipay':
        return <IpayDownloadView onBackToMenu={() => handleSelectFeature('home')} />;
      case 'game':
        return <FlappyGameView onBackToMenu={() => handleSelectFeature('home')} />;
      case 'savings':
        return <SavingsCalculatorView onBackToMenu={() => handleSelectFeature('home')} />;
      case 'loan':
        return <LoanCalculatorView onBackToMenu={() => handleSelectFeature('home')} />;
      case 'products':
        return <FeaturedProductsView onBackToMenu={() => handleSelectFeature('home')} />;
      case 'branches':
        return <BranchesView onBackToMenu={() => handleSelectFeature('home')} />;
      case 'home':
      default:
        return <HomeMenu onSelectFeature={handleSelectFeature} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeFeature={activeFeature}
        onSelectFeature={handleSelectFeature}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-12">
        <div ref={mainRef}>{renderFeature()}</div>
      </main>

      <footer className="hidden lg:block border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-5 flex items-center justify-between gap-4 text-xs text-slate-500">
          <span>{contentData.brand.copyright}</span>
          <a
            href={`tel:${contentData.brand.hotline.replace(/\s+/g, '')}`}
            className="font-semibold text-[#005993] hover:underline"
          >
            Tổng đài hỗ trợ: {contentData.brand.hotline}
          </a>
        </div>
      </footer>

      <nav
        aria-label="Điều hướng nhanh trên di động"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 items-center"
      >
        {MOBILE_TABS.map((tab) => {
          const isActive = activeFeature === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectFeature(tab.id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                isActive ? 'text-[#005993]' : 'text-slate-500'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
