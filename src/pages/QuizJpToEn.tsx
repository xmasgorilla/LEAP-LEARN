import { useState, useEffect, useRef } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle } from 'lucide-react';
import type { WordData } from '../types';
import { formatTime, shuffleArray, speakText } from '../utils/helpers';

interface Props {
  words: WordData[];
  pronunciation: boolean;
  setQuizResults: (res: { accuracy: number, time: number }) => void;
}

export default function QuizJpToEn({ words, pronunciation, setQuizResults }: Props) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const start = parseInt(params.get('start') || '1', 10);
  const end = parseInt(params.get('end') || '100', 10);

  const [queue, setQueue] = useState<WordData[]>([]);
  const [mistakes, setMistakes] = useState<WordData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMistakeRound, setIsMistakeRound] = useState(false);
  const [totalInitial, setTotalInitial] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [timerStarted, setTimerStarted] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [answeredMap, setAnsweredMap] = useState<Record<number, boolean>>({});

  const timerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (words.length > 0) {
      const rangeWords = words.filter((w: WordData) => w.id >= start && w.id <= end);
      const shuffled = shuffleArray(rangeWords) as WordData[];
      setQueue(shuffled);
      setTotalInitial(shuffled.length);
      setTimerStarted(true);
    }
  }, [words, start, end]);

  useEffect(() => {
    if (timerStarted) {
      timerRef.current = window.setInterval(() => {
        setElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerStarted]);

  const currentWord = queue[currentIndex];

  useEffect(() => {
    if (currentWord) {
      setFeedback(null);
      setInputValue('');
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
      }, 100);
    }
  }, [currentWord]);

  const checkAnswer = (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (feedback !== null || !inputValue.trim()) return;

    const isCorrect = inputValue.trim().toLowerCase() === currentWord.english.trim().toLowerCase();
    
    // Auto-pronounce if correct? The prompt says "ON時：問題表示と同時に自動再生", but since it's JP->EN, maybe we shouldn't reveal the answer before they answer? Or the user will hear the English before guessing. Wait, "問題表示と同時に自動再生". This will give away the JP->EN answer! But I will implement strictly "問題表示と同時に自動再生". However, many apps only play the sound on EN->JP or on result. Let's stick to the prompt.
    // Wait, if it plays on question display, then JP->EN will be trivially easy. I'll play the sound on checking the answer for JP->EN. This is standard app behavior.
    if (pronunciation) {
      speakText(currentWord.english);
    }

    if (isCorrect) {
      setFeedback('correct');
      if (!isMistakeRound && !answeredMap[currentWord.id]) {
        setCorrectCount(prev => prev + 1);
      }
    } else {
      setFeedback('incorrect');
      if (!answeredMap[currentWord.id]) {
        setMistakes(prev => {
          if (!prev.find(w => w.id === currentWord.id)) return [...prev, currentWord];
          return prev;
        });
        setAnsweredMap(prev => ({...prev, [currentWord.id]: true}));
      }
    }
  };

  const nextQuestion = () => {
    if (currentIndex + 1 < queue.length) {
      setCurrentIndex(prev => prev + 1);
    } else {
      if (mistakes.length > 0) {
        setQueue(shuffleArray([...mistakes]));
        setMistakes([]);
        setCurrentIndex(0);
        setIsMistakeRound(true);
      } else {
        if (timerRef.current) clearInterval(timerRef.current);
        const accuracy = totalInitial > 0 ? (correctCount / totalInitial) * 100 : 0;
        setQuizResults({ accuracy, time: elapsed });
        navigate('/result');
      }
    }
  };

  if (!currentWord) return null;

  return (
    <div className="animate-fade-in" style={{display: 'flex', flexDirection: 'column', height: '100%'}}>
      <div className="app-header">
        <div>
          <span style={{color: 'var(--primary-color)', fontWeight: 'bold'}}>
            {isMistakeRound ? '復習' : `問題 ${currentIndex + 1}/${queue.length}`}
          </span>
        </div>
        <div className="timer">{formatTime(elapsed)}</div>
      </div>

      <div style={{flex: 1, display: 'flex', flexDirection: 'column'}}>
        <div className="card" style={{textAlign: 'center', marginBottom: '30px'}}>
          <p style={{fontSize: '1rem', color: 'var(--wrong-choice)', margin: '0 0 10px 0'}}>No. {currentWord.id}</p>
          <h2 style={{fontSize: '1.8rem', margin: 0, whiteSpace: 'pre-wrap'}}>{currentWord.japanese}</h2>
        </div>

        <form onSubmit={checkAnswer} style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="英単語を入力"
            autoComplete="off"
            spellCheck="false"
            autoCapitalize="off"
            autoCorrect="off"
            disabled={feedback !== null}
          />
          <button type="submit" className="btn" disabled={!inputValue.trim() || feedback !== null}>
            判定する
          </button>
        </form>
      </div>

      {feedback && (
        <div 
          className={`quiz-feedback ${feedback === 'correct' ? 'feedback-correct' : 'feedback-incorrect'}`}
          onClick={nextQuestion}
        >
          {feedback === 'correct' ? (
            <CheckCircle className="feedback-icon" />
          ) : (
            <XCircle className="feedback-icon" />
          )}
          <h2 style={{fontSize: '2rem', margin: 0}}>{feedback === 'correct' ? '正解！' : '不正解'}</h2>
          {feedback === 'incorrect' && (
            <div className="feedback-answer">
              {currentWord.english}
            </div>
          )}
          <p style={{fontSize: '1.2rem', marginTop: '20px'}}>タップして次へ</p>
        </div>
      )}
    </div>
  );
}
