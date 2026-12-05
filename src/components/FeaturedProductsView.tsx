import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Phone,
  Sparkles,
  X,
} from 'lucide-react';
import contentData from '../data/contentData.json';
import { ProductItem } from '../types/appTypes';
import { SafeImage } from './SafeImage';

interface FeaturedProductsViewProps {
  onBackToMenu: () => void;
}

export const FeaturedProductsView: React.FC<FeaturedProductsViewProps> = ({
  onBackToMenu,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [interestedItem, setInterestedItem] = useState<ProductItem | null>(null);

  const filteredItems = useMemo(() => {
    const items = contentData.products.items as ProductItem[];
    if (selectedCategory === 'all') return items;
    return items.filter((item) => item.categoryId === selectedCategory);
  }, [selectedCategory]);

  const safeIndex =
    filteredItems.length > 0 ? Math.min(activeIndex, filteredItems.length - 1) : 0;
  const currentItem = filteredItems[safeIndex];

  const handleCategoryChange = (catId: string) => {
    setSelectedCategory(catId);
    setActiveIndex(0);
  };

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev <= 0 ? filteredItems.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev >= filteredItems.length - 1 ? 0 : prev + 1
    );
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
          {contentData.products.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          {contentData.products.subtitle}
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Lọc nhóm sản phẩm"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {contentData.products.categories.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleCategoryChange(cat.id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#005993] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-[#005993]/50'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {currentItem ? (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 bg-slate-50 p-4 sm:p-6 flex flex-col items-center justify-center relative min-h-[320px] sm:min-h-[420px]">
              {currentItem.image ? (
                <SafeImage
                  src={currentItem.image}
                  alt={currentItem.title}
                  fallbackTitle={currentItem.title}
                  objectFit="contain"
                  className="w-full max-h-[460px] rounded-2xl"
                />
              ) : (
                <div className="w-full max-w-md rounded-2xl bg-gradient-to-br from-[#003865] to-[#005993] text-white p-8 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center mx-auto">
                    <Sparkles className="w-7 h-7 text-amber-300" />
                  </div>
                  <div className="text-xs font-semibold tracking-wide text-sky-200">
                    {currentItem.categoryName}
                  </div>
                  <h3 className="text-2xl font-bold">{currentItem.title}</h3>
                  <p className="text-sm text-sky-100 leading-relaxed">
                    {currentItem.description}
                  </p>
                </div>
              )}

              {filteredItems.length > 1 && (
                <div className="flex items-center justify-between w-full mt-4 lg:mt-5 px-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Poster trước"
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-[#005993] hover:text-[#005993] flex items-center justify-center shadow-xs transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <div className="flex items-center gap-2">
                    {filteredItems.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Xem ${item.title}`}
                        className={`h-2.5 rounded-full transition-all ${
                          idx === safeIndex
                            ? 'w-7 bg-[#005993]'
                            : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Poster tiếp theo"
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-[#005993] hover:text-[#005993] flex items-center justify-center shadow-xs transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-slate-100">
              <div className="space-y-4">
                <div className="text-xs font-semibold text-[#005993]">
                  {currentItem.categoryName} · {safeIndex + 1}/{filteredItems.length}
                </div>
                <h2 className="text-2xl font-bold text-slate-900 text-balance">
                  {currentItem.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {currentItem.description}
                </p>
              </div>

              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => setInterestedItem(currentItem)}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#d9232e] text-white font-bold text-base hover:bg-[#b81b25] transition-colors shadow-xs"
                >
                  <HeartHandshake className="w-5 h-5" />
                  <span>Tôi quan tâm</span>
                </button>

                {filteredItems.length > 1 && (
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="text-xs font-semibold text-slate-500">
                      Danh sách nhanh
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {filteredItems.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          className={`text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors flex items-center justify-between ${
                            idx === safeIndex
                              ? 'bg-[#e8f3fa] text-[#005993] font-semibold'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span className="truncate">{item.title}</span>
                          <span className="text-xs font-mono text-slate-400 shrink-0 ml-2">
                            0{idx + 1}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {interestedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="interest-dialog-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-[#d9232e]">
                  {interestedItem.title}
                </span>
                <h3
                  id="interest-dialog-title"
                  className="text-xl font-bold text-slate-900"
                >
                  {contentData.products.interestModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInterestedItem(null)}
                aria-label="Đóng thông báo"
                className="min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:bg-slate-100 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#e8f3fa] p-4 space-y-2 text-sm sm:text-base text-slate-800 leading-relaxed">
              <p>{contentData.products.interestMessage}</p>
              <p className="font-semibold text-[#003865]">
                {contentData.products.consultantInfo}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={`tel:${contentData.products.consultantPhone}`}
                className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#005993] text-white font-semibold text-sm hover:bg-[#003865] transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Gọi chuyên viên</span>
              </a>
              <button
                type="button"
                onClick={() => setInterestedItem(null)}
                className="min-h-[44px] flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
