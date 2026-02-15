
import React, { useState, useRef } from 'react';
import { Camera, Send, Sparkles, User, Info, Loader2, Image as ImageIcon } from 'lucide-react';
import { getHaircutAdvice } from '../services/geminiService';

const AIStylist: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getAdvice = async () => {
    if (!prompt && !image) return;
    setLoading(true);
    try {
      const base64Data = image ? image.split(',')[1] : undefined;
      const result = await getHaircutAdvice(prompt || "What would look good on me?", base64Data);
      setResponse(result || "I couldn't generate advice right now. Please try again.");
    } catch (error) {
      console.error(error);
      setResponse("There was an error connecting to the AI. Please check your API key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 transition-colors duration-300">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-serif mb-4 flex items-center justify-center gap-3 dark:text-white">
          <Sparkles className="text-amber-500 h-8 w-8" /> 
          AI Virtual Stylist
        </h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
          Not sure what look to go for? Upload a selfie or describe your preferences, and our Gemini-powered stylist will recommend the perfect cut.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">Upload your selfie (Optional)</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`relative h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all ${
                  image ? 'border-amber-500' : 'border-gray-200 dark:border-gray-600 hover:border-amber-400 dark:hover:border-amber-500'
                }`}
              >
                {image ? (
                  <>
                    <img src={image} alt="Selfie" className="absolute inset-0 w-full h-full object-cover rounded-2xl" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity rounded-2xl">
                      <p className="text-white font-medium">Click to Change</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-full mb-3">
                      <Camera className="h-8 w-8 text-amber-600 dark:text-amber-500" />
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Click to upload photo</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">JPEG or PNG</p>
                  </>
                )}
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*"
              />
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tell us about your hair goals</label>
              <textarea
                placeholder="Ex: I have a round face and want something low maintenance but trendy..."
                className="w-full p-4 bg-white dark:bg-gray-900 border-2 border-gray-100 dark:border-gray-700 rounded-xl focus:border-amber-600 dark:focus:border-amber-500 focus:outline-none min-h-[120px] dark:text-white transition-all"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              <button
                onClick={getAdvice}
                disabled={loading || (!prompt && !image)}
                className="w-full bg-black dark:bg-amber-600 text-white py-4 rounded-xl font-bold hover:bg-amber-600 dark:hover:bg-amber-700 disabled:opacity-30 flex items-center justify-center gap-2 transition-all"
              >
                {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <Send className="h-5 w-5" />}
                Get AI Recommendations
              </button>
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-900/10 rounded-2xl p-6 flex gap-4 border border-amber-100 dark:border-amber-900/30">
            <Info className="h-6 w-6 text-amber-600 dark:text-amber-500 shrink-0" />
            <div className="text-sm text-amber-900 dark:text-amber-100">
              <p className="font-bold mb-1">How it works</p>
              <p className="opacity-80 dark:opacity-70">We use Google's advanced Gemini models to analyze your facial features and suggest styles that will naturally enhance your look.</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 border border-gray-100 dark:border-gray-700 shadow-sm min-h-[500px]">
          <h3 className="text-xl font-serif mb-6 pb-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2 dark:text-white">
            <User className="h-5 w-5 text-amber-600 dark:text-amber-500" /> Stylist Recommendations
          </h3>
          
          {!response && !loading && (
            <div className="h-[400px] flex flex-col items-center justify-center text-center text-gray-400 dark:text-gray-500">
              <Sparkles className="h-12 w-12 mb-4 opacity-20" />
              <p>Submit your details to receive personalized styling advice.</p>
            </div>
          )}

          {loading && (
            <div className="h-[400px] flex flex-col items-center justify-center">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-amber-100 dark:border-amber-900/30 border-t-amber-600 dark:border-t-amber-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="h-6 w-6 text-amber-600 dark:text-amber-500" />
                </div>
              </div>
              <p className="mt-4 text-gray-500 dark:text-gray-400 animate-pulse">Our AI is analyzing your style...</p>
            </div>
          )}

          {response && !loading && (
            <div className="prose prose-amber dark:prose-invert max-w-none animate-in fade-in slide-in-from-right-4">
              <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                {response}
              </div>
              <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
                <button 
                  onClick={() => window.location.hash = '#booking'}
                  className="text-amber-600 dark:text-amber-500 font-bold flex items-center gap-2 hover:gap-3 transition-all"
                >
                  Book this look now <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIStylist;
