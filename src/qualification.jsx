import React from 'react';
import { ArrowRight, BookOpen, CarFront, Check, LockKeyhole, Route } from 'lucide-react';
import { MANUAL_QUALIFICATION, MANUAL_QUALIFICATION_HOME } from './qualification.js';

const ICONS = { theory: BookOpen, yard: CarFront, road: Route };
const DATE = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' });
const score = result => `${result.points}/${result.total ?? 100}`;

export default function Qualification({ progress, lockedStage, track, overview }) {
  const { stages, completed, next } = progress;
  return <main className="shell qualification">
    <header className="intro">
      <div>
        <h1>{track.title}<span>.</span></h1>
        <p>Hoàn thành lần lượt ba phần. Kết quả đã đạt được lưu theo tài khoản.</p>
      </div>
      <span className="qualification-count">{stages.filter(stage => stage.passed).length}/3 phần đã đạt</span>
    </header>
    {overview}
    {lockedStage && <p className="qualification-notice" role="status">Bạn cần đạt {next.title.toLowerCase()} trước khi vào phần {lockedStage.title.toLowerCase()}.</p>}
    <ol className="qualification-stages">
      {stages.map(stage => {
        const Icon = ICONS[stage.kind];
        return <li className="card qualification-stage" key={stage.kind}>
          <div className="qualification-stage-heading"><span className="icon-chip"><Icon size={20} /></span>
            <span className="qualification-status">{stage.passed ? <><Check size={15} /> Đạt</> : !stage.unlocked
              ? <><LockKeyhole size={14} /> Chưa mở</> : stage.latest ? 'Chưa đạt' : 'Sẵn sàng'}</span>
          </div>
          <h2>{stage.title}</h2>
          <p>{stage.detail}</p>
          {stage.passed && <strong>{score(stage.passed)} điểm</strong>}
          {!stage.passed && stage.unlocked && <a className="button exam-primary" href={stage.href}>
            {stage.latest ? 'Thi lại' : 'Vào phần thi'} <ArrowRight size={16} />
          </a>}
          {!stage.passed && stage.latest && <small>Lần gần nhất · {score(stage.latest)} điểm</small>}
        </li>;
      })}
    </ol>
    {completed && <section className="card qualification-summary" aria-labelledby="qualification-results">
      <h2 id="qualification-results">Phiếu kết quả kỳ sát hạch</h2>
      <p>Bạn đã đạt cả ba phần thi trong Trường Lái Ảo.</p>
      <dl>{stages.map(stage => <div key={stage.kind}>
        <dt>{stage.title}</dt>
        <dd>{score(stage.passed)} điểm · {DATE.format(new Date(stage.passed.date))}</dd>
      </div>)}</dl>
      {track !== MANUAL_QUALIFICATION && <a className="button button-light" href={MANUAL_QUALIFICATION_HOME}>Hồ sơ học B số sàn</a>}
    </section>}
    {lockedStage && <a className="button button-light" href={track.home}>Về kỳ sát hạch</a>}
  </main>;
}
