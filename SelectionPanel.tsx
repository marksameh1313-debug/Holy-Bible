
import React from 'react';
import { Testament, BibleSelection } from '../types';
import { BIBLE_BOOKS } from '../constants';

interface SelectionPanelProps {
  selection: BibleSelection;
  onSelectionChange: (update: Partial<BibleSelection>) => void;
  isLoading: boolean;
  onGenerate: () => void;
}

const SelectionPanel: React.FC<SelectionPanelProps> = ({ selection, onSelectionChange, isLoading, onGenerate }) => {
  const filteredBooks = BIBLE_BOOKS.filter(b => b.testament === selection.testament);
  const currentBook = BIBLE_BOOKS.find(b => b.name === selection.book);
  
  // Approximate verses per chapter if not explicitly defined (demo purposes)
  const maxVerses = 50; 

  const handleTestamentChange = (t: Testament) => {
    const firstBook = BIBLE_BOOKS.find(b => b.testament === t)?.name || '';
    onSelectionChange({ testament: t, book: firstBook, chapter: 1, startVerse: 1, endVerse: 'all' });
  };

  const inputClasses = "w-full bg-white/10 text-white border border-white/30 rounded-lg p-3 outline-none focus:border-red-400 appearance-none";
  const labelClasses = "block text-green-50 text-sm mb-1 font-medium";

  return (
    <div className="bg-green-800 p-6 rounded-2xl shadow-xl space-y-5">
      <div className="flex bg-green-900/40 p-1 rounded-xl">
        <button 
          onClick={() => handleTestamentChange(Testament.Old)}
          className={`flex-1 py-2 px-4 rounded-lg transition-all text-sm font-semibold ${selection.testament === Testament.Old ? 'bg-white text-green-900 shadow-md' : 'text-green-100'}`}
        >
          {Testament.Old}
        </button>
        <button 
          onClick={() => handleTestamentChange(Testament.New)}
          className={`flex-1 py-2 px-4 rounded-lg transition-all text-sm font-semibold ${selection.testament === Testament.New ? 'bg-white text-green-900 shadow-md' : 'text-green-100'}`}
        >
          {Testament.New}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelClasses}>اختر السفر</label>
          <select 
            value={selection.book}
            onChange={(e) => onSelectionChange({ book: e.target.value, chapter: 1, startVerse: 1, endVerse: 'all' })}
            className={inputClasses}
          >
            {filteredBooks.map(book => (
              <option key={book.name} value={book.name} className="text-gray-900">{book.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClasses}>الإصحاح</label>
          <select 
            value={selection.chapter}
            onChange={(e) => onSelectionChange({ chapter: parseInt(e.target.value), startVerse: 1, endVerse: 'all' })}
            className={inputClasses}
          >
            {Array.from({ length: currentBook?.chapters || 1 }).map((_, i) => (
              <option key={i + 1} value={i + 1} className="text-gray-900">{i + 1}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClasses}>من الآية</label>
          <select 
            value={selection.startVerse}
            onChange={(e) => onSelectionChange({ startVerse: parseInt(e.target.value) })}
            className={inputClasses}
          >
            {Array.from({ length: maxVerses }).map((_, i) => (
              <option key={i + 1} value={i + 1} className="text-gray-900">الآية {i + 1}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClasses}>إلى الآية</label>
          <select 
            value={selection.endVerse}
            onChange={(e) => onSelectionChange({ endVerse: e.target.value === 'all' ? 'all' : parseInt(e.target.value) })}
            className={inputClasses}
          >
            <option value="all" className="text-gray-900">إلى النهاية</option>
            {Array.from({ length: maxVerses }).map((_, i) => (
              i + 1 >= selection.startVerse && (
                <option key={i + 1} value={i + 1} className="text-gray-900">الآية {i + 1}</option>
              )
            ))}
          </select>
        </div>
      </div>

      <button 
        onClick={onGenerate}
        disabled={isLoading}
        className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-bold py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 mt-4"
      >
        {isLoading ? (
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
            توليد القراءة الصوتية
          </>
        )}
      </button>
    </div>
  );
};

export default SelectionPanel;
