const IMPORT_STATUSES = new Set(['idea', 'finished', 'ignore']);

export function parseTelegramExport(data) {
  if (!data || !Array.isArray(data.messages)) {
    throw new Error('В файле не найден список сообщений Telegram.');
  }

  return data.messages.flatMap((message) => {
    if (!message || message.type !== 'message' || message.id == null) return [];

    const rawText = message.text;
    const text = Array.isArray(rawText)
      ? rawText.map((part) => (typeof part === 'string' ? part : part?.text ?? '')).join('')
      : typeof rawText === 'string'
        ? rawText
        : '';
    if (!text.trim()) return [];

    const sender = typeof message.from === 'string' ? message.from : '';
    return [{
      id: String(message.id),
      date: typeof message.date === 'string' ? message.date : '',
      sender: sender.includes('\uFFFD') ? '' : sender,
      senderId: typeof message.from_id === 'string' ? message.from_id : '',
      forwarded: Boolean(message.forwarded_from || message.forwarded_from_id),
      text: text.trim(),
      status: 'new',
    }];
  });
}

export function parseTextLabels(data) {
  if (!data?.batches || typeof data.batches !== 'object' || Array.isArray(data.batches)) {
    throw new Error('В файле не найдена карта пометок с полем batches.');
  }

  const labels = {};
  for (const [batch, value] of Object.entries(data.batches)) {
    if (typeof value !== 'string') {
      throw new Error(`Пометки в пачке ${batch} должны быть строкой.`);
    }

    for (const item of value.split(',').filter(Boolean)) {
      const separator = item.lastIndexOf(':');
      if (separator <= 0) {
        throw new Error(`Не удалось разобрать пометку «${item}» в пачке ${batch}.`);
      }

      const id = item.slice(0, separator).trim();
      const status = item.slice(separator + 1).trim();
      if (!id || !IMPORT_STATUSES.has(status)) {
        throw new Error(`Неизвестная пометка «${status}» у текста ${id || '(без ID)'}.`);
      }
      labels[id] = status;
    }
  }

  return labels;
}
