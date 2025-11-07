import { Bell, AlertCircle, Info, Calendar } from 'lucide-react';

function NotificationCard({ notification }) {
  const getIcon = () => {
    switch (notification.type) {
      case 'class':
        return <Calendar className="w-5 h-5 text-blue-600" />;
      case 'transport':
        return <AlertCircle className="w-5 h-5 text-orange-600" />;
      case 'event':
        return <Bell className="w-5 h-5 text-purple-600" />;
      default:
        return <Info className="w-5 h-5 text-gray-600" />;
    }
  };

  const getBgColor = () => {
    switch (notification.type) {
      case 'class':
        return 'bg-blue-50 border-blue-200';
      case 'transport':
        return 'bg-orange-50 border-orange-200';
      case 'event':
        return 'bg-purple-50 border-purple-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className={`${getBgColor()} rounded-lg p-4 border-l-4`}>
      <div className="flex items-start space-x-3">
        <div className="mt-1">{getIcon()}</div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-800 mb-1">{notification.title}</h3>
          {notification.body && (
            <p className="text-sm text-gray-600">{notification.body}</p>
          )}
          <p className="text-xs text-gray-500 mt-2">
            {new Date(notification.createdAt).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}

export default NotificationCard;

