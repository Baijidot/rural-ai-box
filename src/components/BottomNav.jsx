import { Home, FlaskConical, BookOpen, Heart, Settings } from 'lucide-react';

const tabs = [
  { id: 'home', label: '首页', icon: Home },
  { id: 'teaching-aid', label: '变废为宝', icon: FlaskConical },
  { id: 'emergency', label: '急救包', icon: BookOpen },
  { id: 'praise', label: '表扬信', icon: Heart },
  { id: 'settings', label: '设置', icon: Settings },
];

export default function BottomNav({ activeTab, onTabChange }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass safe-bottom border-t border-outline/50">
      <div className="max-w-lg mx-auto flex items-end justify-around px-2 pt-1.5 pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 px-3 py-2 rounded-2xl transition-all duration-300 min-w-[56px] btn-press ${
                isActive
                  ? 'text-soil-800'
                  : 'text-on-surface-muted hover:text-on-surface-variant'
              }`}
            >
              {/* 激活指示器 */}
              {isActive && (
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-5 h-1 rounded-full bg-soil-500 transition-all duration-300" />
              )}
              <Icon
                size={isActive ? 22 : 20}
                strokeWidth={isActive ? 2.2 : 1.6}
                className="transition-all duration-300"
              />
              <span className={`text-[10px] tracking-wide transition-all duration-300 ${
                isActive ? 'font-semibold' : 'font-normal'
              }`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
