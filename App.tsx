import React, { useState, useRef, useEffect } from 'react';
import { processDocument } from './services/geminiService';
import { processDocumentExternal } from './services/externalService';
import { AppStatus, FileData, OcrResult, ModelOption, ModelKey, ExternalApiKeys } from './types';
import { Spinner } from './components/Spinner';
import { ResultCard } from './components/ResultCard';
import { DictionaryTable } from './components/DictionaryTable';
import { SettingsModal } from './components/SettingsModal';

const MODELS: ModelOption[] = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Balanced/均衡)', provider: 'google' },
  { id: 'gemini-3-pro-preview', label: 'Gemini 3 Pro (High IQ/高智商)', provider: 'google' },
  { id: 'gemini-flash-lite-latest', label: 'Gemini Flash Lite (Fastest/极速)', provider: 'google' },
  // External Model Placeholders
  { id: 'external-gpt-4o', label: 'GPT-4o (External/外部接口)', provider: 'external' },
  { id: 'external-claude-3-5-sonnet', label: 'Claude 3.5 Sonnet (External/外部接口)', provider: 'external' },
];

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [fileData, setFileData] = useState<FileData | null>(null);
  const [results, setResults] = useState<OcrResult[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<ModelKey>('gemini-2.5-flash');
  const [isCompareMode, setIsCompareMode] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [externalKeys, setExternalKeys] = useState<ExternalApiKeys>({});
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
      // Prompt for Google Key on first load if not set
      const checkKey = async () => {
          if (window.aistudio?.hasSelectedApiKey) {
              const hasKey = await window.aistudio.hasSelectedApiKey();
              if (!hasKey) {
                 // Optional: Auto-open selector or just let user click settings
                 // window.aistudio.openSelectKey(); 
              }
          }
      };
      checkKey();
  }, []);

  const resetState = () => {
    setFileData(null);
    setResults([]);
    setErrorMsg(null);
    setStatus(AppStatus.IDLE);
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const isImage = file.type.startsWith('image/');
      const isPdf = file.type === 'application/pdf';
      
      if (!isImage && !isPdf) {
        setErrorMsg("Please upload a valid image or PDF file / 请上传有效的图片或PDF文件");
        return;
      }

      setErrorMsg(null);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64Data = result.split(',')[1];
        
        setFileData({
          file,
          previewUrl: result,
          base64: base64Data,
          mimeType: file.type
        });
        setStatus(AppStatus.IDLE);
        setResults([]);
      };
      reader.readAsDataURL(file);
    }
  };

  // Helper to route request to correct service
  const callModelService = (base64: string, mime: string, model: ModelOption): Promise<OcrResult> => {
      if (model.provider === 'external') {
          return processDocumentExternal(base64, mime, model.id, model.label, externalKeys);
      } else {
          return processDocument(base64, mime, model.id, model.label);
      }
  };

  const handleProcess = async () => {
    if (!fileData) return;

    // Basic check before starting
    if (MODELS.find(m => m.id === selectedModel)?.provider === 'external') {
        if (selectedModel === 'external-gpt-4o' && !externalKeys.openai) {
            setErrorMsg("Please set OpenAI API Key in Settings first.");
            setIsSettingsOpen(true);
            return;
        }
        if (selectedModel === 'external-claude-3-5-sonnet' && !externalKeys.anthropic) {
            setErrorMsg("Please set Anthropic API Key in Settings first.");
            setIsSettingsOpen(true);
            return;
        }
    }

    setStatus(AppStatus.PROCESSING);
    setErrorMsg(null);
    setResults([]);

    try {
      if (isCompareMode) {
        // Run all Google models in parallel + 1 External example for demo
        const activeModels = MODELS.filter(m => m.provider === 'google');
        
        const promises = activeModels.map(model => 
          callModelService(fileData.base64, fileData.mimeType, model)
        );
        const results = await Promise.all(promises);
        setResults(results);
      } else {
        // Run single selected model
        const modelInfo = MODELS.find(m => m.id === selectedModel)!;
        const result = await callModelService(fileData.base64, fileData.mimeType, modelInfo);
        setResults([result]);
      }
      
      setStatus(AppStatus.SUCCESS);
    } catch (error) {
      console.error(error);
      setStatus(AppStatus.ERROR);
      setErrorMsg(error instanceof Error ? error.message : "An error occurred during processing.");
    }
  };

  // Select the best source for the dictionary. 
  // If in compare mode, prefer Gemini 3 Pro, otherwise first available.
  const getDictionaryTerms = () => {
    if (results.length === 0) return [];
    if (isCompareMode) {
      const proResult = results.find(r => r.modelName.includes('Gemini 3 Pro'));
      return proResult ? proResult.specialTerms : results[0].specialTerms;
    }
    return results[0].specialTerms;
  };

  const isPdf = fileData?.mimeType === 'application/pdf';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-20 font-sans">
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        externalKeys={externalKeys}
        onSaveExternalKeys={setExternalKeys}
      />

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-sm">
              AI
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg font-bold leading-none bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-800">
                DocuTranslate
              </h1>
              <span className="text-xs text-slate-500 font-medium tracking-wide">智能文档翻译</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-sm text-slate-500 hidden md:block">
                Powered by Google Gemini
             </div>
             <button 
                onClick={() => setIsSettingsOpen(true)}
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
                title="API Settings / 设置"
             >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 0 1 0 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.212 1.281c-.09.543-.56.941-1.11.941h-2.592c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.063-.374-.313-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 0 1 0-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.212-1.281Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                </svg>
             </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Intro / Hero */}
        <div className="text-center max-w-3xl mx-auto mb-6">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl mb-3 tracking-tight">
            Analysis & Translation <br/>
            <span className="text-2xl sm:text-3xl font-semibold text-slate-600 mt-2 block">智能 OCR 与 语言学分析</span>
          </h2>
          <p className="text-base text-slate-600 mt-4">
            Upload a document (Image or PDF) to extract text and translate it. <br className="hidden sm:block"/>
            Support for <span className="text-indigo-600 font-medium">Bilingual Verification (双语验证)</span> and <span className="text-indigo-600 font-medium">Multi-Model Comparison (多模型对比)</span>.
          </p>
        </div>

        {/* Control Center */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            
            {/* Upload Area */}
            <div className="w-full">
                <label className="block text-sm font-bold text-slate-700 mb-2 flex justify-between">
                    <span>Upload Document / 上传文档</span>
                </label>
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`
                        relative group cursor-pointer border-2 border-dashed rounded-xl p-4 transition-all duration-200 flex flex-col items-center justify-center text-center
                        ${fileData ? 'border-indigo-300 bg-indigo-50/30 h-auto min-h-[16rem]' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50 h-64'}
                    `}
                >
                    <input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={handleFileChange} 
                        accept="image/*,application/pdf" 
                        className="hidden" 
                    />
                    
                    {fileData ? (
                        <div className="relative w-full h-full flex flex-col items-center justify-center min-h-[14rem]">
                            {isPdf ? (
                                <object 
                                  data={fileData.previewUrl} 
                                  type="application/pdf" 
                                  className="w-full h-96 rounded shadow-sm"
                                >
                                  <div className="flex flex-col items-center justify-center h-full text-slate-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 mb-2">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                    </svg>
                                    <p>PDF Document Selected</p>
                                    <p className="text-xs">{fileData.file.name}</p>
                                  </div>
                                </object>
                            ) : (
                                <img 
                                    src={fileData.previewUrl} 
                                    alt="Preview" 
                                    className="max-h-80 max-w-full object-contain rounded shadow-sm" 
                                />
                            )}
                            
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-white font-medium bg-black/60 px-3 py-1 rounded-full text-xs backdrop-blur shadow-sm">Change / 更换</span>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v8m-1.5-1.5h.008v.008h-.008v-.008ZM12 3a9 9 0 0 0-9 9v12a9 9 0 0 0 9 9h9a9 9 0 0 0 9-9V12a9 9 0 0 0-9-9Z" />
                                </svg>
                            </div>
                            <p className="text-slate-900 font-medium">Click to upload / 点击上传</p>
                            <p className="text-slate-500 text-xs mt-1">PNG, JPG, PDF</p>
                        </>
                    )}
                </div>
            </div>

            {/* Settings Area */}
            <div className="flex flex-col justify-between">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-3">Model Selection / 模型选择</label>
                  
                  {/* Mode Toggle */}
                  <div className="flex items-center gap-4 mb-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="radio" 
                            name="mode" 
                            checked={!isCompareMode} 
                            onChange={() => setIsCompareMode(false)}
                            className="w-4 h-4 text-indigo-600 border-slate-300 focus:ring-indigo-500"
                          />
                          <span className="text-sm text-slate-700">Single Model (单模型)</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="radio" 
                            name="mode" 
                            checked={isCompareMode} 
                            onChange={() => setIsCompareMode(true)}
                            className="w-4 h-4 text-indigo-600 border-slate-300 focus:ring-indigo-500"
                          />
                          <span className="text-sm text-slate-700 font-medium text-indigo-700">Compare All (全模型对比)</span>
                      </label>
                  </div>

                  {/* Dropdown for Single Mode */}
                  {!isCompareMode && (
                     <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
                        {MODELS.map(model => (
                          <label 
                            key={model.id} 
                            className={`
                              flex items-center p-3 rounded-lg border cursor-pointer transition-all
                              ${selectedModel === model.id 
                                ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' 
                                : 'border-slate-200 hover:bg-slate-50'
                              }
                            `}
                          >
                            <input 
                              type="radio" 
                              name="model"
                              value={model.id}
                              checked={selectedModel === model.id}
                              onChange={() => setSelectedModel(model.id)}
                              className="w-4 h-4 text-indigo-600 border-slate-300 focus:ring-indigo-500 mr-3"
                            />
                            <div className="flex flex-col">
                                <span className="text-sm font-medium text-slate-700">{model.label}</span>
                                {model.provider === 'external' && (
                                    <span className="text-[10px] text-amber-600 font-semibold bg-amber-50 inline-block px-1 rounded w-fit mt-0.5">3rd Party API / 第三方接口</span>
                                )}
                            </div>
                          </label>
                        ))}
                     </div>
                  )}

                  {isCompareMode && (
                    <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-lg text-sm text-indigo-800">
                       <p className="flex items-center gap-2 font-medium">
                         <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                         </svg>
                         Running 3 models simultaneously
                       </p>
                       <p className="mt-1 opacity-80 pl-7">Comparison of Literal and Free translations.</p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 mt-6">
                    {fileData && (
                        <button 
                            onClick={resetState}
                            className="px-4 py-2 text-slate-600 font-medium hover:text-slate-800 transition-colors text-sm"
                            disabled={status === AppStatus.PROCESSING}
                        >
                            Reset / 重置
                        </button>
                    )}
                    <button 
                        onClick={handleProcess}
                        disabled={!fileData || status === AppStatus.PROCESSING}
                        className={`
                            px-6 py-2.5 rounded-lg font-semibold shadow-sm flex items-center gap-2 transition-all text-sm
                            ${!fileData || status === AppStatus.PROCESSING
                                ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                                : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-md hover:from-blue-700 hover:to-indigo-700'
                            }
                        `}
                    >
                        {status === AppStatus.PROCESSING ? (
                            <>Processing / 处理中...</>
                        ) : (
                            <>
                                <span>Analyze & Translate / 分析翻译</span>
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                                </svg>
                            </>
                        )}
                    </button>
                </div>
            </div>

          </div>
          
          {errorMsg && (
              <div className="mt-6 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 flex items-center gap-2 animate-[pulse_0.5s_ease-out]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errorMsg}
              </div>
          )}
        </section>

        {/* Loading Indicator */}
        {status === AppStatus.PROCESSING && (
           <div className="py-20 text-center">
              <Spinner />
              <p className="mt-4 text-slate-500 font-medium animate-pulse">
                {isCompareMode ? 'Running 3 AI Models in parallel...' : 'Generating Literal & Free translations...'}
                <br/>
                <span className="text-xs text-slate-400">Please wait / 请稍候</span>
              </p>
           </div>
        )}

        {/* Results Section */}
        {(status === AppStatus.SUCCESS && results.length > 0) && (
          <div className="space-y-12 animate-[fadeIn_0.5s_ease-out]">
            
            {/* If Single Mode, Show 3 Cards: Original, Literal, Free */}
            {!isCompareMode && (
              <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Card 1: Original */}
                  <ResultCard 
                      title="Original Text / 原文" 
                      content={results[0].originalText} 
                      languageLabel={`Source (${results[0].modelName})`}
                      isEmpty={!results[0].originalText}
                      specialTerms={results[0].specialTerms}
                      highlightKey="term"
                  />
                  
                  {/* Card 2: Literal */}
                  <ResultCard 
                      title="Literal Translation / 字面翻译" 
                      content={results[0].literalTranslation} 
                      languageLabel="Direct Chinese"
                      isEmpty={!results[0].literalTranslation}
                      // Usually we don't highlight literal translation as much because idioms are translated literally (wrongly) 
                      // or we can try.
                      specialTerms={[]} 
                  />

                  {/* Card 3: Free */}
                  <ResultCard 
                      title="Free Translation / 意译" 
                      content={results[0].freeTranslation} 
                      languageLabel="Idiomatic Chinese"
                      isEmpty={!results[0].freeTranslation}
                      specialTerms={results[0].specialTerms}
                      highlightKey="translatedTerm"
                  />
              </section>
            )}

            {/* If Compare Mode, Show 3 Columns, each containing both Literal and Free */}
            {isCompareMode && (
              <section className="space-y-6">
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-indigo-600">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z" />
                  </svg>
                  Model Comparison / 模型对比
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {results.map((res, idx) => (
                    <ResultCard 
                      key={idx}
                      title={`${res.modelName}`}
                      content={res.freeTranslation} // Main content is Free Translation
                      languageLabel="Comparison"
                      isEmpty={!res.freeTranslation}
                      specialTerms={res.specialTerms}
                      highlightKey="translatedTerm"
                      // Pass Literal as secondary content
                      secondaryTitle="Literal / 字面"
                      secondaryContent={res.literalTranslation}
                    />
                  ))}
                </div>
                {/* Show one Original Text Card below for reference */}
                <div className="mt-8 max-w-3xl mx-auto opacity-75 hover:opacity-100 transition-opacity">
                   <div className="text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wide text-center">Extracted Source Text (Common) / 提取的原文</div>
                   <div className="bg-slate-100 p-4 rounded-lg text-slate-700 text-sm whitespace-pre-wrap border border-slate-200">
                      {results[0].originalText}
                   </div>
                </div>
              </section>
            )}

            {/* Dictionary Table (Always shown if results exist) */}
            <DictionaryTable terms={getDictionaryTerms()} />

          </div>
        )}

      </main>
    </div>
  );
};

export default App;