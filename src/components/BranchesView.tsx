import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Clock,
  Building2,
  Map,
  Search,
} from 'lucide-react';
import contentData from '../data/contentData.json';
import { BranchLocation } from '../types/appTypes';
import { SafeImage } from './SafeImage';

interface BranchesViewProps {
  onBackToMenu: () => void;
}

export const BranchesView: React.FC<BranchesViewProps> = ({ onBackToMenu }) => {
  const [selectedBranchId, setSelectedBranchId] = useState<string>('binh-thuan');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const selectedBranch = contentData.branches.branchList.find(
    (b) => b.id === selectedBranchId
  );

  const locations = useMemo(() => {
    const map = contentData.branches.locationsByBranch as Record<
      string,
      BranchLocation[]
    >;
    const list = map[selectedBranchId] || [];
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.address.toLowerCase().includes(q)
    );
  }, [selectedBranchId, searchQuery]);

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
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {contentData.branches.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              {contentData.branches.subtitle}
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 shrink-0">
            {contentData.branches.totalBranchesNote}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {contentData.branches.branchList.map((branch) => {
              const active = branch.id === selectedBranchId;
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => {
                    setSelectedBranchId(branch.id);
                    setSearchQuery('');
                  }}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#005993] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {branch.name}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên PGD hoặc địa chỉ..."
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#005993] focus:ring-2 focus:ring-[#005993]/15"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 bg-slate-50 rounded-xl px-4 py-2.5 border border-slate-100">
          <Clock className="w-4 h-4 text-[#005993] shrink-0" />
          <span>{contentData.branches.weekendNotice}</span>
        </div>
      </div>

      {locations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {locations.map((loc) => (
            <article
              key={loc.stt}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] bg-slate-100 relative overflow-hidden">
                  <SafeImage
                    src={loc.image}
                    alt={loc.name}
                    fallbackTitle={loc.name}
                    className="w-full h-full"
                  />
                </div>

                <div className="p-5 space-y-3">
                  <div className="text-xs font-mono text-slate-500">
                    0{loc.stt} · Chi nhánh {loc.branch}
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 leading-snug">
                    {loc.name}
                  </h2>

                  <div className="space-y-2 text-sm text-slate-600">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#d9232e] shrink-0 mt-0.5" />
                      <span>{loc.address}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="w-4 h-4 text-[#005993] shrink-0 mt-0.5" />
                      <span>{loc.hours}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center gap-2.5">
                <a
                  href={loc.telHref}
                  className="min-h-[42px] flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#005993] text-white text-xs sm:text-sm font-semibold hover:bg-[#003865] transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span className="font-mono tabular-nums">{loc.phone}</span>
                </a>
                <a
                  href={loc.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 hover:border-[#005993] transition-colors whitespace-nowrap"
                  aria-label={`Mở bản đồ Google Maps của ${loc.name}`}
                >
                  <Map className="w-4 h-4 text-[#d9232e]" />
                  <span>Google Maps</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#e8f3fa] text-[#005993] flex items-center justify-center mx-auto">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 max-w-lg mx-auto">
            <h2 className="text-lg font-bold text-slate-900">
              {selectedBranch?.hasData
                ? 'Không tìm thấy điểm giao dịch phù hợp'
                : `Chi nhánh ${selectedBranch?.name} đang cập nhật danh sách PGD`}
            </h2>
            <p className="text-sm text-slate-600">
              {selectedBranch?.hasData
                ? 'Quý khách vui lòng thử từ khóa tìm kiếm khác.'
                : `Quý khách có thể liên hệ tổng đài CSKH VietinBank ${contentData.brand.hotline} hoặc xem chi tiết mẫu tại Chi nhánh Bình Thuận.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {!selectedBranch?.hasData && (
              <button
                type="button"
                onClick={() => setSelectedBranchId('binh-thuan')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#005993] text-white text-sm font-semibold hover:bg-[#003865] transition-colors"
              >
                Xem điểm giao dịch CN Bình Thuận
              </button>
            )}
            <a
              href={`tel:${contentData.brand.hotline.replace(/\s+/g, '')}`}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>Gọi {contentData.brand.hotline}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
