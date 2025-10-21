export const dateUtils = {
  getTodayString(): string {
    const now = new Date();
    return now.toISOString().split('T')[0];
  },

  formatDateForDisplay(dateString: string): string {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  },

  getPreviousDay(dateString: string): string {
    const date = new Date(dateString + 'T00:00:00');
    date.setDate(date.getDate() - 1);
    return date.toISOString().split('T')[0];
  },

  getNextDay(dateString: string): string {
    const date = new Date(dateString + 'T00:00:00');
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  },

  isToday(dateString: string): boolean {
    return dateString === this.getTodayString();
  },
};
