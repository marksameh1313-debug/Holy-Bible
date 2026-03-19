
export enum Testament {
  Old = 'العهد القديم',
  New = 'العهد الجديد'
}

export interface BibleBook {
  name: string;
  chapters: number;
  testament: Testament;
  versesPerChapter: number[]; // Simplified for the demo, would ideally be dynamic
}

export interface BibleSelection {
  testament: Testament;
  book: string;
  chapter: number;
  startVerse: number;
  endVerse: number | 'all';
}

export interface BibleContent {
  text: string;
  audioData?: string;
}
