export function initTelegramWebApp() {
  const tg = window.Telegram?.WebApp;
  if (!tg) {
    return null;
  }

  try {
    tg.ready();
    tg.expand();
    if (typeof tg.setHeaderColor === 'function') {
      tg.setHeaderColor('#0b0d12');
    }
    if (typeof tg.setBackgroundColor === 'function') {
      tg.setBackgroundColor('#0b0d12');
    }
    if (typeof tg.enableClosingConfirmation === 'function') {
      tg.enableClosingConfirmation();
    }
  } catch (e) {
    console.warn('Telegram WebApp init warning:', e);
  }

  return tg;
}

export function triggerHaptic(type = 'light') {
  const tg = window.Telegram?.WebApp;
  if (!tg?.HapticFeedback) return;

  try {
    if (type === 'success' || type === 'warning' || type === 'error') {
      tg.HapticFeedback.notificationOccurred(type);
    } else if (type === 'selection') {
      tg.HapticFeedback.selectionChanged();
    } else {
      tg.HapticFeedback.impactOccurred(type);
    }
  } catch {
    // Ignore outside Telegram client
  }
}

export function getTelegramUser() {
  const user = window.Telegram?.WebApp?.initDataUnsafe?.user;
  if (user) {
    return {
      id: user.id,
      firstName: user.first_name || 'Корбар',
      lastName: user.last_name || '',
      username: user.username || '',
      photoUrl: user.photo_url || ''
    };
  }
  return {
    id: 0,
    firstName: 'Меҳмон',
    lastName: '',
    username: 'demo_user',
    photoUrl: ''
  };
}
