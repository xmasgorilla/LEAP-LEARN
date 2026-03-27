import { useNavigate } from 'react-router-dom';
import { Trophy, Clock, CheckSquare } from 'lucide-react';
import { formatTime } from '../utils/helpers';

export default function Result({ results }: any) {
  const navigate = useNavigate();
  const accuracyText = results.accuracy.toFixed(1) + '%';
  const timeText = formatTime(results.time);

  return (
    <div className="animate-fade-in" style={{display: 'flex', flexDirection: 'column', height: '100%', alignItems: 'center', justifyContent: 'center'}}>
      <Trophy size={80} color="var(--accent-orange)" style={{marginBottom: '30px'}} />
      <h1 style={{fontSize: '2.5rem', marginBottom: '40px', textAlign: 'center'}}>クイズ完了！</h1>

      <div className="card" style={{width: '100%', maxWidth: '300px', padding: '30px'}}>
        <div style={{display: 'flex', alignItems: 'center', marginBottom: '20px'}}>
          <CheckSquare size={32} color="var(--primary-color)" style={{marginRight: '20px'}} />
          <div>
            <p style={{margin: '0', fontSize: '1rem', color: 'var(--wrong-choice)'}}>正答率</p>
            <p style={{margin: '0', fontSize: '2rem', fontWeight: 'bold'}}>{accuracyText}</p>
          </div>
        </div>

        <div style={{display: 'flex', alignItems: 'center'}}>
          <Clock size={32} color="var(--primary-color)" style={{marginRight: '20px'}} />
          <div>
            <p style={{margin: '0', fontSize: '1rem', color: 'var(--wrong-choice)'}}>クリアタイム</p>
            <p style={{margin: '0', fontSize: '2rem', fontWeight: 'bold'}}>{timeText}</p>
          </div>
        </div>
      </div>

      <div style={{marginTop: '40px', width: '100%', display: 'flex', flexDirection: 'column', gap: '16px'}}>
        <button className="btn" onClick={() => navigate('/')}>ホームに戻る</button>
      </div>
    </div>
  );
}
