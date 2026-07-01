'use client';

import { useState, useCallback } from 'react';
import { copyToClipboard } from '@/lib/colors';

export function useCopyColor() {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = useCallback(async (text: string, label?: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      setCopied(label ?? text);
      setTimeout(() => setCopied(null), 1500);
    }
    return success;
  }, []);

  return { copied, copy };
}
