
import React, { useState } from 'react';
import { SpecialTerm, TermType } from '../types';

interface ResultCardProps {
  title: string;
  content: string;
  languageLabel: string;
  isEmpty?: boolean;
  specialTerms?: SpecialTerm[];
  highlightKey?: keyof Pick<SpecialTerm, 'term' | 'translatedTerm'>;
  
  // New optional props for secondary content (e.g. Literal translation)
  secondaryTitle?: string;
  secondaryContent?: string;
}

// Color mapping for different term types
const getTypeStyles = (type: TermType) => {
  switch (type) {
    case 'slang': return 'bg-pink-100 text-pink-800 border-b-2 border-pink-300';
    case 'old_english': return 'bg-purple-100 text-purple-800 border-b-2 border-purple-300';
    case 'idiom': return 'bg-amber-100 text-amber-800 border-b-2 border-amber-300';
    case 'proverb': return 'bg-emerald-100 text-emerald-800 border-b-2 border-emerald-300';
    case 'phrasal_verb': return 'bg-cyan-100 text-cyan-800 border-b-2 border-cyan-300';
    case 'cultural_ref': return 'bg-orange-100 text-orange-800 border-b-2 border-orange-300';
    case 'euphemism': return 'bg-rose-100 text-rose-800 border-b-2 border-rose-300';
    case 'jargon': return 'bg-gray-200 text-gray-800 border-b-2 border-gray-400';
    default: return 'bg-blue-100 text-blue-800 border-b-2 border-blue-300';
  }
};

const getTypeLabel = (type: TermType) => {
  switch (type) {
    case 'slang': return '俚语';
    case 'old_english': return '古英语';
    case 'idiom': return '成语';
    case 'proverb': return '谚语';
    case 'phrasal_verb': return '动词短语';
    case 'cultural_ref': return '文化典故';
    case 'euphemism': return '委婉语';
    case 'jargon': return '专业术语';
    default: return '特殊表达';
  }
};

export const ResultCard: React.FC<ResultCardProps> = ({ 
  title, 
  content, 
  languageLabel, 
  isEmpty = false, 
  specialTerms = [], 
  highlightKey = 'term',
  secondaryTitle,
  secondaryContent
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTermId, setActiveTermId] = useState<number | null>(null);

  const handleCopy = async () => {
    // Copy both primary and secondary content if present
    const textToCopy = secondaryContent 
      ? `${secondaryTitle || 'Secondary'}:\n${secondaryContent}\n\n${title}:\n${content}` 
      : content;

    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  // Helper function to render text with highlights
  const renderHighlightedContent = () => {
    if (!specialTerms || specialTerms.length === 0) {
      return <div className="whitespace-pre-wrap">{content}</div>;
    }

    const validTerms = specialTerms
        .map((term, index) => ({ ...term, originalIndex: index }))
        .filter(t => t[highlightKey] && t[highlightKey].trim() !== '');

    const sortedTerms = [...validTerms].sort((a, b) => {
        const valA = a[highlightKey];
        const valB = b[highlightKey];
        return valB.length - valA.length;
    });
    
    if (sortedTerms.length === 0) {
        return <div className="whitespace-pre-wrap">{content}</div>;
    }

    const patternString = sortedTerms
        .map(t => t[highlightKey].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .join('|');
    
    const pattern = new RegExp(`(${patternString})`, 'gi');
    const parts = content.split(pattern);

    return (
      <div className="whitespace-pre-wrap leading-relaxed">
        {parts.map((part, index) => {
          const matchedTerm = sortedTerms.find(t => t[highlightKey].toLowerCase() === part.toLowerCase());

          if (matchedTerm) {
            const isHovered = activeTermId === matchedTerm.originalIndex;
            return (
              <span
                key={index}
                className={`
                  rounded px-1 cursor-pointer transition-all duration-200 relative
                  ${getTypeStyles(matchedTerm.type)}
                  ${isHovered ? 'ring-2 ring-offset-1 ring-indigo-400 z-10' : ''}
                `}
                onMouseEnter={() => setActiveTermId(matchedTerm.originalIndex)}
                onMouseLeave={() => setActiveTermId(null)}
                title={`${getTypeLabel(matchedTerm.type)}: ${matchedTerm.explanation}`}
              >
                {part}
              </span>
            );
          }
          return <span key={index}>{part}</span>;
        })}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full transition-all hover:shadow-md relative">
      <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isEmpty ? 'bg-slate-300' : 'bg-green-500'}`}></span>
            <h3 className="font-semibold text-slate-700">{title}</h3>
        </div>
        <span className="text-xs font-medium px-2 py-1 bg-white border border-slate-200 rounded text-slate-500">
          {languageLabel}
        </span>
      </div>
      
      <div className="flex flex-col flex-grow min-h-[400px]">
        
        {/* Secondary Content Section (Optional) - Placed above main content for Literal Translation context */}
        {secondaryContent && !isEmpty && (
          <div className="bg-slate-50/50 border-b border-slate-100 p-4">
             {secondaryTitle && (
               <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                  {secondaryTitle}
               </div>
             )}
             <div className="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed font-mono bg-white p-3 rounded border border-slate-100">
                {secondaryContent}
             </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="p-5 flex-grow bg-white relative group overflow-auto custom-scrollbar">
          {secondaryContent && !isEmpty && (
             <div className="text-xs font-bold text-indigo-600 uppercase tracking-wide mb-2">
                {title} (Main Result)
             </div>
          )}

          {isEmpty ? (
             <div className="h-full flex flex-col items-center justify-center text-slate-400 min-h-[200px]">
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 mb-2 opacity-50">
                   <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                 </svg>
                 <p className="text-sm">No extracted text available yet.</p>
             </div>
          ) : (
             <div className="text-slate-700 text-base h-full">
                {renderHighlightedContent()}
             </div>
          )}
          
          {!isEmpty && (
              <button
                  onClick={handleCopy}
                  className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur border border-slate-200 rounded-lg shadow-sm hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 z-30"
                  title="Copy to clipboard"
              >
                  {copied ? (
                      <span className="flex items-center gap-1 text-xs font-semibold text-green-600">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                          </svg>
                          Copied
                      </span>
                  ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
                      </svg>
                  )}
              </button>
          )}
        </div>

        {/* Annotations List (The "Marked Aside" section) */}
        {!isEmpty && specialTerms && specialTerms.length > 0 && (
          <div className="bg-slate-50 border-t border-slate-200 p-4 text-sm max-h-[300px] overflow-y-auto custom-scrollbar">
            <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2 sticky top-0 bg-slate-50 pb-2 border-b border-slate-100">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-indigo-500">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
               </svg>
               Linguistic Annotations (语言标注)
            </h4>
            <div className="space-y-3">
              {specialTerms.map((term, idx) => (
                <div 
                    key={idx} 
                    className={`
                        p-3 rounded-lg border flex flex-col gap-1 transition-colors
                        ${activeTermId === idx ? 'bg-white border-indigo-300 shadow-sm' : 'bg-white/50 border-slate-200 hover:bg-white'}
                    `}
                    onMouseEnter={() => setActiveTermId(idx)}
                    onMouseLeave={() => setActiveTermId(null)}
                >
                  <div className="flex items-baseline justify-between">
                    <div className="flex flex-col">
                        <span className="font-bold text-slate-800">
                            {highlightKey === 'term' ? term.term : (term.translatedTerm || term.term)}
                        </span>
                        {/* Show the 'other' language term in small text below */}
                        <span className="text-xs text-slate-400 font-normal">
                             {highlightKey === 'term' ? (term.translatedTerm || 'Translation') : term.term}
                        </span>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getTypeStyles(term.type)} bg-opacity-20 border-0 whitespace-nowrap ml-2`}>
                      {getTypeLabel(term.type)}
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed mt-1">{term.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
