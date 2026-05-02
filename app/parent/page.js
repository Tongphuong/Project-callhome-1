'use client';

import { useState } from 'react';
import { insertCheckin, trackEvent } from '@/lib/supabase';

const OPTIONS = [
  { status: 'good', emoji: '😊', label: 'Ổn' },
  { status: 'normal', emoji: '😐', label: 'Bình thường' },
  { status: 'bad', emoji: '⚠️', label: 'Không ổn' },
];

export default function ParentPage() {
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleTap(status) {
    if (busy || submitted) return;
    setBusy(true);
    const { error } = await insertCheckin(status);
    if (error) {
      alert('Không gửi được. Thử lại nhé.');
      setBusy(false);
      return;
    }
    trackEvent('checkin');
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <main className="screen">
        <div className="parent-confirm">
          ✓ Đã gửi
          <small>Cảm ơn ba/mẹ ❤️</small>
        </div>
      </main>
    );
  }

  return (
    <main className="screen">
      <h1 className="parent-prompt">Hôm nay ổn không?</h1>
      <div className="parent-buttons">
        {OPTIONS.map((opt) => (
          <button
            key={opt.status}
            className="checkin-btn"
            onClick={() => handleTap(opt.status)}
            disabled={busy}
          >
            <span className="emoji">{opt.emoji}</span>
            <span>{opt.label}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
