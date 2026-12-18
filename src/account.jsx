import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createClient } from '@supabase/supabase-js';
import { UserRound, X } from 'lucide-react';
import { createProgressStore, readHistory } from './progress.js';

const facebookEnabled = import.meta.env.VITE_SUPABASE_FACEBOOK_ENABLED === 'true';
const callbackError = [location.search, location.hash.slice(1)].map(value=>new URLSearchParams(value))
  .find(info=>info.has('error')||info.has('error_code'));
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase = url && key ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null;
const googleEnabled = import.meta.env.VITE_SUPABASE_GOOGLE_ENABLED === 'true';
const Account = createContext(null);
export const useProgress = () => useContext(Account);

const PAGE_SIZE = 500;
const NETWORK_ERROR = 'Chưa kết nối được Supabase. Tiến độ mới đang lưu trên thiết bị này.';

export async function yardAttempts(attemptId) {
  const { data, error } = await (attemptId
    ? supabase.rpc('truong_lai_start_yard_attempt', { attempt_id: attemptId })
    : supabase.rpc('truong_lai_yard_attempts_remaining'));
  if (error) throw error;
  return data;
}

export async function datRpc(action, params) {
  const { data, error } = await supabase.rpc(`truong_lai_dat_${action}`, params);
  if (error) throw error;
  return data;
}

export async function deliveryRpc(action, params) {
  const { data, error } = await supabase.rpc(`truong_lai_c1_delivery_${action}`, params);
  if (error) throw error;
  return data;
}

export async function manualProfile(enroll = false) {
  const { data, error } = await supabase.rpc(enroll ? 'truong_lai_enroll_manual_profile' : 'truong_lai_manual_profile');
  if (error) throw error;
  return data;
}

export function AccountProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(!supabase);
  const [status, setStatus] = useState('loading');
  const [retry, setRetry] = useState(0);
  const user = session?.user ?? null;
  const userId = user?.id ?? null;
  const guest = useMemo(() => createProgressStore(window.localStorage), []);
  const store = useMemo(() => userId ? createProgressStore(window.localStorage, userId) : guest, [guest, userId]);
  const records = useSyncExternalStore(store.subscribe, store.getSnapshot);

  useEffect(() => {
    const refresh = event => store.refresh(event.key);
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [store]);

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setAuthReady(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    let stopped = false;
    let working = false;
    let queued = false;
    let timer;
    const controller = new AbortController();
    setStatus('loading');

    async function sync() {
      if (stopped) return;
      if(!navigator.onLine){setStatus('error');return}
      if (working) {
        queued = true;
        return;
      }
      working = true;
      try {
        const rows = store.getPending();
        for (let i = 0; i < rows.length && !stopped; i += 100) {
          const { error } = await supabase.rpc('truong_lai_save_progress', { owner: userId, records: rows.slice(i, i + 100) }).abortSignal(controller.signal);
          if (error) throw error;
        }
        for (let offset = 0; !stopped; offset += PAGE_SIZE) {
          const { data, error } = await supabase.from('truong_lai_progress').select('record_key,value,changed_at')
            .eq('user_id', userId).order('record_key').range(offset, offset + PAGE_SIZE - 1).abortSignal(controller.signal);
          if (error) throw error;
          if (stopped) return;
          store.acceptRemote(data);
          if (data.length < PAGE_SIZE) break;
        }
        if (!stopped) setStatus('synced');
      } catch {
        if (!stopped) setStatus('error');
      } finally {
        working = false;
        if (queued) {
          queued = false;
          schedule();
        }
      }
    }

    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(sync, 300);
    }
    function localChange() {
      if (store.getPending().length) schedule();
    }
    const unsubscribe = store.subscribe(localChange);
    window.addEventListener('online', schedule);
    window.addEventListener('focus', schedule);
    sync();
    return () => {
      stopped = true;
      controller.abort();
      unsubscribe();
      clearTimeout(timer);
      window.removeEventListener('online', schedule);
      window.removeEventListener('focus', schedule);
    };
  }, [retry, store, userId]);

  return <Account.Provider value={{ user, authReady, records, store, guest, status, retry: () => setRetry(value => value + 1) }}>
    {children}
  </Account.Provider>;
}

// Keep unverified password identities out of the real-email namespace used by Google.
const PASSWORD_DOMAIN = '@email.truonglaiao.example';
async function passwordIdentity(email) {
  const value = new TextEncoder().encode(email);
  const hash = await crypto.subtle.digest('SHA-256', value);
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('') + PASSWORD_DOMAIN;
}

function authError(error) {
  if (error?.message?.includes('truong_lai_google_account_exists')) {
    return 'Email này đã có tài khoản Google. Bấm Tiếp tục với Google để dùng lại tài khoản.';
  }
  if (/existing_social_account/.test(error?.message)) return 'Email này đã dùng Google hoặc Facebook. Hãy đăng nhập bằng phương thức cũ.';
  if (/existing_password_account/.test(error?.message)) return 'Đăng nhập bằng mật khẩu trước, sau đó liên kết Facebook trong Tài khoản.';
  if (/facebook_email_required|email.*(missing|required|not found|not provided)/i.test(error?.message)) return 'Hãy xác nhận email trên Facebook và cho phép chia sẻ email, hoặc dùng phương thức đăng nhập khác.';
  const messages = {
    manual_linking_disabled: 'Máy chủ chưa bật liên kết tài khoản.',
    identity_already_exists: 'Facebook này đã liên kết với một tài khoản.',
    access_denied: 'Bạn đã hủy đăng nhập.',
    invalid_credentials: 'Email hoặc mật khẩu chưa đúng.',
    user_already_exists: 'Email này đã có tài khoản mật khẩu. Hãy chọn Đăng nhập.',
    email_not_confirmed: 'Dự án Supabase đang yêu cầu xác nhận email.',
    weak_password: 'Mật khẩu chưa đạt yêu cầu.',
    email_provider_disabled: 'Dự án Supabase chưa bật đăng nhập bằng email.',
    over_request_rate_limit: 'Có quá nhiều yêu cầu. Hãy thử lại sau.',
  };
  return messages[error?.code] ?? 'Không thực hiện được yêu cầu. Hãy kiểm tra kết nối và thử lại.';
}

export function HistoryList({ entries, detail }) {
  if (!entries.length) return <p>Chưa có lượt thi nào.</p>;
  const labels = { theory: 'Lý thuyết', yard: 'Sa hình', road: 'Đường trường' };
  return <ul>{entries.map(entry => <li key={entry.key}>
    <strong>{labels[entry.kind]} · {entry.title ?? entry.vehicle}</strong>
    <span>{entry.passed ? 'Đạt' : 'Trượt'} · {entry.points}/{entry.total ?? 100} điểm
      {entry.faults != null && ' · ' + entry.faults + ' lỗi'}</span>
    {detail && <span>{detail(entry)}</span>}
    <time dateTime={entry.date}>{new Date(entry.date).toLocaleString('vi-VN')}</time>
  </li>)}</ul>;
}

function socialAvatar(user) {
  const identity = user.identities?.find(item => ['google','facebook'].includes(item.provider));
  if (!identity && !['google','facebook'].includes(user.app_metadata?.provider)) return null;

  const candidates = [identity?.identity_data?.avatar_url, identity?.identity_data?.picture,
    user.user_metadata?.avatar_url, user.user_metadata?.picture];
  for (const candidate of candidates) {
    if (typeof candidate !== 'string' || !URL.canParse(candidate)) continue;
    const url = new URL(candidate);
    if (url.protocol === 'https:' &&
      (url.hostname === 'googleusercontent.com' || url.hostname.endsWith('.googleusercontent.com') || url.hostname.endsWith('.fbcdn.net') || url.hostname === 'graph.facebook.com')) return url.href;
  }
  return null;
}

function AccountAvatar({ user }) {
  const url = socialAvatar(user);
  const [failedUrl, setFailedUrl] = useState(null);
  return <span className="account-avatar" aria-hidden="true">
    <svg viewBox="0 0 32 32" fill="currentColor">
      <circle cx="16" cy="12" r="6" />
      <path d="M3 32v-2a13 10 0 0 1 26 0v2Z" />
    </svg>
    {url && url !== failedUrl && <img src={url} alt="" referrerPolicy="no-referrer" onError={() => setFailedUrl(url)} />}
  </span>;
}

function GoogleLogo() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
    <path fill="#4285F4" d="M43.61 24.46c0-1.36-.12-2.67-.34-3.93H24v7.43h11a9.4 9.4 0 0 1-4.08 6.17v5.14h6.61c3.86-3.56 6.08-8.79 6.08-14.81Z" />
    <path fill="#34A853" d="M24 44c5.51 0 10.13-1.83 13.51-4.73l-6.61-5.14c-1.83 1.23-4.17 1.95-6.9 1.95-5.32 0-9.83-3.59-11.44-8.42H5.74v5.3A20 20 0 0 0 24 44Z" />
    <path fill="#FBBC05" d="M12.56 27.66a12 12 0 0 1 0-7.32v-5.3H5.74a20 20 0 0 0 0 17.92l6.82-5.3Z" />
    <path fill="#EA4335" d="M24 11.92c3 0 5.69 1.03 7.8 3.05l5.85-5.85A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.74 15.04l6.82 5.3C14.17 15.51 18.68 11.92 24 11.92Z" />
  </svg>;
}

export function AccountButton({ openRequest }) {
  const dialog = useRef(null);
  const { user, records, store, guest, status, retry } = useProgress();
  const [creating, setCreating] = useState(() => new URLSearchParams(window.location.search).get('account') === 'register');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(()=>callbackError ? {error:true,text:authError({
    code:callbackError.get('error_code')||callbackError.get('error'),message:callbackError.get('error_description')
  })}:null);
  const facebook=user?.identities?.find(i=>i.provider==='facebook');
  const canRemove=user?.identities?.some(i=>i.provider==='email'||(googleEnabled&&i.provider==='google'));
  const email = user?.email?.endsWith(PASSWORD_DOMAIN) ? user.user_metadata?.login_email : user?.email;
  const hasGuest = Object.keys(guest.getSnapshot()).some(record => !Object.hasOwn(records, record));
  const feedback = message && <p role={message.error ? 'alert' : 'status'}
    className={'account-message' + (message.error ? ' account-error' : '')}>{message.text}</p>;

  useEffect(() => {
    const account = new URLSearchParams(window.location.search).get('account');
    if ((openRequest || callbackError || account === 'register' || account === 'login') && !dialog.current.open) dialog.current.showModal();
  }, [openRequest]);

  async function withRequest(action) {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try { await action(); }
    catch (error) { setMessage({ text: authError(error), error: true }); }
    finally { setBusy(false); }
  }

  function signIn(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const loginEmail = form.get('email').trim().toLowerCase();
    withRequest(async () => {
      const email = await passwordIdentity(loginEmail);
      const password = form.get('password');
      const response = creating
        ? await supabase.auth.signUp({ email, password, options: { data: { login_email: loginEmail } } })
        : await supabase.auth.signInWithPassword({ email, password });
      if (response.error) throw response.error;
      if (!response.data.session) setMessage({ text: 'Dự án Supabase đang yêu cầu xác nhận email.' });
    });
  }

  function unlinkFacebook(){
    if(!facebook||!canRemove||!window.confirm('Hủy liên kết Facebook? Bạn cần dùng phương thức khác để đăng nhập.'))return;
    withRequest(async()=>{
      const {error}=await supabase.auth.unlinkIdentity(facebook);
      if(error)throw error;
      const refreshed=await supabase.auth.refreshSession();
      if(refreshed.error)throw refreshed.error;
      setMessage({text:'Đã hủy liên kết Facebook.'});
    });
  }

  function socialLogin(provider, link=false) {
    withRequest(async () => {
      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      const request={provider,options:{redirectTo,skipBrowserRedirect:true,
        ...(provider==='facebook' && {scopes:'email,public_profile'})}};
      const {data,error}=link ? await supabase.auth.linkIdentity(request) : await supabase.auth.signInWithOAuth(request);
      if (error) throw error;
      window.location.assign(data.url);
    });
  }

  return <>
    <button type="button" className="account-link" aria-label="Tài khoản" onClick={() => {
      if(!callbackError)setMessage(null);
      dialog.current.showModal();
    }}>
      {user ? <AccountAvatar key={user.id} user={user} /> : <UserRound size={17} aria-hidden="true" />}
      <span className="account-label">{user ? 'Tài khoản' : 'Đăng nhập'}</span>
    </button>
    <dialog ref={dialog} className="help account-dialog" aria-labelledby="account-title">
      <div className="help-heading"><h2 id="account-title">{user ? 'Tài khoản của bạn' : creating ? 'Tạo tài khoản' : 'Đăng nhập'}</h2>
        <form method="dialog"><button aria-label="Đóng tài khoản" className="button button-light"><X size={19} /></button></form>
      </div>
      {!supabase ? <p>Chưa cấu hình Supabase. Bạn vẫn có thể luyện và lưu trên thiết bị này.</p> : user ? <>
        <div className="account-profile">
          <AccountAvatar key={user.id} user={user} />
          <div>{user.user_metadata?.full_name && <strong>{String(user.user_metadata.full_name)}</strong>}
          <p className="account-email">{email||'Chưa có email'}</p></div>
        </div>
        <p role="status">{status === 'error' ? NETWORK_ERROR : status === 'synced' ? 'Đã kết nối đồng bộ tiến độ.' : 'Đang tải tiến độ tài khoản…'}</p>
        <div className="account-actions">
          {facebookEnabled && (facebook ? canRemove ?
            <button className="button button-light" disabled={busy} onClick={unlinkFacebook}>Hủy liên kết Facebook</button>
            : <small>Facebook là cách đăng nhập duy nhất đang bật.</small>
            : <button className="button button-light" disabled={busy} onClick={()=>socialLogin('facebook',true)}>Liên kết Facebook</button>)}
          {status === 'error' && <button type="button" className="button button-light" onClick={retry}>Thử đồng bộ lại</button>}
          {status === 'synced' && hasGuest && <button type="button" className="button button-light" onClick={() => {
            const count = store.importMissing(guest.getSnapshot());
            setMessage({ text: count ? 'Đã nhập tiến độ khách vào tài khoản.' : 'Tài khoản đã có tiến độ này.' });
          }}>Nhập tiến độ khách trên thiết bị</button>}
          <button type="button" className="button button-light" disabled={busy} onClick={() => withRequest(async () => {
            const { error } = await supabase.auth.signOut({ scope: 'local' });
            if (error) throw error;
            setCreating(false);
          })}>Đăng xuất</button>
        </div>
        {feedback}
      </> : <>
        <form className="account-form" onSubmit={signIn}>
          <label>Email<input type="email" name="email" maxLength={254} autoComplete="email" required /></label>
          <label>Mật khẩu<input type="password" name="password" autoComplete={creating ? 'new-password' : 'current-password'} minLength={creating ? 8 : undefined} required /></label>
          <button className="button account-primary" type="submit" disabled={busy}>{creating ? 'Tạo tài khoản bằng email' : 'Đăng nhập bằng email'}</button>
        </form>
        {feedback}
        <div className="account-alternatives">
          <button className="button button-light account-google" type="button" disabled={busy || !googleEnabled} onClick={()=>socialLogin('google')}>
            <GoogleLogo /> Tiếp tục với Google
          </button>
          {facebookEnabled&&<>
            <button className="button account-google" style={{background:'#145bcc',color:'white'}} type="button"
              disabled={busy} onClick={()=>socialLogin('facebook')}>Tiếp tục với Facebook</button>
            <small>Đã chơi bằng mật khẩu? Đăng nhập trước rồi liên kết Facebook trong Tài khoản để giữ tiến độ.</small>
          </>}
          <a className="account-mode-link" href={'?account=' + (creating ? 'login' : 'register') + window.location.hash} onClick={event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (busy) return;
            setCreating(!creating);
            setMessage(null);
          }}>
            {creating ? 'Tôi đã có tài khoản' : 'Tạo tài khoản'}
          </a>
        </div>
        {!googleEnabled && <p>Google chưa được bật trên Supabase.</p>}
      </>}
      <section className="exam-history" aria-label="Lịch sử thi"><h3>Lịch sử thi</h3><HistoryList entries={readHistory(records)} /></section>
    </dialog>
  </>;
}

export async function careerRpc(params) {
  const {data,error} = await supabase.rpc('vdo_career',params);
  if (error) throw error;
  return data;
}

export async function socialRpc(action,peer,value,nonce){
  const {data,error}=await supabase.rpc('vdo_social',{p_action:action,p_peer:peer,p_value:value,p_nonce:nonce});
  if(error)throw error;
  return data;
}

export async function maintenanceRpc(vehicle){
  const {data,error}=await supabase.rpc('vdo_maintenance',{p_vehicle:vehicle});
  if(error)throw error;
  return data;
}
