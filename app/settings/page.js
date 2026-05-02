'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchSettings, updateSettings } from '@/lib/supabase';

export default function SettingsPage() {
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSettings().then(({ data }) => {
      if (data) {
        setName(data.parent_name || '');
        setPhoto(data.parent_photo || '');
        setPhone(data.parent_phone || '');
      }
      setLoading(false);
    });
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    const { error } = await updateSettings({
      parent_name: name.trim(),
      parent_photo: photo.trim(),
      parent_phone: phone.trim(),
    });
    setSaving(false);
    if (error) {
      alert('Không lưu được. Thử lại nhé.');
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  if (loading) {
    return (
      <main className="screen">
        <div className="loading">Đang tải...</div>
      </main>
    );
  }

  return (
    <main className="screen">
      <h1 className="parent-prompt">Cài đặt</h1>

      <form onSubmit={handleSave} className="settings-form">
        <label className="field">
          <span>Tên hiển thị</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Mẹ"
          />
        </label>

        <label className="field">
          <span>Ảnh (link)</span>
          <input
            type="url"
            value={photo}
            onChange={(e) => setPhoto(e.target.value)}
            placeholder="https://i.imgur.com/abc.jpg"
          />
          <small>Tải ảnh lên imgur.com → copy image link → dán vào đây.</small>
          {photo && (
            <img
              src={photo}
              alt="preview"
              className="settings-preview"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          )}
        </label>

        <label className="field">
          <span>Số điện thoại</span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+84912345678"
          />
          <small>Có mã quốc gia, không khoảng trắng.</small>
        </label>

        <button type="submit" className="save-btn" disabled={saving}>
          {saving ? 'Đang lưu...' : saved ? '✓ Đã lưu' : 'Lưu'}
        </button>
      </form>

      <Link href="/" className="back-link">← Về trang chính</Link>
    </main>
  );
}
