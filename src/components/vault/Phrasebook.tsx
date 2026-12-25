'use client';

import { useEffect, useState } from 'react';
import { PHRASEBOOK } from '@/data/phrasebook';
import { copyTextToClipboard } from '@/lib/maps';
import { Icon } from '@/components/ui/Icon';

export function Phrasebook() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [ttsReady, setTtsReady] = useState(false);

  useEffect(() => {
    setTtsReady(typeof window !== 'undefined' && 'speechSynthesis' in window);
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const copy = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1500);
    }
  };

  const speak = (key: string, text: string, langTag: 'ja-JP' | 'zh-TW') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    if (speakingKey === key) {
      synth.cancel();
      setSpeakingKey(null);
      return;
    }
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = langTag;
    utter.rate = 0.92;
    const voices = synth.getVoices();
    const match =
      voices.find((v) => v.lang.toLowerCase() === langTag.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(langTag.slice(0, 2).toLowerCase()));
    if (match) utter.voice = match;
    utter.onend = () => setSpeakingKey((cur) => (cur === key ? null : cur));
    utter.onerror = () => setSpeakingKey((cur) => (cur === key ? null : cur));
    setSpeakingKey(key);
    synth.speak(utter);
  };

  return (
    <details className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <span
          className="flex h-9 w-9 items-center justify-center rounded-full"
          style={{ background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)' }}
        >
          <Icon name={ttsReady ? 'speaker' : 'info'} size={18} />
        </span>
        <div className="flex-1">
          <p className="text-[15px] font-medium">Phrasebook</p>
          <p className="text-[12px] text-[var(--ink-muted)]">
            {ttsReady ? 'Tap to speak aloud or copy' : 'Tap a phrase to copy'}
          </p>
        </div>
        <Icon name="chevronRight" size={16} className="text-[var(--ink-muted)]" />
      </summary>
      <div className="border-t border-[var(--border-subtle)]">
        {PHRASEBOOK.map((group) => (
          <div key={group.id} className="px-4 py-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              {group.language} · {group.sub}
            </p>
            <div className="divide-y divide-[var(--border-subtle)]">
              {group.phrases.map((p, idx) => {
                const key = `${group.id}-${idx}`;
                const copied = copiedKey === key;
                const speaking = speakingKey === key;
                return (
                  <div key={key} className="flex items-center gap-2 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-[var(--ink-primary)]">{p.en}</p>
                      <p className="text-[15px] text-[var(--ink-primary)]">{p.local}</p>
                      <p className="text-[11px] text-[var(--ink-muted)]">{p.roman}</p>
                    </div>
                    {ttsReady && (
                      <button
                        type="button"
                        onClick={() => speak(key, p.local, group.langTag)}
                        aria-pressed={speaking}
                        aria-label={`Speak ${p.en} in ${group.language}`}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full active:scale-95"
                        style={
                          speaking
                            ? { background: 'var(--glacier-blue)', color: '#fff' }
                            : { background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)' }
                        }
                      >
                        <Icon name="speaker" size={18} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void copy(key, p.local)}
                      aria-label={`Copy ${p.en}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--ink-muted)] active:scale-95"
                    >
                      <Icon name={copied ? 'check' : 'copy'} size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </details>
  );
}
