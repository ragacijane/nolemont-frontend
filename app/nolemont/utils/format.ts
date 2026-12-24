import dayjs from 'dayjs';

export const formatDate = (value: string) =>
  value ? dayjs(value).format('DD.MM.YYYY.') : '—';

export const formatDateTime = (value: string) =>
  dayjs(value).format('DD.MM.YYYY. [u] HH:mm');

/** Today in local time, for date inputs. */
export const todayInput = () => dayjs().format('YYYY-MM-DD');

/** Current local time, for datetime-local inputs. */
export const nowInput = () => dayjs().format('YYYY-MM-DDTHH:mm');
