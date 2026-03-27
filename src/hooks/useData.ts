import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import type { WordData } from '../types';

export const useAppConfig = () => {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('leap_dark_mode');
    return saved !== null ? JSON.parse(saved) : false;
  });

  const [pronunciation, setPronunciation] = useState<boolean>(() => {
    const saved = localStorage.getItem('leap_pronunciation');
    return saved !== null ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem('leap_dark_mode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('leap_pronunciation', JSON.stringify(pronunciation));
  }, [pronunciation]);

  return { darkMode, setDarkMode, pronunciation, setPronunciation };
};

export const useWordData = () => {
  const [data, setData] = useState<WordData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    Papa.parse('/data.csv', {
      download: true,
      header: false,
      complete: (results) => {
        const parsed: WordData[] = results.data
          .filter((row: any) => row.length >= 3 && row[0])
          .map((row: any) => ({
            id: parseInt(row[0], 10),
            english: row[1]?.trim() || '',
            japanese: row[2]?.trim() || ''
          }));
        setData(parsed);
        setLoading(false);
      },
      error: (err) => {
        console.error('Error parsing CSV', err);
        setLoading(false);
      }
    });
  }, []);

  return { data, loading };
};
