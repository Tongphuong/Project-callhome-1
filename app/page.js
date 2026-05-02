'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchLatestCheckin, fetchSettings, trackEvent } from '@/lib/supabase';

const FALLBACK_NAME = process.env.NEXT_PUBLIC_PARENT_NAME || 'Ba/Mẹ';
const FALLBACK_PHOTO = process.env.NEXT_PUBLIC_PARENT_PHOTO || '';
const FALLBACK_PHONE = process.env.NEXT_PUBLIC_PARENT_PHONE || '';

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
  const [profile, setProfile] = useState({
    name: FALLBACK_NAME,
    photo: FALLBACK_PHOTO,
    phone: FALLBACK_PHONE,
  });

  useEffect(() => {
    trackEvent('visit');
    Promise.all([fetchLatestCheckin(), fetchSettings()]).then(
      ([{ data: c }, { data: s }]) => {
        setCheckin(c);
        if (s) {
          setProfile({
            name: s.parent_name || FALLBACK_NAME,
            photo: s.parent_photo || FALLBACK_PHOTO,
            phone: s.parent_phone || FALLBACK_PHONE,
          });
        }
        setLoading(false);
      }
    );
  }, []);

  const display = deriveDisplay(checkin);
  const last = formatLast(checkin);

  return (
    <main className="screen">
      <Link href="/settings" className="settings-link" aria-label="Cài đặt">⚙️</Link>

      <div className="child-top">
        {profile.photo ? (
          <img src={profile.photo} alt={profile.name} className="parent-photo" />
        ) : (
          <div className="parent-photo">👤</div>
        )}
        <div className="parent-name">{profile.name}</div>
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
        href={profile.phone ? `tel:${profile.phone}` : '#'}
        className={`call-btn${display.urgent ? ' urgent' : ''}`}
        onClick={() => trackEvent('call')}
      >
        📞 Gọi ngay
      </a>
    </main>
  );
}
