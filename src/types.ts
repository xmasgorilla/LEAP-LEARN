export interface WordData {
  id: number;
  english: string;
  japanese: string;
}

export interface QuizSettings {
  startNum: number;
  endNum: number;
  quizType: 'en-to-jp' | 'jp-to-en';
}

export interface AppConfig {
  darkMode: boolean;
  pronunciation: boolean;
}
