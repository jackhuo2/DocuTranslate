
import React, { useState } from 'react';
import { SpecialTerm, TermType } from '../types';

interface DictionaryTableProps {
  terms: SpecialTerm[];
}

const getTypeLabel = (type: TermType) => {
  switch (type) {
    case 'slang': return '俚语 (Slang)';
    case 'old_english': return '古英语 (Old English)';
    case 'idiom': return '成语 (Idiom)';
    case 'proverb': return '谚语 (Proverb)';
    case 'phrasal_verb': return '动词短语 (Phrasal Verb)';
    case 'cultural_ref': return '文化典故 (Cultural Ref)';
    case 'euphemism': return '委婉语 (Euphemism)';
    case 'jargon': return '专业术语 (Jargon)';
    default: return '其他 (Other)';
  }
};

const getTypeColor = (type: TermType) => {
  switch (type) {
    case 'slang': return 'bg-pink-100 text-pink-800';
    case 'old_english': return 'bg-purple-100 text-purple-800';
    case 'idiom': return 'bg-amber-100 text-amber-800';
    case 'proverb': return 'bg-emerald-100 text-emerald-800';
    case 'phrasal_verb': return 'bg-cyan-100 text-cyan-800';
    case 'cultural_ref': return 'bg-orange-100 text-orange-800';
    case 'euphemism': return 'bg-rose-100 text-rose-800';
    case 'jargon': return 'bg-gray-200 text-gray-800';
    default: return 'bg-blue-100 text-blue-800';
  }
};

export const DictionaryTable: React.FC<DictionaryTableProps> = ({ terms }) => {
  const [searchQuery, setSearchQuery] = useState('');

  if (!terms || terms.length === 0) return null;

  const filteredTerms = terms.filter(item => 
    item.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.translatedTerm && item.translatedTerm.toLowerCase().includes(searchQuery.toLowerCase())) ||
    item.explanation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mt-8 transition-all hover:shadow-md">
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Header Title */}
        <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-white">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                </svg>
            </div>
            <div>
                 <h3 className="font-bold text-lg text-slate-800 leading-tight">Bilingual Dictionary / 双语验证词典</h3>
                 <p className="text-xs text-slate-500 mt-0.5">Auto-generated linguistic analysis / 基于文档自动生成</p>
            </div>
        </div>
        
        {/* Search Input */}
        <div className="relative group w-full md:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
            </div>
            <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search term or meaning / 查询词条..." 
                className="w-full pl-10 pr-9 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-sm"
            />
            {searchQuery && (
                <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                </button>
            )}
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-1/4">
                English Term (原文)
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-1/4">
                Translation (译文)
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-1/6">
                Category (分类)
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Explanation (释义)
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {filteredTerms.length > 0 ? (
                filteredTerms.map((item, index) => (
                <tr key={index} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900 break-words">
                        <span dangerouslySetInnerHTML={{ __html: item.term.replace(new RegExp(`(${searchQuery})`, 'gi'), (match) => `<mark class="bg-yellow-200 text-slate-900 rounded-sm">${match}</mark>`) }} />
                    </td>
                    <td className="px-6 py-4 text-sm text-indigo-700 font-medium break-words">
                        <span dangerouslySetInnerHTML={{ __html: (item.translatedTerm || '-').replace(new RegExp(`(${searchQuery})`, 'gi'), (match) => `<mark class="bg-yellow-200 text-indigo-900 rounded-sm">${match}</mark>`) }} />
                    </td>
                    <td className="px-6 py-4 text-sm whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(item.type)}`}>
                        {getTypeLabel(item.type)}
                    </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 leading-relaxed">
                        <span dangerouslySetInnerHTML={{ __html: item.explanation.replace(new RegExp(`(${searchQuery})`, 'gi'), (match) => `<mark class="bg-yellow-200 text-slate-800 rounded-sm">${match}</mark>`) }} />
                    </td>
                </tr>
                ))
            ) : (
                <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center gap-2">
                             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 opacity-50">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                             </svg>
                             <span>No matches found for "{searchQuery}" / 未找到匹配结果</span>
                             <button 
                                onClick={() => setSearchQuery('')}
                                className="text-indigo-600 hover:text-indigo-800 text-sm font-medium mt-1 underline underline-offset-2"
                             >
                                Clear Search / 清空搜索
                             </button>
                        </div>
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
