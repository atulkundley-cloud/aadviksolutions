import React, { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, Check, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { uploadAssetFile } from '../../lib/supabase';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  helperText?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  label = 'Image Asset',
  helperText = 'Upload an image to Supabase Storage or enter an image URL',
}) => {
  const [mode, setMode] = useState<'url' | 'upload'>('url');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (PNG, JPG, WebP, SVG).');
      return;
    }

    // Limit to 5MB
    if (file.size > 5 * 1024 * 1024) {
      setError('Image file must be smaller than 5MB.');
      return;
    }

    setError('');
    setUploading(true);

    try {
      const result = await uploadAssetFile(file);
      if (result.success && result.url) {
        onChange(result.url);
      } else {
        setError(result.error || 'Upload failed');
      }
    } catch (err: any) {
      setError(err.message || 'File upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
          {label}
        </label>
        <div className="flex items-center gap-1 bg-white/[0.04] p-0.5 rounded-lg border border-white/10 text-xs">
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-2.5 py-1 rounded font-medium transition-colors ${
              mode === 'url' ? 'bg-[#FF6B00] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            URL
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2.5 py-1 rounded font-medium transition-colors ${
              mode === 'upload' ? 'bg-[#FF6B00] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Upload
          </button>
        </div>
      </div>

      {mode === 'url' ? (
        <div className="relative">
          <LinkIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://images.unsplash.com/... or /logo.png"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#FF6B00]"
          />
        </div>
      ) : (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-4 border-2 border-dashed border-white/15 hover:border-[#FF6B00]/60 rounded-xl bg-white/[0.02] flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-white transition-all text-xs"
          >
            <Upload className={`w-5 h-5 ${uploading ? 'animate-bounce text-[#FF6B00]' : ''}`} />
            <span>{uploading ? 'Uploading to Supabase Storage...' : 'Click to select image file (Max 5MB)'}</span>
          </button>
        </div>
      )}

      {error && (
        <div className="text-red-400 text-xs flex items-center gap-1.5 mt-1">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Image Preview */}
      {value && (
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.03] border border-white/10 mt-2">
          <div className="w-12 h-12 rounded-lg bg-slate-900 border border-white/10 overflow-hidden shrink-0">
            <img
              src={value}
              alt="Preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/logo.png';
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-white font-medium truncate">{value}</div>
            <div className="text-[10px] text-emerald-400 flex items-center gap-1">
              <Check className="w-3 h-3" />
              <span>Asset connected</span>
            </div>
          </div>
        </div>
      )}

      <p className="text-[11px] text-slate-500">{helperText}</p>
    </div>
  );
};
