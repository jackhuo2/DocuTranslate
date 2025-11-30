
import React, { useState, useEffect } from 'react';
import { ExternalApiKeys } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  externalKeys: ExternalApiKeys;
  onSaveExternalKeys: (keys: ExternalApiKeys) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose,
  externalKeys,
  onSaveExternalKeys
}) => {
  const [openaiKey, setOpenaiKey] = useState(externalKeys.openai || '');
  const [anthropicKey, setAnthropicKey] = useState(externalKeys.anthropic || '');
  const [googleKeySet, setGoogleKeySet] = useState(false);

  useEffect(() => {
    // Check if Google Key is set via the environment/helper
    const checkGoogleKey = async () => {
        if (window.aistudio?.hasSelectedApiKey) {
            const hasKey = await window.aistudio.hasSelectedApiKey();
            setGoogleKeySet(hasKey);
        }
    };
    if (isOpen) {
        checkGoogleKey();
        setOpenaiKey(externalKeys.openai || '');
        setAnthropicKey(externalKeys.anthropic || '');
    }
  }, [isOpen, externalKeys]);

  const handleGoogleAuth = async () => {
    if (window.aistudio?.openSelectKey) {
        await window.aistudio.openSelectKey();
        // Re-check after selection
        if (window.aistudio.hasSelectedApiKey) {
            const hasKey = await window.aistudio.hasSelectedApiKey();
            setGoogleKeySet(hasKey);
        }
    }
  };

  const handleSave = () => {
    onSaveExternalKeys({
        openai: openaiKey,
        anthropic: anthropicKey
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg z-10 overflow-hidden transform transition-all">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-indigo-600">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 0 1 0 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.212 1.281c-.09.543-.56.941-1.11.941h-2.592c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.063-.374-.313-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 0 1 0-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.212-1.281Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                </svg>
                API Settings / 接口设置
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
            </button>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            
            {/* Google Section */}
            <div className="space-y-3">
                <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">Google Gemini (Primary)</h4>
                <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                         <div>
                            <p className="text-sm font-medium text-indigo-900">Google Cloud API Key</p>
                            <p className="text-xs text-indigo-700 mt-1">Required for Gemini 2.5/3.0 models.</p>
                         </div>
                         <div className={`px-2 py-1 rounded text-xs font-bold ${googleKeySet ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                             {googleKeySet ? 'CONNECTED' : 'NOT SET'}
                         </div>
                    </div>
                    
                    <button 
                        onClick={handleGoogleAuth}
                        className="w-full mt-2 py-2 px-4 bg-white border border-indigo-200 text-indigo-600 rounded-md text-sm font-medium hover:bg-indigo-50 hover:border-indigo-300 transition-colors flex justify-center items-center gap-2"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.28-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/><path fill="none" d="M0 0h48v48H0z"/></svg>
                         {googleKeySet ? 'Change API Key' : 'Connect Google Account'}
                    </button>
                    <p className="text-[10px] text-slate-500 mt-2">
                        Billed to your Google Cloud Project. <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-indigo-600">Pricing Docs</a>
                    </p>
                </div>
            </div>

            {/* External Section */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
                <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">External Providers (3rd Party)</h4>
                <div className="space-y-3">
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">OpenAI API Key (for GPT-4o)</label>
                        <input 
                            type="password" 
                            placeholder="sk-..." 
                            value={openaiKey}
                            onChange={(e) => setOpenaiKey(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Anthropic API Key (for Claude 3.5)</label>
                        <input 
                            type="password" 
                            placeholder="sk-ant-..." 
                            value={anthropicKey}
                            onChange={(e) => setAnthropicKey(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                        />
                    </div>
                    <p className="text-[10px] text-slate-500 italic">
                        Keys are stored locally in your browser for this session only. We do not transmit them to our servers.
                    </p>
                </div>
            </div>

        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
            <button 
                onClick={handleSave}
                className="px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition-colors"
            >
                Done
            </button>
        </div>
      </div>
    </div>
  );
};
