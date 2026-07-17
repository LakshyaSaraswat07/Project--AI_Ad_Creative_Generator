import React, { useState } from 'react';
import { Sparkles, HelpCircle, Layers, MessageSquare, Target, ShoppingBag } from 'lucide-react';

const PLATFORM_PRESETS = [
  { id: 'Facebook Feed 1200x1200', label: 'Facebook Feed (Square 1:1)', size: '1200 x 1200' },
  { id: 'Instagram Story 1080x1920', label: 'Instagram Story (Vertical 9:16)', size: '1080 x 1920' },
  { id: 'LinkedIn Banner 1200x627', label: 'LinkedIn Banner (Landscape 1.91:1)', size: '1200 x 627' }
];

const CAMPAIGN_TONES = [
  { id: 'Professional', label: 'Professional', description: 'Credible, polished, and structured.' },
  { id: 'Playful', label: 'Playful', description: 'Fun, bright, and highly conversational.' },
  { id: 'Bold', label: 'Bold', description: 'Edgy, direct, and high-impact.' },
  { id: 'Urgent', label: 'Urgent', description: 'Time-sensitive with high FOMO.' }
];

export default function AdForm({ onSubmit, isGeneratingCreative }) {
  const [formData, setFormData] = useState({
    brandName: '',
    description: '',
    targetAudience: '',
    platform: PLATFORM_PRESETS[0].id,
    tone: CAMPAIGN_TONES[0].id
  });

  const [activePreset, setActivePreset] = useState(PLATFORM_PRESETS[0].id);
  const [activeTone, setActiveTone] = useState(CAMPAIGN_TONES[0].id);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const selectPlatform = (id) => {
    setActivePreset(id);
    setFormData((prev) => ({ ...prev, platform: id }));
  };

  const selectTone = (id) => {
    setActiveTone(id);
    setFormData((prev) => ({ ...prev, tone: id }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.brandName.trim() || !formData.description.trim() || !formData.targetAudience.trim()) {
      return;
    }
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      <div className="space-y-4">
        {/* Brand Name Input */}
        <div>
          <label htmlFor="brandName" className="form-label flex items-center gap-1.5">
            <ShoppingBag size={14} className="text-brand-400" />
            Brand Name
          </label>
          <input
            type="text"
            id="brandName"
            name="brandName"
            required
            disabled={isGeneratingCreative}
            placeholder="e.g. Acme Tech, Solas Skin"
            value={formData.brandName}
            onChange={handleInputChange}
            className="form-input"
          />
        </div>

        {/* Product / Service Description */}
        <div>
          <label htmlFor="description" className="form-label flex items-center gap-1.5">
            <Layers size={14} className="text-brand-400" />
            Product / Service Description
          </label>
          <textarea
            id="description"
            name="description"
            required
            rows={3}
            disabled={isGeneratingCreative}
            placeholder="Describe what you are selling, its core features, and value proposition..."
            value={formData.description}
            onChange={handleInputChange}
            className="form-input resize-none"
          />
        </div>

        {/* Target Audience */}
        <div>
          <label htmlFor="targetAudience" className="form-label flex items-center gap-1.5">
            <Target size={14} className="text-brand-400" />
            Target Audience
          </label>
          <input
            type="text"
            id="targetAudience"
            name="targetAudience"
            required
            disabled={isGeneratingCreative}
            placeholder="e.g. Remote developers, Busy working mothers, Gen Z athletes"
            value={formData.targetAudience}
            onChange={handleInputChange}
            className="form-input"
          />
        </div>

        {/* Platform Aspect Presets */}
        <div>
          <label className="form-label flex items-center gap-1.5">
            <Layers size={14} className="text-brand-400" />
            Platform & Aspect Ratio
          </label>
          <div className="grid grid-cols-1 gap-2.5">
            {PLATFORM_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={isGeneratingCreative}
                onClick={() => selectPlatform(preset.id)}
                className={`flex items-center justify-between px-4 py-3 rounded-lg border text-left transition-all duration-200 ${
                  activePreset === preset.id
                    ? 'bg-brand-500/10 border-brand-500 text-brand-300 ring-1 ring-brand-500/30'
                    : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900/80'
                }`}
              >
                <div className="font-medium text-sm">{preset.label}</div>
                <div className="text-xs text-slate-500 bg-slate-950 px-2 py-0.5 rounded-full border border-slate-850">
                  {preset.size}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Campaign Tone Matrix */}
        <div>
          <label className="form-label flex items-center gap-1.5">
            <MessageSquare size={14} className="text-brand-400" />
            Campaign Tone Matrix
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {CAMPAIGN_TONES.map((toneItem) => (
              <button
                key={toneItem.id}
                type="button"
                disabled={isGeneratingCreative}
                onClick={() => selectTone(toneItem.id)}
                className={`flex flex-col items-start p-3 rounded-lg border text-left transition-all duration-200 ${
                  activeTone === toneItem.id
                    ? 'bg-brand-500/10 border-brand-500 text-brand-300 ring-1 ring-brand-500/30'
                    : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900/80'
                }`}
              >
                <span className="font-semibold text-sm mb-0.5 text-slate-200">{toneItem.label}</span>
                <span className="text-xxs text-slate-500 leading-tight">{toneItem.description}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Action Submit Button */}
      <button
        type="submit"
        disabled={isGeneratingCreative}
        className={`w-full relative overflow-hidden group flex items-center justify-center gap-2 py-4 px-6 rounded-xl font-semibold tracking-wide text-white transition-all duration-300 ${
          isGeneratingCreative
            ? 'bg-slate-800 cursor-not-allowed border border-slate-700'
            : 'bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_30px_rgba(139,92,246,0.5)] transform hover:-translate-y-0.5'
        }`}
      >
        {isGeneratingCreative ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-brand-400" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span className="animate-pulse">Synthesizing Creative Engine...</span>
          </>
        ) : (
          <>
            <Sparkles size={18} className="text-brand-200 animate-pulse-slow" />
            <span>Generate AI Creative</span>
          </>
        )}
      </button>
    </form>
  );
}
