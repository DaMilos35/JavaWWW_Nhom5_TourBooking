const GOOGLE_GSI_SRC = 'https://accounts.google.com/gsi/client';
const FACEBOOK_SDK_SRC = 'https://connect.facebook.net/en_US/sdk.js';

export class OAuthConfigError extends Error {
  constructor(provider, message) {
    super(message);
    this.name = 'OAuthConfigError';
    this.provider = provider;
  }
}

function loadScriptOnce(id, src) {
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(id);
    if (existing) {
      if (existing.dataset.loaded === 'true') {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error(`Không tải được SDK từ ${src}`)), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.id = id;
    script.src = src;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      script.dataset.loaded = 'true';
      resolve();
    };
    script.onerror = () => reject(new Error(`Không tải được SDK từ ${src}`));
    document.head.appendChild(script);
  });
}

export async function getGoogleAccessToken() {
  const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  if (!clientId) {
    throw new OAuthConfigError(
      'google',
      'Chưa cấu hình VITE_GOOGLE_CLIENT_ID. Hãy thêm Client ID từ Google Cloud Console vào .env / Vercel.'
    );
  }
  await loadScriptOnce('google-gsi-script', GOOGLE_GSI_SRC);
  if (!window.google?.accounts?.oauth2) {
    throw new Error('Google Identity Services chưa sẵn sàng.');
  }

  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      callback: (response) => {
        if (response?.error) {
          reject(new Error(response.error_description || 'Đăng nhập Google bị hủy hoặc thất bại.'));
          return;
        }
        if (!response?.access_token) {
          reject(new Error('Không nhận được access token từ Google.'));
          return;
        }
        resolve(response.access_token);
      },
      error_callback: (err) => {
        reject(new Error(err?.message || 'Cửa sổ đăng nhập Google đã bị đóng hoặc bị chặn popup.'));
      },
    });
    client.requestAccessToken({ prompt: 'select_account' });
  });
}

let fbInitializedAppId = '';

export async function getFacebookAccessToken() {
  const appId = (import.meta.env.VITE_FACEBOOK_APP_ID || '').trim();
  if (!appId) {
    throw new OAuthConfigError(
      'facebook',
      'Chưa cấu hình VITE_FACEBOOK_APP_ID. Hãy thêm App ID từ Meta for Developers vào .env / Vercel.'
    );
  }
  await loadScriptOnce('facebook-jssdk', FACEBOOK_SDK_SRC);
  if (!window.FB) {
    throw new Error('Facebook SDK chưa sẵn sàng.');
  }
  if (fbInitializedAppId !== appId) {
    window.FB.init({
      appId,
      cookie: true,
      xfbml: false,
      version: 'v19.0',
    });
    fbInitializedAppId = appId;
  }

  return new Promise((resolve, reject) => {
    window.FB.login(
      (response) => {
        const token = response?.authResponse?.accessToken;
        if (!token) {
          reject(new Error('Đăng nhập Facebook đã bị hủy hoặc chưa cấp quyền.'));
          return;
        }
        resolve(token);
      },
      { scope: 'public_profile,email' }
    );
  });
}

export async function requestOAuthToken(provider) {
  return provider === 'facebook' ? getFacebookAccessToken() : getGoogleAccessToken();
}
