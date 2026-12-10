"""Telegram daily post: sends today's item (Asia/Riyadh date) from queue.json to @calcrely_ar.
Token comes from the TELEGRAM_BOT_TOKEN secret. No repo changes. DRY=1 only checks."""
import os, json, sys, datetime, urllib.request, urllib.parse, uuid
HERE = os.path.dirname(os.path.abspath(__file__))
CHAT = '@calcrely_ar'
T = os.environ.get('TELEGRAM_BOT_TOKEN', '').strip()
if not T: sys.exit('no TELEGRAM_BOT_TOKEN')
today = (sys.argv[1] if len(sys.argv) > 1 else
         (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=3)).date().isoformat())
items = [q for q in json.load(open(os.path.join(HERE, 'queue.json'))) if q['date'] == today]
left = [q for q in json.load(open(os.path.join(HERE, 'queue.json'))) if q['date'] > today]
print('today', today, '| items', len(items), '| still queued', len(left))

def call(method, data=None, files=None):
    url = f'https://api.telegram.org/bot{T}/{method}'
    if files:
        b = uuid.uuid4().hex; body = b''
        for k, v in (data or {}).items():
            body += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
        for k, (fn, content, mime) in files.items():
            body += f'--{b}\r\nContent-Disposition: form-data; name="{k}"; filename="{fn}"\r\nContent-Type: {mime}\r\n\r\n'.encode() + content + b'\r\n'
        body += f'--{b}--\r\n'.encode()
        req = urllib.request.Request(url, body, {'Content-Type': f'multipart/form-data; boundary={b}'})
    else:
        req = urllib.request.Request(url, urllib.parse.urlencode(data or {}).encode())
    try: r = json.load(urllib.request.urlopen(req, timeout=180))
    except urllib.error.HTTPError as e: r = json.load(e)
    if not r.get('ok'): sys.exit(f"{method} failed: {r.get('description')}")
    return r['result']

me = call('getMe'); print('bot', me['username'])
if os.environ.get('DRY') == '1' or not items: sys.exit(0)
for q in items:
    if q.get('video'):
        vid = urllib.request.urlopen(q['video'], timeout=180).read()
        m = call('sendVideo', {'chat_id': CHAT, 'caption': q['text'], 'parse_mode': 'HTML', 'supports_streaming': 'true',
                               'width': '1080', 'height': '1920'},
                 {'video': (q['video'].rsplit('/', 1)[1], vid, 'video/mp4')})
    elif q.get('photo'):
        m = call('sendPhoto', {'chat_id': CHAT, 'photo': q['photo'], 'caption': q['text'], 'parse_mode': 'HTML'})
    else:
        url = next((w for w in q['text'].split() if w.startswith('https://calcrely.com')), 'https://calcrely.com/ar/')
        m = call('sendMessage', {'chat_id': CHAT, 'text': q['text'], 'parse_mode': 'HTML',
                                 'link_preview_options': json.dumps({'url': url, 'prefer_large_media': True})})
    print('posted message', m['message_id'])
if len(left) < 4: print('::warning::Telegram queue almost empty:', len(left), 'left')
