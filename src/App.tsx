import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import QuizSelect from './pages/QuizSelect';
import QuizEnToJp from './pages/QuizEnToJp';
import QuizJpToEn from './pages/QuizJpToEn';
import Result from './pages/Result';
import { useAppConfig, useWordData } from './hooks/useData';

function App() {
  const { darkMode, setDarkMode, pronunciation, setPronunciation } = useAppConfig();
  const { data, loading } = useWordData();
  const [quizResults, setQuizResults] = useState({ accuracy: 0, time: 0 });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <h2 style={{ color: 'var(--primary-color)' }}>Loading...</h2>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="screen-container">
        <Routes>
          <Route path="/" element={<Home darkMode={darkMode} setDarkMode={setDarkMode} pronunciation={pronunciation} setPronunciation={setPronunciation} />} />
          <Route path="/select" element={<QuizSelect />} />
          <Route path="/quiz/en-to-jp" element={<QuizEnToJp words={data} pronunciation={pronunciation} setQuizResults={setQuizResults} />} />
          <Route path="/quiz/jp-to-en" element={<QuizJpToEn words={data} pronunciation={pronunciation} setQuizResults={setQuizResults} />} />
          <Route path="/result" element={<Result results={quizResults} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
