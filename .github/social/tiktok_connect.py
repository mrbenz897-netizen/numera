"""Exchange a TikTok one-time code (issue body) for tokens and store the refresh token encrypted as TIKTOK_REFRESH_<LANG>."""
import importlib.util, json, os, sys, urllib.parse, urllib.request

spec = importlib.util.spec_from_file_location('publish', os.path.join(os.path.dirname(__file__), 'publish.py'))
pub = importlib.util.module_from_spec(spec); spec.loader.exec_module(pub)

lang = 'de' if os.environ.get('TITLE', '').strip().lower().endswith('de') else 'ar'
code = (os.environ.get('CODE') or '').strip()
for k in ('TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET', 'SOCIAL_STATE_KEY'):
    if not os.environ.get(k):
        print(f'❌ السر {k} مش موجود في GitHub Secrets'); sys.exit(1)
if not code:
    print('❌ مفيش كود في الرسالة'); sys.exit(1)
data = urllib.parse.urlencode({'client_key': os.environ['TIKTOK_CLIENT_KEY'], 'client_secret': os.environ['TIKTOK_CLIENT_SECRET'],
                               'code': code, 'grant_type': 'authorization_code',
                               'redirect_uri': 'https://calcrely.com/connect/tiktok.html'}).encode()
req = urllib.request.Request('https://open.tiktokapis.com/v2/oauth/token/', data=data,
                             headers={'Content-Type': 'application/x-www-form-urlencoded'})
try:
    t = json.load(urllib.request.urlopen(req, timeout=60))
except urllib.error.HTTPError as e:
    t = {'error': e.code, 'error_description': e.read().decode()[:300]}
if not t.get('refresh_token'):
    print('❌ تيك توك رفض الكود:', t.get('error'), t.get('error_description', '')); sys.exit(1)
tk = pub.Tokens('/tmp/tokens.enc')
tk.put('TIKTOK_REFRESH_' + lang.upper(), t['refresh_token'])
tk.save()
print(f"✅ تيك توك {'الألماني' if lang == 'de' else 'العربي'} اتربط بالحارس. الصلاحيات: {t.get('scope')}")
