
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import SelectionPanel from './components/SelectionPanel';
import AudioPlayer from './components/AudioPlayer';
import { Testament, BibleSelection } from './types';
import { getBibleText, generateBibleAudio, decodeBase64Audio } from './services/geminiService';

const App: React.FC = () => {
  const [selection, setSelection] = useState<BibleSelection>({
    testament: Testament.Old,
    book: 'تكوين',
    chapter: 1,
    startVerse: 1,
    endVerse: 'all'
  });
  
  const [isTextLoading, setIsTextLoading] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [bibleText, setBibleText] = useState<string | null>(null);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [showText, setShowText] = useState(false);

  const handleSelectionChange = (update: Partial<BibleSelection>) => {
    setSelection(prev => ({ ...prev, ...update }));
  };

  const handleGenerate = async () => {
    // Start sequence
    setIsTextLoading(true);
    setIsAudioLoading(true);
    setBibleText(null);
    setAudioBuffer(null);
    setShowText(true); // Automatically show text panel for faster perceived performance

    try {
      // Step 1: Rapidly fetch text
      const text = await getBibleText(selection);
      setBibleText(text);
      setIsTextLoading(false); // Text is now visible to the user
      
      // Step 2: Background generate audio
      const audioBase64 = await generateBibleAudio(text);
      if (audioBase64) {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const buffer = await decodeBase64Audio(audioBase64, audioCtx);
        setAudioBuffer(buffer);
      }
    } catch (error) {
      console.error("Error generating content:", error);
      alert("عذراً، حدث خطأ ما أثناء جلب المحتوى. يرجى المحاولة لاحقاً.");
    } finally {
      setIsTextLoading(false);
      setIsAudioLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-20">
      <Header />
      
      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        <SelectionPanel 
          selection={selection} 
          onSelectionChange={handleSelectionChange}
          isLoading={isTextLoading || (isAudioLoading && !bibleText)}
          onGenerate={handleGenerate}
        />

        {/* Audio Section: Shows loading state for audio specifically */}
        {(isAudioLoading || audioBuffer) && bibleText && (
          <div className="w-full">
            {isAudioLoading && !audioBuffer && (
              <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm w-full max-w-lg mx-auto mt-6 flex flex-col items-center gap-3 animate-pulse">
                <div className="h-8 w-8 border-4 border-red-50 border-t-red-600 rounded-full animate-spin"></div>
                <span className="text-sm text-gray-500 font-medium">جاري تجهيز التلاوة الصوتية...</span>
              </div>
            )}
            {audioBuffer && (
              <AudioPlayer 
                audioBuffer={audioBuffer} 
                showText={showText} 
                onToggleText={() => setShowText(!showText)}
              />
            )}
          </div>
        )}

        {/* Text Section: Displays as soon as it arrives */}
        {bibleText && showText && (
          <div className="bg-green-50/50 p-8 rounded-2xl border border-green-100 shadow-sm animate-in fade-in zoom-in-95 duration-500">
            <h3 className="text-xl font-bold text-green-900 mb-6 text-center border-b border-green-200 pb-4 bible-title">
              {selection.book} {selection.chapter}
            </h3>
            <div className="text-xl leading-relaxed text-gray-800 text-right whitespace-pre-wrap font-serif">
              {bibleText}
            </div>
          </div>
        )}

        {!isTextLoading && !audioBuffer && !bibleText && (
          <div className="text-center py-12 text-gray-400">
            <div className="mb-4 flex justify-center opacity-20">
              <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
              </svg>
            </div>
            <p className="text-lg font-medium">ابدأ رحلتك الروحية اليوم من خلال اختيار سفر وإصحاح</p>
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md py-4 flex justify-center pointer-events-none border-t border-gray-100">
        <div className="text-red-600 opacity-20">
           <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v20M7 7h10" />
          </svg>
        </div>
      </footer>
    </div>
  );
};

export default App;
