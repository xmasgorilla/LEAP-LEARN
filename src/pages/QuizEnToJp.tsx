import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle } from 'lucide-react';
import type { WordData } from '../types';
import { formatTime, shuffleArray, speakText } from '../utils/helpers';

interface Props {
  words: WordData[];
  pronunciation: boolean;
  setQuizResults: (res: { accuracy: number, time: number }) => void;
}

export default function QuizEnToJp({ words, pronunciation, setQuizResults }: Props) {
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
  const [choices, setChoices] = useState<WordData[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answeredMap, setAnsweredMap] = useState<Record<number, boolean>>({});

  const timerRef = useRef<number | null>(null);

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
      if (pronunciation) {
        speakText(currentWord.english);
      }
      
      // Generate 5 choices
      const rangeWords = words.filter((w: WordData) => w.id >= start && w.id <= end);
      const others = rangeWords.filter((w: WordData) => w.id !== currentWord.id);
      const randomOthers = shuffleArray(others).slice(0, 4) as WordData[];
      setChoices(shuffleArray([currentWord, ...randomOthers]) as WordData[]);
      setFeedback(null);
      setSelectedAnswer(null);
    }
  }, [currentWord, words, start, end, pronunciation]);

  const handleChoice = (choice: WordData) => {
    if (feedback !== null) return; // Prevent multiple clicks
    setSelectedAnswer(choice.id);

    const isCorrect = choice.id === currentWord.id;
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
        // Finished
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
          <h2 style={{fontSize: '2.5rem', margin: 0}}>{currentWord.english}</h2>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
          {choices.map((choice) => {
            let className = 'choice-btn';
            if (feedback !== null) {
              if (choice.id === currentWord.id) {
                className += ' correct';
              } else if (choice.id === selectedAnswer) {
                className += ' wrong-selected';
              }
            }
            
            return (
              <button
                key={choice.id}
                className={className}
                onClick={() => handleChoice(choice)}
              >
                {choice.japanese}
              </button>
            );
          })}
        </div>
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
          <p style={{fontSize: '1.2rem'}}>タップして次へ</p>
        </div>
      )}
    </div>
  );
}
