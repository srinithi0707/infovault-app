import { useCallback, useEffect, useState } from 'react';
import {
  addHistoryEntry,
  clearHistory,
  getHistory,
  getHistorySync,
  HistoryItemType,
  removeHistoryEntry,
  subscribeHistory,
  ViewHistoryItem,
} from '../services/historyStorageService';

export function useViewHistory() {
  const [history, setHistory] = useState<ViewHistoryItem[]>(() =>
    getHistorySync()
  );

  useEffect(() => {
    let active = true;
    getHistory().then((data) => {
      if (active) setHistory(data);
    });
    const unsub = subscribeHistory(() => {
      getHistory().then((data) => {
        if (active) setHistory(data);
      });
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const recordView = useCallback(
    (input: {
      targetId: string;
      type: HistoryItemType;
      title: string;
      subtitle: string;
      imageRef?: string | null;
    }) => {
      return addHistoryEntry(input);
    },
    []
  );

  const clearAll = useCallback(() => {
    return clearHistory();
  }, []);

  const removeItem = useCallback((id: string) => {
    return removeHistoryEntry(id);
  }, []);

  return { history, recordView, clearAll, removeItem };
}
