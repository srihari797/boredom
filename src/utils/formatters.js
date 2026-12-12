/**
 * Return local YYYY-MM-DD key for daily challenge and daily leaderboard resets.
 */
export function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDynamicGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return {
      headline: 'Good Morning, Player!',
      subline: 'Booting up fresh dopamine before the day gets serious.',
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      headline: 'Good Afternoon, Explorer!',
      subline: 'Mid-day slump detected. Press the button to fight back.',
    };
  }
  if (hour >= 17 && hour < 22) {
    return {
      headline: 'Good Evening, Challenger!',
      subline: 'Clock out, power up, and explore the arcade universe.',
    };
  }
  return {
    headline: 'Late-Night Arcade Mode!',
    subline: 'Sleep is optional. High scores are forever.',
  };
}

export function formatRelativeTime(isoString) {
  if (!isoString) return 'Just now';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
