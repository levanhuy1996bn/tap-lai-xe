import React, { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BookOpen, CarFront, ClipboardCheck, MapPinned, Route } from 'lucide-react';
import { AccountButton, AccountProvider, useProgress } from './account.jsx';
import Qualification from './qualification.jsx';
import ManualQualification from './manual-qualification.jsx';
import { MANUAL_QUALIFICATION, qualificationProgress, QUALIFICATION_HOME, QUALIFICATION_TRACKS } from './qualification.js';
import './styles.css';

const Practice = lazy(() => import('./practice.jsx'));
const Theory = lazy(() => import('./theory/theory.jsx'));
const Dat = lazy(() => import('./dat.jsx'));
const FleetGallery = lazy(() => import('./fleet-gallery.jsx'));
const YardGuide = lazy(() => import('./yard-guide.jsx'));
const currentRoute = () => window.location.hash.slice(1) || 'ly-thuyet';

function QualificationFlow({ track, href, records, overview }) {
  const progress = qualificationProgress(records, track);
  const stage = progress.stages.find(item => item.href === href);
  if (!stage || !stage.unlocked) {
    return <Qualification progress={progress} lockedStage={stage} track={track} overview={overview} />;
  }
  if (stage.kind === 'theory') return <Theory key={href} qualification={track} />;
  return <Practice key={href} qualification={track} exam={stage.kind === 'yard'} road={stage.kind === 'road'} />;
}

function App() {
  const { user, authReady, records } = useProgress();
  const [route, setRoute] = useState(currentRoute);
  const theory = route === 'ly-thuyet';
  const tour = route === 'lai-tu-do' || route === 'khao-sat-san';
  const road = route === 'duong-truong';
  const dat = route === 'chay-dat';
  const fleet = route === 'xem-xe';
  const href = '#' + route;
  const track = QUALIFICATION_TRACKS.find(item => item.home === href || item.stages.some(stage => stage.href === href));
  const mode = theory ? 'theory' : road ? 'road' : tour ? 'tour' : 'exam';
  const [accountRequests, setAccountRequests] = useState(0);

  useEffect(() => {
    function onNavigate() {
      setRoute(currentRoute());
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', onNavigate);
    return () => window.removeEventListener('hashchange', onNavigate);
  }, []);

  useEffect(() => {
    document.title = (fleet ? 'Xem xe 3D' : dat ? 'Chạy DAT' : track ? track.title : theory ? 'Ôn lý thuyết hạng B' : road ? 'Đường trường hạng B' : tour ? 'Lái tự do' : 'Thi sa hình liên hoàn') + ' · Trường Lái Ảo';
  }, [dat, fleet, track, theory, tour, road]);

  return <>
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href={import.meta.env.BASE_URL}>
          <span className="brand-mark"><CarFront size={22} strokeWidth={2.2} /></span>
          <span>Trường Lái Ảo</span>
        </a>
        <nav className="site-nav" aria-label="Khu vực luyện tập">
          <a href="#ly-thuyet" aria-current={theory ? 'page' : undefined}><BookOpen size={16} /> Lý thuyết</a>
          <a href="#sa-hinh" aria-current={!dat && !fleet && !track && !theory && !road ? 'page' : undefined}><CarFront size={17} /> Sa hình</a>
          <a href="#duong-truong" aria-current={road ? 'page' : undefined}><Route size={17} /> Đường trường</a>
          <a href="#chay-dat" aria-current={dat ? 'page' : undefined}><MapPinned size={17} /> Chạy DAT</a>
          <a href="#xem-xe" aria-current={fleet ? 'page' : undefined}><CarFront size={17} /> Xem xe</a>
          <a href={QUALIFICATION_HOME} aria-current={track ? 'page' : undefined}><ClipboardCheck size={17} /> Kỳ sát hạch</a>
          <AccountButton openRequest={accountRequests} />
        </nav>
      </div>
    </header>
    <Suspense key={user?.id ?? 'guest'} fallback={<p className="shell loading-state" role="status">Đang tải bài luyện tập…</p>}>
      {fleet ? <FleetGallery /> : theory ? <Theory key="practice-theory" /> : user ? dat ? <Dat key={user.id} /> : track
        ? track === MANUAL_QUALIFICATION
          ? <ManualQualification renderExam={overview => <QualificationFlow track={track} href={href} records={records} overview={overview} />} />
          : <QualificationFlow track={track} href={href} records={records} />
        : <Practice key={mode} exam={mode === 'exam'} tour={tour} road={road} /> :
        <main className="shell">
          {authReady ? <section className="card driving-gate">
            <h1>{dat ? 'Chạy DAT' : track ? track.title : road ? 'Đường trường' : 'Sa hình'}<span>.</span></h1>
            <p>Đăng nhập để {dat ? 'chạy các chặng thử và lưu nhật ký DAT.' : track ? 'mở hồ sơ và lưu tiến độ sát hạch theo tài khoản.' : road ? 'luyện đường trường.' : 'thi liên hoàn 11 bài hạng B hoặc lái tự do trên sân.'}</p>
            {!dat && !road && !track && <p>Mỗi tài khoản có 5 lượt thi sa hình mỗi ngày. Lái tự do không tính lượt.</p>}
            <div className="account-actions">
              <button type="button" className="button exam-primary" onClick={() => setAccountRequests(count => count + 1)}>Đăng nhập</button>
              <a className="button button-light" href="#ly-thuyet">Học lý thuyết</a>
            </div>
          </section> : <p className="loading-state" role="status">Đang kiểm tra phiên đăng nhập…</p>}
          {route === 'sa-hinh' && <YardGuide />}
        </main>}
    </Suspense>
  </>;
}

createRoot(document.getElementById('root')).render(<AccountProvider><App /></AccountProvider>);
