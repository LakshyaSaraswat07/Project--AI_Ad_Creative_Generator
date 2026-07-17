import React from 'react';
import { Trash2, History, ExternalLink, Calendar } from 'lucide-react';

export default function HistoryLog({ historyList, onSelectAd, onDeleteAd, activeAdId }) {
  
  // Format standard timestamps nicely
  const formatDate = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, { 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch (e) {
      return 'Recent';
    }
  };

  // Clean aspect ratio / size label for list item badge
  const getPlatformLabel = (platform) => {
    if (platform.includes('1200x1200')) return 'Square';
    if (platform.includes('1080x1920')) return 'Story';
    if (platform.includes('1200x627')) return 'Banner';
    return 'Ad';
  };

  if (historyList.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-6 text-center">
        <div className="flex justify-center mb-3">
          <History className="text-slate-650" size={24} />
        </div>
        <h4 className="text-sm font-semibold text-slate-400">History Log Empty</h4>
        <p className="text-xs text-slate-500 mt-1">
          Your generated creatives will reside here for local navigation across reloads.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-slate-200 flex items-center gap-2 text-base">
          <History size={16} className="text-brand-400" />
          Generation History
        </h3>
        <span className="text-xxs text-slate-500 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full">
          {historyList.length} Saved
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {historyList.map((ad) => {
          const isActive = activeAdId === ad.id;
          return (
            <div
              key={ad.id}
              onClick={() => onSelectAd(ad)}
              className={`group cursor-pointer flex gap-4 p-4 rounded-xl border transition-all duration-300 relative overflow-hidden ${
                isActive
                  ? 'bg-brand-500/10 border-brand-500/80 ring-1 ring-brand-500/30'
                  : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
              }`}
            >
              {/* Background gradient hint */}
              <div className="absolute right-0 top-0 w-24 h-full bg-gradient-to-l from-slate-950/20 to-transparent pointer-events-none" />

              {/* Graphic Thumbnail */}
              <div
                className="w-16 h-16 rounded-lg border border-slate-850 flex-shrink-0 bg-cover bg-center overflow-hidden relative shadow-inner"
                style={{ backgroundImage: `url(${ad.imageUrl})` }}
              >
                <div className="absolute inset-0 bg-slate-950/20" />
                <div className="absolute bottom-0 inset-x-0 bg-slate-950/80 text-[9px] text-center text-slate-300 font-bold py-0.5 border-t border-slate-850">
                  {getPlatformLabel(ad.platform)}
                </div>
              </div>

              {/* Text Highlights */}
              <div className="flex-grow min-w-0 flex flex-col justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-sm text-slate-200 truncate pr-3 group-hover:text-brand-300 transition-colors duration-150">
                      {ad.brandName}
                    </h4>
                    <span className="text-xxs px-1.5 py-0.2 bg-slate-950 border border-slate-850 text-slate-400 rounded">
                      {ad.tone}
                    </span>
                  </div>
                  <p className="text-xs text-slate-450 truncate leading-relaxed">
                    {ad.headline}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xxs text-slate-500 mt-2">
                  <span className="flex items-center gap-1">
                    <Calendar size={10} />
                    {formatDate(ad.timestamp)}
                  </span>
                  
                  {/* Hover Actions */}
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      type="button"
                      title="Delete creative"
                      onClick={(e) => {
                        e.stopPropagation(); // Avoid selecting the card
                        onDeleteAd(ad.id);
                      }}
                      className="p-1 text-slate-500 hover:text-red-400 hover:bg-slate-950/60 rounded transition-colors duration-150"
                    >
                      <Trash2 size={12} />
                    </button>
                    <button
                      type="button"
                      title="Load creative"
                      className="p-1 text-slate-500 hover:text-brand-400 hover:bg-slate-950/60 rounded transition-colors duration-150"
                    >
                      <ExternalLink size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
