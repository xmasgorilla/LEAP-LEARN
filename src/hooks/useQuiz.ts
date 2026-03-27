import { useState, useEffect, useRef } from 'react';
import type { WordData } from '../types';
import { shuffleArray } from '../utils/helpers';

export const useQuiz = (words: WordData[], start: number, end: number) => {
  const [queue, setQueue] = useState<WordData[]>([]);
  const [mistakesQueue, setMistakesQueue] = useState<WordData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMistakeRound, setIsMistakeRound] = useState(false);
  
  // Stats
  const [totalInitialQuestions, setTotalInitialQuestions] = useState(0);
  const [correctFirstTry, setCorrectFirstTry] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  
  // Timer
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    // Initialize
    if (words.length > 0) {
      const rangeWords = words.filter(w => w.id >= start && w.id <= end);
      const shuffled = shuffleArray(rangeWords);
      setQueue(shuffled);
      setTotalInitialQuestions(shuffled.length);
      setCorrectFirstTry(0);
      setElapsedTime(0);
      setIsMistakeRound(false);
      
      // Start Timer
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = window.setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [words, start, end]);

  const currentWord = queue[currentIndex];

  const handleCorrect = () => {
    if (!isMistakeRound) {
      setCorrectFirstTry(prev => prev + 1);
    }
  };

  const handleMistake = () => {
    // Only record mistake if it's the first time it's made or we just want to ensure it's in the next round
    if (!mistakesQueue.find(w => w.id === currentWord.id)) {
      setMistakesQueue(prev => [...prev, currentWord]);
    }
  };

  const nextQuestion = () => {
    if (currentIndex + 1 < queue.length) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // End of round
      if (mistakesQueue.length > 0) {
        setQueue(shuffleArray([...mistakesQueue]));
        setMistakesQueue([]);
        setCurrentIndex(0);
        setIsMistakeRound(true);
      } else {
        // Quiz complete
        if (timerRef.current) clearInterval(timerRef.current);
        return true; // indicates completion
      }
    }
    return false;
  };

  return {
    queue,
    currentWord,
    currentIndex,
    isMistakeRound,
    totalInitialQuestions,
    correctFirstTry,
    elapsedTime,
    handleCorrect,
    handleMistake,
    nextQuestion
  };
};
