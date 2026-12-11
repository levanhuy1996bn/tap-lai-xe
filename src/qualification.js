import { HISTORY_PREFIX } from './progress.js';
import { VEHICLES } from './vehicles.js';

export const QUALIFICATION_ID = 'hang-b';
export const QUALIFICATION_HOME = '#ky-sat-hach';
export const QUALIFICATION_STAGES = [
  { kind: 'theory', title: 'Lý thuyết', href: '#ky-sat-hach/ly-thuyet', detail: 'Đề ngẫu nhiên · 30 câu · 20 phút' },
  { kind: 'yard', title: 'Sa hình', href: '#ky-sat-hach/sa-hinh', detail: '11 bài liên hoàn · 18 phút' },
  { kind: 'road', title: 'Đường trường', href: '#ky-sat-hach/duong-truong', detail: 'Tuyến 460 m · 4 hiệu lệnh' },
];

export const MANUAL_QUALIFICATION_ID = 'hang-b-so-san';
export const MANUAL_QUALIFICATION_HOME = '#ho-so-b-so-san';
export const AUTOMATIC_QUALIFICATION_HOME = '#ky-sat-hach/b-so-tu-dong';

function qualificationTrack(id, home, title, transmission) {
  return { id, home, title, transmission, stages: QUALIFICATION_STAGES.map(stage => ({
    ...stage, href: home + stage.href.slice(QUALIFICATION_HOME.length),
  })) };
}

export const BASE_QUALIFICATION = qualificationTrack(QUALIFICATION_ID, QUALIFICATION_HOME, 'Kỳ sát hạch hạng B');
export const AUTOMATIC_QUALIFICATION = qualificationTrack(QUALIFICATION_ID, AUTOMATIC_QUALIFICATION_HOME,
  'Kỳ sát hạch B số tự động', 'automatic');
export const MANUAL_QUALIFICATION = qualificationTrack(MANUAL_QUALIFICATION_ID, MANUAL_QUALIFICATION_HOME,
  'Kỳ sát hạch B số sàn', 'manual');
export const QUALIFICATION_TRACKS = [BASE_QUALIFICATION, AUTOMATIC_QUALIFICATION, MANUAL_QUALIFICATION];

export function manualProfileProgress(profile, targets) {
  const enrolled = Boolean(profile?.enrolled_at);
  const alreadyManual = Boolean(profile?.already_manual) && !enrolled;
  return {
    enrolled, alreadyManual,
    canEnroll: !enrolled && !alreadyManual && Boolean(profile?.automatic_passed) && profile.automatic >= targets.automatic,
    examOpen: enrolled && profile.manual >= targets.manual,
  };
}

export function resultTransmission(entry) {
  const id = entry.vehicleId === 'electric' ? 'vf5' : entry.vehicleId;
  const model = VEHICLES.find(vehicle => id ? vehicle.id === id : vehicle.label === entry.vehicle);
  return model?.licence === 'C1' ? undefined : model ? model.transmission ?? 'automatic' : undefined;
}

export function qualificationProgress(records, track = BASE_QUALIFICATION) {
  const { id, transmission, stages: configuredStages } = track;
  const results = new Map(configuredStages.map(({ kind }) => [kind, { passed: null, latest: null }]));
  for (const [key, { value }] of Object.entries(records)) {
    if (!key.startsWith(HISTORY_PREFIX) || value?.qualification !== id) continue;
    const step = results.get(value.kind);
    if (!step) continue;
    if (transmission && value.kind !== 'theory' && resultTransmission(value) !== transmission) continue;
    if (!step.latest || value.date > step.latest.date) step.latest = value;
    if (value.passed && (!step.passed || value.date < step.passed.date)) step.passed = value;
  }
  let unlocked = true;
  const stages = configuredStages.map(stage => {
    const step = results.get(stage.kind);
    const result = { ...stage, ...step, unlocked };
    unlocked = unlocked && Boolean(step.passed);
    return result;
  });
  return { stages, completed: unlocked, next: stages.find(stage => !stage.passed) };
}
