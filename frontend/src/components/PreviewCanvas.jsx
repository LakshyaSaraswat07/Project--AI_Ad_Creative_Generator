import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Download, Code, Check, Image as ImageIcon, Sparkles } from 'lucide-react';

export default function PreviewCanvas({ adData, isGenerating }) {
  const canvasRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);

  // Return aspect-ratio tailwind config classes based on the platform preset
  const getAspectClasses = (platform) => {
    if (!platform) return 'aspect-square max-w-[450px]';
    if (platform.includes('1200x1200')) {
      return 'aspect-square max-w-[450px] w-full';
    }
    if (platform.includes('1080x1920')) {
      return 'aspect-[9/16] max-w-[320px] w-full';
    }
    if (platform.includes('1200x627')) {
      return 'aspect-[1.91/1] max-w-[500px] w-full';
    }
    return 'aspect-square max-w-[450px] w-full';
  };

  const handleDownload = async () => {
    if (!canvasRef.current) return;
    setIsDownloading(true);
    try {
      // Small buffer delay to allow high-resolution assets to settle
      await new Promise((resolve) => setTimeout(resolve, 300));
      
      const dataUrl = await toPng(canvasRef.current, {
        cacheBust: true,
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left',
          width: canvasRef.current.offsetWidth + 'px',
          height: canvasRef.current.offsetHeight + 'px'
        }
      });
      
      const link = document.createElement('a');
      link.download = `${adData.brandName.toLowerCase().replace(/\s+/g, '_')}_ad_${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('[Canvas Export Error] Failed to export PNG image:', error);
      alert('Failed to generate PNG image. You can try copying the HTML code instead.');
    } finally {
      setIsDownloading(false);
    }
  };

  const getHtmlSnippet = () => {
    if (!adData) return '';
    return `<!-- AI Ad Creative Generated Template -->
<div style="position: relative; width: 100%; max-width: 500px; aspect-ratio: ${
      adData.platform.includes('1200x1200') ? '1/1' : adData.platform.includes('1080x1920') ? '9/16' : '1.91/1'
    }; font-family: 'Inter', sans-serif; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.3); background-image: url('${adData.imageUrl}'); background-size: cover; background-position: center; display: flex; flex-direction: column; justify-content: space-between; padding: 24px; box-sizing: border-box; color: #ffffff;">
  <!-- Dark overlay for text readability -->
  <div style="position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.7) 100%); z-index: 1;"></div>
  
  <!-- Brand Heading -->
  <div style="position: relative; z-index: 2; font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #a78bfa;">
    \${brandName}
  </div>

  <!-- Ad Copy Body Layer -->
  <div style="position: relative; z-index: 2; margin-top: auto; display: flex; flex-direction: column; gap: 12px;">
    <h1 style="font-family: 'Outfit', sans-serif; font-size: 24px; font-weight: 800; line-height: 1.2; margin: 0; text-shadow: 0 2px 4px rgba(0,0,0,0.5);">
      ${adData.headline}
    </h1>
    <p style="font-size: 14px; line-height: 1.5; color: #e2e8f0; margin: 0; text-shadow: 0 1px 2px rgba(0,0,0,0.4);">
      ${adData.bodyText}
    </p>
    <a href="#" style="align-self: flex-start; display: inline-block; background: #8b5cf6; color: #ffffff; text-decoration: none; padding: 10px 20px; font-weight: 600; font-size: 14px; border-radius: 6px; margin-top: 4px; box-shadow: 0 4px 12px rgba(139,92,246,0.3);">
      ${adData.ctaText}
    </a>
  </div>
</div>`;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(getHtmlSnippet());
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Rendering Loader State
  if (isGenerating) {
    return (
      <div className="w-full flex flex-col items-center justify-center py-20 px-4 rounded-2xl glass-panel min-h-[480px]">
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-brand-500 animate-spin"></div>
          <Sparkles className="absolute inset-0 m-auto text-brand-400 animate-pulse" size={24} />
        </div>
        <p className="text-lg font-semibold text-slate-200">Generating Ad Copy & Visuals...</p>
        <p className="text-sm text-slate-500 mt-2 text-center max-w-[280px]">
          Our AI model is composing high-converting copywriting layouts and matching design graphics.
        </p>
      </div>
    );
  }

  // Rendering Empty State
  if (!adData) {
    return (
      <div className="w-full flex flex-col items-center justify-center py-20 px-6 rounded-2xl border border-dashed border-slate-800 bg-slate-900/10 min-h-[480px]">
        <div className="p-4 rounded-full bg-slate-900 border border-slate-800 mb-4 text-slate-500 shadow-inner">
          <ImageIcon size={36} className="text-slate-600 animate-pulse-slow" />
        </div>
        <h3 className="text-base font-semibold text-slate-300">No Creative Output Yet</h3>
        <p className="text-sm text-slate-500 mt-1.5 text-center max-w-sm">
          Fill in your brand specifications on the left and trigger the AI generation engine to render a visual ad layout.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center space-y-6">
      {/* Aspect Ratio Canvas Wrapper */}
      <div className="w-full flex justify-center">
        <div
          ref={canvasRef}
          className={`relative overflow-hidden rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.6)] border border-slate-800/80 flex flex-col justify-between p-6 md:p-8 select-none transition-all duration-300 ${getAspectClasses(
            adData.platform
          )}`}
          style={{
            backgroundImage: `url(${adData.imageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Readability dark gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/60 z-10 pointer-events-none" />

          {/* Canvas Brand Name Header */}
          <div className="relative z-20 text-brand-400 font-display font-extrabold uppercase tracking-widest text-xs select-none">
            {adData.brandName}
          </div>

          {/* Canvas Copy Overlays */}
          <div className="relative z-20 flex flex-col items-start gap-4 mt-auto">
            <h2 className="font-display font-extrabold text-white leading-tight text-xl md:text-2xl text-shadow-md select-none">
              {adData.headline}
            </h2>
            <p className="text-slate-200 font-sans text-xs md:text-sm leading-relaxed max-w-[95%] select-none">
              {adData.bodyText}
            </p>
            <button
              type="button"
              className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-semibold text-xs rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none pointer-events-none"
            >
              {adData.ctaText}
            </button>
          </div>
        </div>
      </div>

      {/* Canvas Tool Actions */}
      <div className="w-full grid grid-cols-2 gap-3 max-w-[500px]">
        <button
          type="button"
          onClick={handleDownload}
          disabled={isDownloading}
          className="flex items-center justify-center gap-2 py-3 px-4 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-200 hover:text-white font-medium text-sm rounded-xl transition-all duration-200"
        >
          {isDownloading ? (
            <>
              <svg className="animate-spin h-4 w-4 text-brand-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Exporting PNG...</span>
            </>
          ) : (
            <>
              <Download size={16} />
              <span>Download PNG</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setShowCodeModal(true)}
          className="flex items-center justify-center gap-2 py-3 px-4 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-200 hover:text-white font-medium text-sm rounded-xl transition-all duration-200"
        >
          <Code size={16} />
          <span>HTML/CSS Code</span>
        </button>
      </div>

      {/* Code Display Modal Backdrop */}
      {showCodeModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold font-display text-slate-100 mb-2">Embed Ad Snippet</h3>
            <p className="text-xs text-slate-400 mb-4">
              Copy this lightweight inline HTML template to render the generated creative layout on websites or landing pages directly.
            </p>

            <div className="relative bg-slate-950 rounded-lg p-4 border border-slate-850 max-h-[300px] overflow-y-auto font-mono text-xs text-brand-300/90 leading-normal scrollbar-thin">
              <pre className="whitespace-pre-wrap select-all">{getHtmlSnippet()}</pre>
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCodeModal(false)}
                className="py-2.5 px-4 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-slate-100 text-sm font-medium rounded-lg transition-colors duration-150"
              >
                Close
              </button>
              <button
                type="button"
                onClick={copyToClipboard}
                className="flex items-center gap-2 py-2.5 px-5 bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold rounded-lg transition-colors duration-150 shadow-md shadow-brand-500/20"
              >
                {isCopied ? (
                  <>
                    <Check size={16} />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Code size={16} />
                    <span>Copy Code</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
