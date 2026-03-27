import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Settings } from 'lucide-react';

export default function Home({ darkMode, setDarkMode, pronunciation, setPronunciation }: { darkMode: boolean, setDarkMode: (v: boolean) => void, pronunciation: boolean, setPronunciation: (v: boolean) => void }) {
  const navigate = useNavigate();
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="animate-fade-in" style={{display: 'flex', flexDirection: 'column', height: '100%'}}>
      <div style={{display: 'flex', justifyContent: 'flex-end', paddingBottom: '20px'}}>
        <button className="btn-secondary" style={{padding: '10px', borderRadius: '50%'}} onClick={() => setShowSettings(!showSettings)}>
          <Settings size={28} />
        </button>
      </div>

      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
        <BookOpen size={64} color="var(--primary-color)" style={{marginBottom: '20px'}} />
        <h1 style={{fontSize: '2rem', marginBottom: '40px', textAlign: 'center'}}>LEAP学習アプリ</h1>

        {showSettings ? (
          <div className="card" style={{width: '100%'}}>
            <h2 style={{marginBottom: '20px'}}>設定</h2>
            <div className="setting-row">
              <span style={{fontSize: '1.1rem', fontWeight: 600}}>ダークモード</span>
              <label className="switch">
                <input type="checkbox" checked={darkMode} onChange={e => setDarkMode(e.target.checked)} />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-row">
              <span style={{fontSize: '1.1rem', fontWeight: 600}}>発音機能</span>
              <label className="switch">
                <input type="checkbox" checked={pronunciation} onChange={e => setPronunciation(e.target.checked)} />
                <span className="slider"></span>
              </label>
            </div>
            <div style={{marginTop: '20px'}}>
              <button className="btn btn-secondary" onClick={() => setShowSettings(false)}>閉じる</button>
            </div>
          </div>
        ) : (
          <div style={{width: '100%', display: 'flex', flexDirection: 'column', gap: '16px'}}>
            <button className="btn" onClick={() => navigate('/select?type=jp-to-en')}>
              英翻訳クイズ
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/select?type=en-to-jp')} style={{backgroundColor: 'var(--secondary-color)', color: 'var(--text-color)'}}>
              日本語訳クイズ
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
