import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, LockKeyhole } from 'lucide-react';
import { manualProfile, useProgress } from './account.jsx';
import { DAT_TARGETS, formatDatDistance } from './dat-distance.js';
import { AUTOMATIC_QUALIFICATION_HOME, manualProfileProgress, QUALIFICATION_HOME } from './qualification.js';

const DATE = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' });

export default function ManualQualification({ renderExam }) {
  const [profile, setProfile] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const pending = useRef(false);
  const { status, retry } = useProgress();
  const { alreadyManual, canEnroll, enrolled, examOpen } = manualProfileProgress(profile, DAT_TARGETS);

  const load = useCallback(async (enroll = false) => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      setProfile(await manualProfile(enroll));
    } catch {
      setError('Chưa kết nối được hồ sơ B số sàn. Hãy thử lại.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const refresh = () => { void load(); };
    refresh();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [load]);

  const overview = profile && <section className="card dat-history manual-profile" aria-label="Điều kiện học B số sàn">
    <div className="dat-history-heading">
      <h2>Tiến độ hồ sơ B số sàn</h2>
      {enrolled && <span>Đăng ký ngày {DATE.format(new Date(profile.enrolled_at))}</span>}
    </div>
    {alreadyManual ? <p className="manual-profile-status"><Check size={17} aria-hidden="true" />
      Bạn đã có kết quả sát hạch B số sàn trong Trường Lái Ảo.</p> : <>
      <div className="dat-targets">
        {Object.entries(DAT_TARGETS).map(([key, target]) => <div key={key}>
          <strong>B {key === 'manual' ? 'số sàn' : 'số tự động'}</strong>
          <p>{formatDatDistance(profile[key])} / {formatDatDistance(target)}</p>
          <progress max={target} value={Math.min(target, profile[key])} aria-label={key === 'manual' ? 'DAT B số sàn' : 'DAT B số tự động'} />
        </div>)}
      </div>
      {!enrolled && <p className="manual-profile-status">
        {profile.automatic_passed ? <Check size={17} aria-hidden="true" /> : <LockKeyhole size={17} aria-hidden="true" />}
        {profile.automatic_passed ? 'Đã đạt kỳ sát hạch B số tự động.' : 'Hoàn thành cả ba phần kỳ sát hạch B số tự động để đăng ký.'}
      </p>}
      {!enrolled && profile.automatic < DAT_TARGETS.automatic && <p>
        Còn {formatDatDistance(DAT_TARGETS.automatic - profile.automatic)} DAT số tự động để mở đăng ký.
      </p>}
      {enrolled && !examOpen && <p className="manual-profile-status"><LockKeyhole size={17} aria-hidden="true" />
        Thi B số sàn mở khi bạn tích lũy đủ 810 km số sàn.</p>}
    </>}
    <div className="account-actions">
      {canEnroll && <button type="button" className="button exam-primary" disabled={busy} onClick={() => load(true)}>
        {busy ? 'Đang lưu…' : 'Đăng ký học B số sàn'} <ArrowRight size={16} />
      </button>}
      {!alreadyManual && !enrolled && !profile.automatic_passed &&
        <a className="button button-light" href={AUTOMATIC_QUALIFICATION_HOME}>Vào kỳ sát hạch B số tự động</a>}
      {alreadyManual && <a className="button button-light" href={QUALIFICATION_HOME}>Về kỳ sát hạch hạng B</a>}
      <a className="button button-light" href="#chay-dat">{alreadyManual ? 'Về Chạy DAT' : 'Chạy DAT'}</a>
      {!examOpen && !alreadyManual && <button className="button button-light" type="button" disabled={busy} onClick={() => load()}>
        Làm mới hồ sơ
      </button>}
    </div>
  </section>;

  if (examOpen && status === 'synced') return renderExam(overview);

  return <main className="shell qualification">
    <header className="intro"><div>
      <h1>Hồ sơ học B số sàn<span>.</span></h1>
      <p>Lộ trình mô phỏng dành cho người đã đạt B số tự động trong Trường Lái Ảo.</p>
    </div></header>
    {error && <p className="qualification-notice" role="alert">{error}{!profile && <> <button type="button" onClick={() => load()}>Thử lại</button></>}</p>}
    {!profile && busy && <p role="status">Đang tải hồ sơ…</p>}
    {overview}
    {examOpen && status === 'loading' && <p role="status">Đang tải kết quả sát hạch…</p>}
    {examOpen && status === 'error' && <p role="alert">Chưa tải được kết quả sát hạch. <button type="button" onClick={retry}>Thử đồng bộ lại</button></p>}
  </main>;
}
