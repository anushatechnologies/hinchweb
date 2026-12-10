import React from 'react';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotificationStore } from '../../store/useNotificationStore';

export const NotificationBell: React.FC<{ className?: string }> = ({ className = '' }) => {
  const navigate = useNavigate();
  const unreadCount = useNotificationStore((s) => s.unreadCount);

  return (
    <button
      type="button"
      onClick={() => navigate('/notifications')}
      aria-label="Notifications"
      className={`relative p-2 rounded-full hover:bg-gray-100 text-[#1a2b4a] transition-colors cursor-pointer ${className}`}
    >
      <Bell className="w-5 h-5" />
      {unreadCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#078B01] text-white text-[10px] font-bold flex items-center justify-center leading-none">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </button>
  );
};
