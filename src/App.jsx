import { useState } from 'react';
import BottomNav from './components/BottomNav';
import HomePage from './components/HomePage';
import TeachingAidPage from './components/TeachingAidPage';
import EmergencyKitPage from './components/EmergencyKitPage';
import PraisePage from './components/PraisePage';
import SettingsPage from './components/SettingsPage';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  const renderPage = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage onNavigate={setActiveTab} />;
      case 'teaching-aid':
        return <TeachingAidPage />;
      case 'emergency':
        return <EmergencyKitPage />;
      case 'praise':
        return <PraisePage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <HomePage onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="max-w-lg mx-auto min-h-screen bg-surface flex flex-col relative texture-earth">
      {/* 页面内容 */}
      <main className="flex-1 overflow-y-auto" key={activeTab}>
        <div className="anim-fade-in">
          {renderPage()}
        </div>
      </main>

      {/* 底部导航 */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
