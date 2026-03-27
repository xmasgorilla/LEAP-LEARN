import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

export default function QuizSelect() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const type = params.get('type') || 'en-to-jp';
  const [start, setStart] = useState('1');
  const [end, setEnd] = useState('100');

  const startQuiz = () => {
    let sNum = parseInt(start, 10);
    let eNum = parseInt(end, 10);
    
    if (isNaN(sNum) || sNum < 1) sNum = 1;
    if (isNaN(eNum) || eNum > 2300) eNum = 2300;
    
    if (sNum > eNum) {
      const temp = sNum;
      sNum = eNum;
      eNum = temp;
    }

    navigate(`/quiz/${type}?start=${sNum}&end=${eNum}`);
  };

  return (
    <div className="animate-fade-in" style={{display: 'flex', flexDirection: 'column', height: '100%'}}>
      <div className="app-header">
        <button className="btn-secondary" style={{padding: '10px', borderRadius: '12px', display: 'flex'}} onClick={() => navigate('/')}>
          <ChevronLeft size={24} />
        </button>
        <h2 style={{margin: 0}}>出題範囲</h2>
        <div style={{width: '44px'}}></div>
      </div>

      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div className="card">
          <p style={{textAlign: 'center', marginBottom: '8px', fontWeight: 'bold', fontSize: '1.2rem'}}>
            {type === 'en-to-jp' ? '日本語訳クイズ' : '英翻訳クイズ'}
          </p>
          <p style={{textAlign: 'center', color: 'var(--wrong-choice)', marginBottom: '30px'}}>
            問題の範囲を指定してください
          </p>
          
          <div style={{display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '40px'}}>
            <input type="number" value={start} onChange={(e) => setStart(e.target.value)} min="1" max="2300" />
            <span style={{fontSize: '1.5rem', fontWeight: 600}}>〜</span>
            <input type="number" value={end} onChange={(e) => setEnd(e.target.value)} min="1" max="2300" />
          </div>
          
          <button className="btn" onClick={startQuiz}>スタート</button>
        </div>
      </div>
    </div>
  );
}
