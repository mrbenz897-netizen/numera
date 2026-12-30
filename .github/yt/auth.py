"""Exchange a Google auth code (owner pasted the redirect URL) for a refresh token.
The token is encrypted with .github/yt/tokbox.pub (only the bot's private key can open it) and uploaded as an artifact; nothing secret is printed."""
import os, json, urllib.request, urllib.parse, subprocess, sys
raw = os.environ['CODE'].strip()
code = urllib.parse.parse_qs(urllib.parse.urlparse(raw).query).get('code', [raw])[0]
body = urllib.parse.urlencode({'code': code, 'client_id': os.environ['YT_CLIENT_ID'], 'client_secret': os.environ['YT_CLIENT_SECRET'],
                               'redirect_uri': 'https://developers.google.com/oauthplayground', 'grant_type': 'authorization_code'}).encode()
try:
    t = json.loads(urllib.request.urlopen(urllib.request.Request('https://oauth2.googleapis.com/token', body), timeout=30).read())
except urllib.error.HTTPError as e:
    print('EXCHANGE FAILED', e.code, e.read().decode()[:300]); sys.exit(1)
print('SCOPES', t.get('scope')); print('HAS_REFRESH', bool(t.get('refresh_token')))
A = {'Authorization': 'Bearer ' + t['access_token']}
try:
    ch = json.loads(urllib.request.urlopen(urllib.request.Request('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true', headers=A), timeout=30).read())
    for c in ch.get('items', []): print('CHANNEL', c['snippet']['title'], c['statistics'])
except Exception as e:
    print('CHANNEL ?', e)
open('/tmp/rt', 'w').write(t.get('refresh_token', ''))
os.makedirs('out', exist_ok=True)
subprocess.run(['openssl', 'pkeyutl', '-encrypt', '-pubin', '-inkey', '.github/yt/tokbox.pub', '-pkeyopt', 'rsa_padding_mode:oaep', '-in', '/tmp/rt', '-out', 'out/rt.enc'], check=True)
os.remove('/tmp/rt')
