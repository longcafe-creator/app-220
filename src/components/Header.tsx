import React, { useState } from 'react';
import { Home } from 'lucide-react';
import contentData from '../data/contentData.json';
import { FeatureId } from '../types/appTypes';

interface HeaderProps {
  activeFeature: FeatureId;
  onSelectFeature: (id: FeatureId) => void;
}

const TOP_NAV_IDS: FeatureId[] = ['faq', 'savings', 'loan', 'products', 'branches'];

export const Header: React.FC<HeaderProps> = ({ activeFeature, onSelectFeature }) => {
  const [logoError, setLogoError] = useState(false);
  const navItems = contentData.navigation.filter((item) =>
    TOP_NAV_IDS.includes(item.id as FeatureId)
  );

  return (
    <header className="sticky top-0 z-40 h-14 md:h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectFeature('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005993] rounded-lg py-1"
          aria-label="VietinBank Trang chủ"
        >
          {!logoError ? (
            <img
              src={contentData.brand.logoUrl}
              alt={contentData.brand.name}
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-8 md:h-9 w-auto object-contain"
            />
          ) : (
            <span className="text-xl font-extrabold tracking-tight text-[#005993]">
              Vietin<span className="text-[#d9232e]">Bank</span>
            </span>
          )}
        </button>

        <nav
          aria-label="Điều hướng nhanh"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => {
            const isActive = activeFeature === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectFeature(item.id as FeatureId)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005993] rounded ${
                  isActive
                    ? 'text-[#005993] font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.shortLabel}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#d9232e] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() =>
              onSelectFeature(activeFeature === 'home' ? 'ipay' : 'home')
            }
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 bg-[#005993] text-white hover:bg-[#003865] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#005993]"
          >
            <Home className="w-4 h-4" />
            <span>{activeFeature === 'home' ? 'Tải iPay' : 'Menu chính'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
