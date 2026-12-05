import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  ExternalLink,
  Smartphone,
  Check,
  Copy,
  ShieldCheck,
} from 'lucide-react';
import contentData from '../data/contentData.json';

interface IpayDownloadViewProps {
  onBackToMenu: () => void;
}

export const IpayDownloadView: React.FC<IpayDownloadViewProps> = ({
  onBackToMenu,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyLink = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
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
          {contentData.ipayDownload.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-3xl">
          {contentData.ipayDownload.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {contentData.ipayDownload.platforms.map((platform) => (
          <div
            key={platform.id}
            className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-xs"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#e8f3fa] text-[#005993] flex items-center justify-center shrink-0">
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      {platform.storeName}
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {platform.name}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-6 flex flex-col items-center justify-center gap-3">
                <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
                  <QRCodeSVG
                    value={platform.url}
                    size={164}
                    level="M"
                    fgColor="#003865"
                  />
                </div>
                <p className="text-xs sm:text-sm text-slate-600 text-center font-medium">
                  {platform.qrCaption}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={platform.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#005993] text-white font-semibold text-sm hover:bg-[#003865] transition-colors"
              >
                <span>{platform.buttonLabel}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => handleCopyLink(platform.id, platform.url)}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
              >
                {copiedId === platform.id ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-700">Đã chép link</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Sao chép</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-[#e8f3fa] border border-[#005993]/15 rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 text-[#003865] font-bold text-base">
          <ShieldCheck className="w-5 h-5 text-[#005993]" />
          <span>Tiện ích nổi bật trên VietinBank iPay Mobile</span>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-slate-700">
          {contentData.ipayDownload.highlights.map((text, idx) => (
            <li
              key={idx}
              className="bg-white/90 rounded-xl px-4 py-3 border border-slate-200/70 font-medium"
            >
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
