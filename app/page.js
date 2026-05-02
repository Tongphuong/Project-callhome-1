'use client';

import { useEffect, useState } from 'react';
import { fetchLatestCheckin, trackEvent } from '@/lib/supabase';

const PARENT_NAME = process.env.NEXT_PUBLIC_PARENT_NAME || 'Ba/Mẹ';
const PARENT_PHOTO = process.env.NEXT_PUBLIC_PARENT_PHOTO || '';
const PARENT_PHONE = process.env.NEXT_PUBLIC_PARENT_PHONE || '';

const DAY_MS = 86400000;

function isToday(ts) {
  const a = new Date(ts), b = new Date();
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}
function daysAgo(ts) {
  return Math.floor((Date.now() - new Date(ts).getTime()) / DAY_MS);
}

function deriveDisplay(checkin) {
  if (!checkin) return { text: 'Hôm nay chưa có tin gì', tone: 'stale', urgent: true };
  const today = isToday(checkin.timestamp);
  const days = daysAgo(checkin.timestamp);
  if (!today && days >= 2) return { text: `Đã ${days} ngày chưa có tin`, tone: 'stale', urgent: true };
  if (checkin.status === 'bad') return { text: 'Hôm nay không ổn', tone: 'bad', urgent: true };
  if (today && checkin.status === 'good') return { text: 'Hôm nay ổn', tone: 'good', urgent: false };
  return { text: 'Hôm nay bình thường', tone: 'normal', urgent: false };
}

function formatLast(checkin) {
  if (!checkin) return null;
  if (isToday(checkin.timestamp)) return 'Lần cuối: hôm nay';
  const d = daysAgo(checkin.timestamp);
  if (d <= 1) return 'Lần cuối: hôm qua';
  return `Lần cuối: ${d} ngày trước`;
}

export default function ChildPage() {
  const [loading, setLoading] = useState(true);
  const [checkin, setCheckin] = useState(null);

  useEffect(() => {
    trackEvent('visit');
    fetchLatestCheckin().then(({ data }) => {
      setCheckin(data);
      setLoading(false);
    });
  }, []);

  const display = deriveDisplay(checkin);
  const last = formatLast(checkin);

  return (
    <main className="screen">
      <div className="child-top">
        {PARENT_PHOTO ? (
          <img src={PARENT_PHOTO} alt={PARENT_NAME} className="parent-photo" />
        ) : (
          <div className="parent-photo">👤</div>
        )}
        <div className="parent-name">{PARENT_NAME}</div>
      </div>

      {loading ? (
        <div className="loading">Đang tải...</div>
      ) : (
        <div>
          <div className={`status-text ${display.tone}`}>{display.text}</div>
          {last && <div className="last-update">{last}</div>}
        </div>
      )}

      <a
        href={PARENT_PHONE ? `tel:${PARENT_PHONE}` : '#'}
        className={`call-btn${display.urgent ? ' urgent' : ''}`}
        onClick={() => trackEvent('call')}
      >
        📞 Gọi ngay
      </a>
    </main>
  );
}
