import React, { useState, useEffect } from 'react';
import { X, Download, Wand2, Maximize, Loader2, Sparkles, Check } from 'lucide-react';
import { ImageItem } from '../types';
import { editImageWithGemini, blobToBase64 } from '../services/geminiService';

interface ImageModalProps {
  image: ImageItem | null;
  onClose: () => void;
}

export const ImageModal: React.FC<ImageModalProps> = ({ image, onClose }) => {
  const [activeTab, setActiveTab] = useState<'details' | 'ai'>('details');
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!image) {
      setGeneratedImage(null);
      setPrompt('');
      setActiveTab('details');
      setError(null);
    }
  }, [image]);

  if (!image) return null;

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (e) {
      console.error('Download failed', e);
    }
  };

  const handleAIAction = async (mode: 'edit' | 'expand') => {
    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }
    setIsProcessing(true);
    setError(null);

    try {
      // 1. Fetch current image as blob
      const currentImageUrl = generatedImage ? `data:image/jpeg;base64,${generatedImage}` : image.url;
      const response = await fetch(currentImageUrl);
      const blob = await response.blob();
      const base64 = await blobToBase64(blob);

      // 2. Call Gemini
      const resultBase64 = await editImageWithGemini(base64, prompt, mode);

      if (resultBase64) {
        setGeneratedImage(resultBase64);
      } else {
        setError("AI could not generate an image. Please try a different prompt.");
      }
    } catch (err) {
      setError("An error occurred during AI processing.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row shadow-2xl animate-fade-in-up">
        
        {/* Image Section */}
        <div className="flex-1 bg-neutral-100 relative flex items-center justify-center min-h-[400px] md:min-h-full p-6">
          <img 
            src={generatedImage ? `data:image/jpeg;base64,${generatedImage}` : image.url} 
            alt={image.title} 
            className="max-w-full max-h-[80vh] object-contain shadow-lg rounded-lg transition-all duration-300"
          />
          {isProcessing && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-[2px] z-10 rounded-lg">
              <div className="flex flex-col items-center p-6 bg-white rounded-xl shadow-xl">
                <Loader2 className="w-10 h-10 text-primary animate-spin mb-3" />
                <p className="text-sm font-medium text-neutral-600">Gemini is thinking...</p>
              </div>
            </div>
          )}
           <button 
            onClick={onClose}
            className="absolute top-4 left-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Sidebar Controls */}
        <div className="w-full md:w-96 bg-white flex flex-col border-l border-neutral-200">
          
          {/* Header */}
          <div className="p-6 border-b border-neutral-100 flex justify-between items-center">
            <h2 className="text-xl font-bold text-neutral-800">Details</h2>
            <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded-full text-neutral-500 hidden md:block">
              <X size={20} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex p-2 gap-2 border-b border-neutral-100">
            <button 
              onClick={() => setActiveTab('details')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'details' ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
            >
              Info
            </button>
            <button 
              onClick={() => setActiveTab('ai')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'ai' ? 'bg-primary/10 text-primary' : 'text-neutral-500 hover:text-neutral-700'}`}
            >
              <Sparkles size={16} />
              AI Tools
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'details' ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-neutral-900 mb-2">{image.title}</h3>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="px-3 py-1 bg-neutral-100 text-neutral-600 text-xs rounded-full uppercase tracking-wider font-semibold">{image.category}</span>
                    <span className="px-3 py-1 bg-neutral-100 text-neutral-600 text-xs rounded-full uppercase tracking-wider font-semibold">{image.subcategory}</span>
                  </div>
                  <p className="text-neutral-500 text-sm leading-relaxed">
                    A high-quality image captured capturing the essence of {image.subcategory.toLowerCase()} in a {image.category.toLowerCase()} setting. Perfect for creative projects.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm text-neutral-600">
                  <div className="p-3 bg-neutral-50 rounded-lg">
                    <span className="block text-xs text-neutral-400 mb-1">Resolution</span>
                    {image.width} x {image.height}
                  </div>
                  <div className="p-3 bg-neutral-50 rounded-lg">
                    <span className="block text-xs text-neutral-400 mb-1">Likes</span>
                    {image.likes.toLocaleString()}
                  </div>
                </div>

                <button 
                  onClick={() => handleDownload(generatedImage ? `data:image/jpeg;base64,${generatedImage}` : image.url, `petlens-${image.id}.jpg`)}
                  className="w-full py-4 bg-neutral-900 hover:bg-black text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                >
                  <Download size={20} />
                  Download Image
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                 <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <h4 className="text-blue-800 font-semibold text-sm mb-1 flex items-center gap-2">
                        <Sparkles size={14} />
                        AI Powered
                    </h4>
                    <p className="text-blue-600 text-xs">
                        Use Gemini 2.5 to edit or expand this image. Describe what you want to change.
                    </p>
                 </div>

                 <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">Instructions</label>
                    <textarea 
                        className="w-full p-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm min-h-[100px] resize-none"
                        placeholder="e.g. 'Add a red bow tie', 'Make the background a snowy forest', 'Expand the view to show the garden'"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                    ></textarea>
                 </div>

                 <div className="grid grid-cols-1 gap-3">
                    <button 
                        onClick={() => handleAIAction('edit')}
                        disabled={isProcessing}
                        className="w-full py-3 bg-white border border-neutral-200 hover:border-primary hover:text-primary text-neutral-700 rounded-xl font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                        <Wand2 size={18} />
                        AI Edit
                    </button>
                    <button 
                        onClick={() => handleAIAction('expand')}
                        disabled={isProcessing}
                        className="w-full py-3 bg-white border border-neutral-200 hover:border-purple-500 hover:text-purple-600 text-neutral-700 rounded-xl font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                        <Maximize size={18} />
                        AI Expand (Outpaint)
                    </button>
                 </div>

                 {error && (
                    <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg border border-red-100">
                        {error}
                    </div>
                 )}
                 
                 {generatedImage && (
                     <div className="p-3 bg-green-50 text-green-700 text-xs rounded-lg border border-green-100 flex items-center gap-2">
                         <Check size={14} />
                         Image processed successfully.
                     </div>
                 )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
