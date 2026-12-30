#!/usr/bin/env python3
# Note: GitHub delays scheduled runs (often 60-90 min); a push touching this file starts a run at once.
"""Social publish guard — posts queued videos to our own accounts (official APIs only).

Queue:  .github/social/queue.json  (list of items, see README.md)
State:  orphan branch `social-state` -> posted.json (+ tokens.enc, refreshed tokens, encrypted)
Rules:
  * a platform whose secrets are missing is SKIPPED (never an error) -> platforms switch on one by one
  * an item is posted only between its time (`at`, Saudi time) and 48 h later (no surprise late posts)
  * every platform gets max 3 attempts (one per run); after the 3rd failure the run fails -> GitHub e-mails the owner
  * TikTok = upload to the TikTok inbox (owner finishes in the app); Snapchat/WhatsApp = reminder issue (no public API)
Stdlib only. `--dry-run` prints the plan and calls nothing.
"""
import argparse, uuid, base64, hashlib, json, os, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

KSA = timezone(timedelta(hours=3))
TG_CHAT = '@calcrely_ar'
GRAPH = 'https://graph.facebook.com/' + os.environ.get('GRAPH_VERSION', 'v25.0')
THREADS = 'https://graph.threads.net/v1.0'
WINDOW_H = 48
GAP_H = 14  # max hours without a YouTube upload per channel (only for channels outside PLAN)
# Fixed daily plan (KSA): same times every day, 2 h between platforms, videos and image posts mixed.
# Each slot posts the next unposted item for that platform: newest trend videos (auto-*) first, then the pool by date.
PLAN = {   # AR: only 09:00-23:00 KSA (when the Arab audience is awake), a post every 75 min, each platform twice a day
    ('ar', 'facebook'): [('09:00', 'video'), ('16:30', 'image'), ('20:30', 'video')],   # 3rd slot 29 Dec: FB 'views on new posts' goal (Egypt prime time 19:30)
    ('ar', 'instagram'): [('10:15', 'video'), ('17:45', 'image')],
    ('ar', 'tiktok'): [('11:30', 'video'), ('19:00', 'video')],
    ('ar', 'youtube'): [('12:45', 'video'), ('20:15', 'video')],
    ('ar', 'telegram'): [('14:00', 'any'), ('21:30', 'any')],
    ('ar', 'threads'): [('15:15', 'any'), ('22:45', 'any')],
    # no public API: the guard DMs the owner on Telegram (video + text with a copy button) at these times
    ('ar', 'whatsapp'): [('12:00', 'video'), ('21:00', 'video')],
    ('ar', 'snapchat'): [('13:30', 'video'), ('18:30', 'video')],
    # foreign channels in THEIR daytime (= night in Saudi)
    ('en', 'youtube'): [('17:00', 'video'), ('03:00', 'video')],   # 9 am / 7 pm New York
    ('de', 'youtube'): [('10:00', 'video'), ('20:00', 'video')],   # 8 / 18 Uhr Berlin
}
SLOT_WIN_H = 1.25   # a slot can still be served up to 75 min late (GitHub delays scheduled runs)
DIALECT = {('ar', 'facebook'): 'eg'}  # Facebook audience = Egyptians: only Egyptian-dialect items (dialect='eg'); all others get Saudi/Gulf items
POOL_ALIAS = {'telegram': 'facebook'}  # Telegram also uses every AR item made for Facebook
POOL_FROM = '2026-12-13 00:00'  # older queue items were handled by the old date rule
PLAN_FROM = '2026-12-13 21:30'  # first slot of the plan


def plan_slots(items, state, now):
    """(item id, platform) pairs to post now according to PLAN; records the slot in state['_slots']."""
    slots, out = state.setdefault('_slots', {}), set()
    for (lang, p), plan in PLAN.items():
        for hm, kind in plan:
            for back in (0, 1):
                t = datetime.strptime(f'{(now - timedelta(days=back)).date()} {hm}', '%Y-%m-%d %H:%M').replace(tzinfo=KSA)
                key = f'{lang}:{p}:{t:%Y-%m-%d %H:%M}'
                if not (t <= now <= t + timedelta(hours=SLOT_WIN_H)) or f'{t:%Y-%m-%d %H:%M}' < PLAN_FROM:
                    continue
                if key in slots:
                    if not state.get(slots[key], {}).get(p, {}).get('ok') and state.get(slots[key], {}).get(p, {}).get('tries', 0) < MAX_TRIES:
                        out.add((slots[key], p))   # retry the same item inside its slot
                    continue
                pool = [it for it in items if it.get('lang') == lang and it['at'] >= POOL_FROM
                        and not (p == 'youtube' and it.get('youtube_long'))   # long videos keep their own time, never use a Shorts slot
                        and (p in it['platforms'] or POOL_ALIAS.get(p) in it['platforms'])
                        and not state.get(it['id'], {}).get(p, {}).get('ok')
                        and state.get(it['id'], {}).get(p, {}).get('tries', 0) < MAX_TRIES
                        and (it['id'], p) not in out
                        and (kind == 'any' or (kind == 'video') == bool(it.get('video')))
                        and it.get('dialect', 'sa') == DIALECT.get((lang, p), 'sa')]
                pool.sort(key=lambda it: (0 if it['id'].startswith('auto-') else 1, it['at']))
                if pool:
                    slots[key] = pool[0]['id']; out.add((pool[0]['id'], p))
                    print(f'SLOT {key} -> {pool[0]["id"]}')
                else:
                    print(f'SLOT {key}: nothing left in the pool')
    return out
MAX_TRIES = 3
ACCOUNTS = {  # platform -> languages we have accounts for
    'youtube': ['ar', 'de', 'en'], 'telegram': ['ar'], 'facebook': ['ar', 'de'], 'instagram': ['ar', 'de'],
    'threads': ['ar', 'de'], 'tiktok': ['ar', 'de'], 'snapchat': ['ar'], 'whatsapp': ['ar']}
BIO = {'ar': '🔗 الحاسبة ببلاش على calcrely.com', 'de': '🔗 Link in der Bio', 'en': '🔗 Link in bio'}
E = os.environ.get


class Skip(Exception):
    """Missing credentials: not an error."""


# ---------------------------------------------------------------- HTTP
def http(method, url, data=None, headers=None, raw=None, timeout=300):
    headers = dict(headers or {})
    body = None
    if raw is not None:
        body = raw
    elif data is not None:
        if headers.get('Content-Type') == 'application/json':
            body = json.dumps(data).encode()
        else:
            body = urllib.parse.urlencode(data).encode()
            headers.setdefault('Content-Type', 'application/x-www-form-urlencoded')
    req = urllib.request.Request(url, data=body, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            txt = r.read().decode('utf-8', 'replace')
            return r.status, (json.loads(txt) if txt.strip().startswith(('{', '[')) else txt), dict(r.headers)
    except urllib.error.HTTPError as e:
        txt = e.read().decode('utf-8', 'replace')[:600]
        raise RuntimeError(f'HTTP {e.code} {method} {url.split("?")[0]}: {txt}')


def need(*names):
    vals = [E(n) for n in names]
    if not all(vals):
        raise Skip('missing ' + ', '.join(n for n, v in zip(names, vals) if not v))
    return vals


def poll(fn, ok, bad=('ERROR', 'EXPIRED'), tries=40, wait=15):
    for _ in range(tries):
        s = fn()
        if s in ok:
            return s
        if s in bad:
            raise RuntimeError(f'media processing failed: {s}')
        time.sleep(wait)
    raise RuntimeError('media processing timed out')


# ---------------------------------------------------------------- token store (refreshed tokens, encrypted with SOCIAL_STATE_KEY)
class Tokens:
    def __init__(self, path):
        self.path, self.data, self.dirty = path, {}, False
        key = E('SOCIAL_STATE_KEY')
        if key and path and os.path.exists(path) and os.path.getsize(path) > 0:
            out = subprocess.run(['openssl', 'enc', '-d', '-aes-256-cbc', '-pbkdf2', '-a', '-A', '-in', path, '-pass', 'env:SOCIAL_STATE_KEY'],
                                 capture_output=True, text=True)
            if out.returncode == 0:
                self.data = json.loads(out.stdout)
            else:
                print('token store could not be decrypted - using secrets only')

    def get(self, name):
        return self.data.get(name, {}).get('v') or E(name)

    def put(self, name, value):
        self.data[name] = {'v': value, 'at': datetime.now(timezone.utc).isoformat()}
        self.dirty = True

    def age_days(self, name):
        at = self.data.get(name, {}).get('at')
        return 999 if not at else (datetime.now(timezone.utc) - datetime.fromisoformat(at)).days

    def save(self):
        if not (self.dirty and E('SOCIAL_STATE_KEY') and self.path):
            return False
        subprocess.run(['openssl', 'enc', '-aes-256-cbc', '-pbkdf2', '-a', '-A', '-out', self.path, '-pass', 'env:SOCIAL_STATE_KEY'],
                       input=json.dumps(self.data), text=True, check=True)
        return True


# ---------------------------------------------------------------- text per platform
TIKTOK_ONLY_TAGS = {'#fyp', '#foryou', '#foryoupage', '#viral', '#tiktok', '#explore'}
# PLATFORM-RULES.md (owner rule #36): Meta reach rules - no TikTok-style tags, <=5 tags, no links in reel captions,
# AI disclosure on every AI-voiced video (Buffer has no Facebook AI toggle, so it goes in the caption).
AI_NOTE = {'ar': '🎙️ التعليق الصوتي معمول بالذكاء الاصطناعي', 'de': '🎙️ Sprecherstimme KI-generiert',
           'en': '🎙️ AI-generated voiceover'}
# Stars needs 500 page followers for 30 days (status 29 Dec: 4 followers) -> every FB post asks for a follow (not engagement bait: no like/comment/share/tag ask)
FB_FOLLOW = {'ar': '👍 تابع الصفحة عشان توصلك حسبة مفيدة كل يوم', 'de': '👍 Folge der Seite für täglich einen nützlichen Rechen-Tipp',
             'en': '👍 Follow the page for a useful money calculation every day'}


def tags(it, n=5, meta=False):
    hs = it.get('hashtags', [])
    if meta:
        hs = [h for h in hs if h.lower() not in TIKTOK_ONLY_TAGS]
    return ' '.join(hs[:n])


YT_CTA = {
    'ar': '🔔 اشترك في القناة وفعّل الجرس عشان يوصلك كل جديد، ولا تنسى اللايك والمشاركة 👍',
    'de': '🔔 Abonniere den Kanal und aktiviere die Glocke, damit du kein Video verpasst. Liken & Teilen hilft uns sehr 👍',
    'en': '🔔 Subscribe and turn on the bell so you never miss a new video. Like & share if this helped 👍',
}


def yt_extras(desc, it):
    """Every YouTube video: subscribe/bell/like/share line + hashtags as the last line (never forgotten)."""
    desc = desc.rstrip()
    cta = YT_CTA.get(it['lang'], YT_CTA['en'])
    if '🔔' not in desc:
        parts = desc.split('\n\n')
        if parts and parts[-1].lstrip().startswith('#'):
            parts.insert(len(parts) - 1, cta)
        else:
            parts.append(cta)
        desc = '\n\n'.join(parts)
    if '#' not in desc and it.get('hashtags'):
        desc += '\n\n' + tags(it)
    return desc


def text_for(p, it):
    cap, link, lang = it.get('caption', '').strip(), it.get('link', ''), it['lang']
    if p == 'youtube':
        title = it.get('youtube_title') or it['title']
        if not it.get('youtube_long') and '#shorts' not in title.lower() and len(title) + 8 <= 100:
            title += ' #Shorts'
        desc = it.get('youtube_description') or '\n\n'.join(x for x in [cap, link and '👉 ' + link, tags(it)] if x)
        if lang == 'ar' and 't.me/calcrely_ar' not in desc:   # #44: every AR YouTube video points to the Telegram channel (clickable in long-video descriptions)
            tgl = '📢 قناتنا على تيليجرام، حسبة مفيدة كل يوم:\nhttps://t.me/calcrely_ar'
            k = desc.find('⏱️')
            desc = (desc[:k] + tgl + '\n\n' + desc[k:]) if k >= 0 else (desc.rstrip() + '\n\n' + tgl)
        return title[:100], yt_extras(desc, it)[:4900]
    if p == 'facebook':   # no link in the caption: reels -> link is on the end card; image posts -> link goes in the first comment
        ai = AI_NOTE.get(lang, AI_NOTE['en']) if it.get('video') and it.get('ai', True) else ''
        fl = ('👈 ' + link) if (link and not it.get('video')) else ''   # image posts: link in the text (firstComment = paid plan)
        return '\n\n'.join(x for x in [cap, fl, FB_FOLLOW.get(lang, FB_FOLLOW['en']), ai, tags(it, meta=True)] if x)
    if p == 'instagram':
        return '\n\n'.join(x for x in [cap, BIO.get(lang, BIO['en']), tags(it, meta=True)] if x)[:2200]
    if p == 'threads':
        t = '\n\n'.join(x for x in [cap, link] if x)
        return t if len(t) <= 500 else cap[:500 - len(link) - 3].rstrip() + '…\n\n' + link
    if p == 'whatsapp':   # status: short, link is clickable
        return '\n'.join(x for x in [it.get('title', ''), link and '👈 ' + link, tags(it, 3)] if x)
    if p == 'snapchat':   # Spotlight: no links, short
        return '\n'.join(x for x in [it.get('title', ''), tags(it, 3)] if x)
    if p == 'tiktok':
        return '\n\n'.join(x for x in [cap or it.get('title', ''), tags(it)] if x)
    return '\n\n'.join(x for x in [it.get('title', ''), cap, link, tags(it)] if x)


# ---------------------------------------------------------------- platforms
def video_file(it, cache={}):
    if it['video'] not in cache:
        path = '/tmp/social-' + hashlib.sha1(it['video'].encode()).hexdigest()[:10] + '.mp4'
        if not os.path.exists(path):
            urllib.request.urlretrieve(it['video'], path)
        cache[it['video']] = path
    return cache[it['video']]


def yt_auth(it, tk):
    L = it['lang'].upper()
    cid, sec = need('YT_CLIENT_ID', 'YT_CLIENT_SECRET')
    rt = tk.get(f'YT_REFRESH_{L}')
    if not rt:
        raise Skip(f'missing YT_REFRESH_{L}')
    _, tok, _ = http('POST', 'https://oauth2.googleapis.com/token',
                     {'client_id': cid, 'client_secret': sec, 'refresh_token': rt, 'grant_type': 'refresh_token'})
    return {'Authorization': 'Bearer ' + tok['access_token']}


def yt_thumb(it, vid, auth):
    """Custom thumbnail. Needs a phone-verified channel; returns True/False and never raises."""
    try:
        img = urllib.request.urlopen(it['youtube_thumbnail'], timeout=120).read()
        ctype = 'image/png' if it['youtube_thumbnail'].lower().endswith('.png') else 'image/jpeg'
        http('POST', f'https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={vid}&uploadType=media',
             raw=img, headers={**auth, 'Content-Type': ctype})
        return True
    except Exception as e:  # noqa: BLE001
        print(f'WARNING thumbnail not set for {vid} (will retry next runs, max 3): {str(e)[:300]}')
        return False


def p_youtube(it, tk):
    auth = yt_auth(it, tk)
    title, desc = text_for('youtube', it)
    path = video_file(it)
    size = os.path.getsize(path)
    meta = {'snippet': {'title': title, 'description': desc, 'categoryId': '27', 'defaultLanguage': it['lang'],
                        'defaultAudioLanguage': it['lang'],
                        'tags': it.get('youtube_tags') or [h.lstrip('#') for h in it.get('hashtags', [])]},
            'status': {'privacyStatus': it.get('youtube_privacy', 'public'), 'selfDeclaredMadeForKids': False,
                       'containsSyntheticMedia': bool(it.get('ai', True))}}
    _, _, h = http('POST', 'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', meta,
                   {**auth, 'Content-Type': 'application/json', 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': str(size)})
    loc = h.get('Location') or h.get('location')
    with open(path, 'rb') as f:
        _, res, _ = http('PUT', loc, raw=f.read(), headers={**auth, 'Content-Type': 'video/mp4'}, timeout=900)
    vid = res['id']
    if it.get('youtube_thumbnail'):  # a thumbnail failure never re-uploads the video; it is retried on later runs
        it['_thumb_ok'] = yt_thumb(it, vid, auth)
    return ('https://www.youtube.com/watch?v=' if it.get('youtube_long') else 'https://youtube.com/shorts/') + vid


def p_facebook(it, tk):
    L = it['lang'].upper()
    pid, tok = need(f'FB_PAGE_ID_{L}', f'FB_PAGE_TOKEN_{L}')
    _, st, _ = http('POST', f'{GRAPH}/{pid}/video_reels', {'upload_phase': 'start', 'access_token': tok})
    vid = st['video_id']
    http('POST', f'https://rupload.facebook.com/video-upload/{GRAPH.rsplit("/", 1)[1]}/{vid}', raw=b'',
         headers={'Authorization': 'OAuth ' + tok, 'file_url': it['video']})
    http('POST', f'{GRAPH}/{pid}/video_reels', {'upload_phase': 'finish', 'video_id': vid, 'video_state': 'PUBLISHED',
                                                'description': text_for('facebook', it), 'access_token': tok})
    return f'https://www.facebook.com/reel/{vid}'


def p_instagram(it, tk):
    L = it['lang'].upper()
    (ig,) = need(f'IG_USER_ID_{L}')
    tok = E(f'IG_TOKEN_{L}') or E(f'FB_PAGE_TOKEN_{L}')
    if not tok:
        raise Skip(f'missing IG_TOKEN_{L}')
    _, c, _ = http('POST', f'{GRAPH}/{ig}/media', {'media_type': 'REELS', 'video_url': it['video'], 'share_to_feed': 'true',
                                                   'caption': text_for('instagram', it), 'access_token': tok})
    poll(lambda: http('GET', f'{GRAPH}/{c["id"]}?fields=status_code&access_token={tok}')[1].get('status_code'), ('FINISHED',))
    _, r, _ = http('POST', f'{GRAPH}/{ig}/media_publish', {'creation_id': c['id'], 'access_token': tok})
    return 'ig-media:' + r['id']


def p_threads(it, tk):
    L = it['lang'].upper()
    (uid,) = need(f'THREADS_USER_ID_{L}')
    name = f'THREADS_TOKEN_{L}'
    tok = tk.get(name)
    if not tok:
        raise Skip('missing ' + name)
    if tk.age_days(name) > 30:  # long-lived token lasts 60 days; refresh keeps it alive
        try:
            _, r, _ = http('GET', f'https://graph.threads.net/refresh_access_token?grant_type=th_refresh_token&access_token={tok}')
            tok = r['access_token']
            tk.put(name, tok)
        except RuntimeError as e:
            print('threads token refresh failed (will still try to post):', e)
    _, c, _ = http('POST', f'{THREADS}/{uid}/threads', {'media_type': 'VIDEO', 'video_url': it['video'],
                                                        'text': text_for('threads', it), 'access_token': tok})
    poll(lambda: http('GET', f'{THREADS}/{c["id"]}?fields=status&access_token={tok}')[1].get('status'), ('FINISHED',))
    _, r, _ = http('POST', f'{THREADS}/{uid}/threads_publish', {'creation_id': c['id'], 'access_token': tok})
    return 'threads:' + r['id']


def p_tiktok(it, tk):
    L = it['lang'].upper()
    key, sec = need('TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET')
    name = f'TIKTOK_REFRESH_{L}'
    rt = tk.get(name)
    if not rt:
        raise Skip('missing ' + name)
    _, t, _ = http('POST', 'https://open.tiktokapis.com/v2/oauth/token/',
                   {'client_key': key, 'client_secret': sec, 'grant_type': 'refresh_token', 'refresh_token': rt})
    if t.get('refresh_token') and t['refresh_token'] != rt:
        tk.put(name, t['refresh_token'])
    path = video_file(it)
    size = os.path.getsize(path)
    if size > 64 * 1024 * 1024:
        raise RuntimeError('video over 64 MB - single-chunk upload not possible')
    auth = {'Authorization': 'Bearer ' + t['access_token'], 'Content-Type': 'application/json'}
    _, r, _ = http('POST', 'https://open.tiktokapis.com/v2/post/publish/inbox/video/init/',
                   {'source_info': {'source': 'FILE_UPLOAD', 'video_size': size, 'chunk_size': size, 'total_chunk_count': 1}}, auth)
    with open(path, 'rb') as f:
        http('PUT', r['data']['upload_url'], raw=f.read(),
             headers={'Content-Type': 'video/mp4', 'Content-Range': f'bytes 0-{size - 1}/{size}'}, timeout=900)
    reminder(it, 'tiktok', 'الفيديو وصل صندوق تيك توك: افتح التطبيق ← الإشعارات ← كمّل النشر، والصق الوصف اللي تحت 👇')
    return 'tiktok-inbox:' + r['data']['publish_id']


LABEL = {'whatsapp': '🟢 وتس', 'snapchat': '👻 سناب', 'tiktok': '🎵 تيك توك'}
TK = {}   # token store of this run (set in main) - remembers the owner's Telegram chat


def tg_call(method, data, files=None):
    tok = (E('TELEGRAM_BOT_TOKEN') or '').strip()
    if not tok:
        raise Skip('missing TELEGRAM_BOT_TOKEN')
    url = f'https://api.telegram.org/bot{tok}/{method}'
    if files:
        b = uuid.uuid4().hex
        body = b''.join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in data.items())
        for k, (fn, path, mime) in files.items():
            body += (f'--{b}\r\nContent-Disposition: form-data; name="{k}"; filename="{fn}"\r\nContent-Type: {mime}\r\n\r\n'.encode()
                     + open(path, 'rb').read() + b'\r\n')
        req = urllib.request.Request(url, body + f'--{b}--\r\n'.encode(), {'Content-Type': f'multipart/form-data; boundary={b}'})
    else:
        req = urllib.request.Request(url, json.dumps(data).encode(), {'Content-Type': 'application/json'})
    try:
        r = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        r = json.load(e)
    if not r.get('ok'):
        raise RuntimeError(f'telegram {method}: ' + str(r.get('description'))[:300])
    return r['result']


def tg_owner():
    """Owner's private chat with the bot: secret TELEGRAM_OWNER_CHAT, else remembered, else found in getUpdates (owner pressed Start)."""
    cid = (E('TELEGRAM_OWNER_CHAT') or '').strip() or (TK.get('tk').get('TG_OWNER_CHAT') if TK.get('tk') else None) \
        or TK.get('state', {}).get('_tg_owner')
    if cid:
        return str(cid)
    try:
        ups = tg_call('getUpdates', {'limit': 100, 'allowed_updates': ['message']})
    except (Skip, RuntimeError):
        return None
    chats = [u['message']['chat'] for u in ups if u.get('message', {}).get('chat', {}).get('type') == 'private']
    if not chats:
        return None
    cid = str(chats[-1]['id'])
    if TK.get('tk'):
        TK['tk'].put('TG_OWNER_CHAT', cid)
    if 'state' in TK:   # backup in posted.json (a chat id alone cannot send anything)
        TK['state']['_tg_owner'] = cid
    try:
        tg_call('sendMessage', {'chat_id': cid, 'text': '✅ تمام! من دلوقتي فيديوهات وتس (12:00 و9:00 م) وسناب (1:30 و6:30 م) ووصف تيك توك هيوصلوك هنا كل يوم، والوصف في مربع جنبه زرار نسخ 📋'})
    except (Skip, RuntimeError):
        pass
    return cid


def reminder(it, p, intro=None):
    """Owner reminder: Telegram DM (label وتس/سناب/تيك توك + video + text in a copy box with a copy button); GitHub issue if no chat."""
    names = {'tiktok': 'تيك توك', 'snapchat': 'سناب شات', 'whatsapp': 'حالة / قناة واتساب'}
    text, lab = text_for(p, it), LABEL.get(p, p)
    cid = tg_owner()
    if cid:
        esc = lambda x: x.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        head = f'<b>{lab}</b>\n' + esc(intro or f'انشر الفيديو ده على {names.get(p, p)} 👇 والوصف في الرسالة اللي تحت')
        if it.get('video') and p != 'tiktok':   # TikTok already has the video in its inbox
            tg_call('sendVideo', {'chat_id': cid, 'caption': head, 'parse_mode': 'HTML', 'supports_streaming': 'true'},
                    {'video': ('calcrely.mp4', video_file(it), 'video/mp4')})
        else:
            tg_call('sendMessage', {'chat_id': cid, 'text': head, 'parse_mode': 'HTML'})
        msg = {'chat_id': cid, 'parse_mode': 'HTML', 'text': f'<b>{lab} • الوصف</b> (دوس على المربع أو زرار النسخ)\n<pre>{esc(text)}</pre>'}
        if len(text) <= 256:   # Telegram copy button limit
            msg['reply_markup'] = {'inline_keyboard': [[{'text': f'📋 انسخ وصف {lab.split()[-1]}', 'copy_text': {'text': text}}]]}
        m = tg_call('sendMessage', msg)
        return f'tg-dm:{m["message_id"]}'
    tok, repo = E('GITHUB_TOKEN'), E('GITHUB_REPOSITORY')
    if not (tok and repo):
        raise Skip('no owner Telegram chat and no GITHUB_TOKEN for reminder issue')
    owner = E('GITHUB_REPOSITORY_OWNER') or repo.split('/')[0]
    body = f'@{owner} {lab}: ' + (intro or f'انشر الفيديو ده على {names.get(p, p)} بإيدك:') + '\n\n' + \
        f'🎬 الفيديو: {it.get("video") or it.get("image", "")}\n\n```\n{text}\n```'
    _, r, _ = http('POST', f'https://api.github.com/repos/{repo}/issues',
                   {'title': f'📣 {lab} ({it["lang"]}): {it.get("title", it["id"])}'[:120], 'body': body,
                    'assignees': [owner]},  # assigned -> GitHub always e-mails the owner
                   {'Authorization': 'Bearer ' + tok, 'Content-Type': 'application/json', 'Accept': 'application/vnd.github+json'})
    return r.get('html_url', 'issue')


# ---------------------------------------------------------------- Buffer (buffer.com) - AR Facebook / Instagram / Threads
# One API key (secret BUFFER_API_KEY) instead of Meta tokens. Media is uploaded to Buffer (tus, one request),
# then published right away (mode shareNow). Channels are found by service name, so no ids are needed.
BUFFER_LANGS = {'ar'}
BUFFER_SERVICE = {'facebook': 'facebook', 'instagram': 'instagram', 'threads': 'threads'}


def bq(query, variables=None):
    (key,) = need('BUFFER_API_KEY')
    _, r, _ = http('POST', 'https://api.buffer.com', {'query': query, 'variables': variables or {}},
                   {'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'}, timeout=120)
    if isinstance(r, dict) and r.get('errors'):
        raise RuntimeError('Buffer: ' + json.dumps(r['errors'], ensure_ascii=False)[:500])
    return r['data']


def buffer_channels(cache={}):
    if not cache:
        orgs = bq('query { account { organizations { id } } }')['account']['organizations']
        cache['org'] = orgs[0]['id']
        ch = bq('query($o: OrganizationId!) { channels(input: {organizationId: $o}) { id service type name } }',
                {'o': cache['org']})['channels']
        cache['ch'] = ch
    return cache['org'], cache['ch']


def buffer_upload(org, path, name):
    (key,) = need('BUFFER_API_KEY')
    b64 = lambda x: base64.b64encode(x.encode()).decode()
    size = os.path.getsize(path)
    with open(path, 'rb') as f:
        _, r, _ = http('POST', 'https://uploads.buffer.com/uploads', raw=f.read(), timeout=900, headers={
            'Authorization': 'Bearer ' + key, 'Tus-Resumable': '1.0.0', 'Content-Type': 'application/offset+octet-stream',
            'Upload-Length': str(size), 'Upload-Metadata': f'filename {b64(name)},organizationId {b64(org)}'})
    if not isinstance(r, dict) or not r.get('id'):
        raise RuntimeError(f'Buffer upload: unexpected reply {str(r)[:300]}')
    return r['id']


def media_file(url, ext, cache={}):
    if url not in cache:
        path = '/tmp/social-' + hashlib.sha1(url.encode()).hexdigest()[:10] + ext
        if not os.path.exists(path):
            urllib.request.urlretrieve(url, path)
        cache[url] = path
    return cache[url]


def p_buffer(p, it, tk):
    org, chans = buffer_channels()
    svc = BUFFER_SERVICE[p]
    ch = next((c for c in chans if c['service'] == svc), None)
    if not ch:
        raise Skip(f'no {svc} channel connected in Buffer')
    assets, kind = [], None
    if it.get('video'):
        kind = 'video'
        aid = buffer_upload(org, media_file(it['video'], '.mp4'), it['id'] + '.mp4')
        assets = [{'video': {'id': aid}}]
    elif it.get('image'):
        kind = 'image'   # 'images' = carousel slides in order (Buffer assets is an ordered list); 'image' = slide 1 (Telegram/validate)
        for k, url in enumerate(it.get('images') or [it['image']]):
            ext = '.png' if url.lower().endswith('.png') else '.jpg'
            aid = buffer_upload(org, media_file(url, ext), f"{it['id']}-{k}{ext}")
            assets.append({'image': {'id': aid}})
    if p == 'instagram' and not assets:
        raise RuntimeError('instagram needs a video or an image')
    meta = {}
    if p == 'instagram':
        meta = {'instagram': {'type': 'reel' if kind == 'video' else 'post', 'shouldShareToFeed': True,
                              'isAiGenerated': bool(it.get('ai', kind == 'video'))}}
    elif p == 'facebook':
        meta = {'facebook': {'type': 'reel' if kind == 'video' else 'post'}}
        # 30 Dec 2026: Buffer free plan rejects firstComment ("requires a paid plan", eg-017 failed 3x) -> link stays in the post text
    elif p == 'threads':
        meta = {'threads': {'type': 'post'}}
    inp = {'channelId': ch['id'], 'text': text_for(p, it), 'schedulingType': 'automatic', 'mode': 'shareNow',
           'assets': assets, 'metadata': meta, 'aiAssisted': True}
    r = bq('mutation($i: CreatePostInput!) { createPost(input: $i) { '
           '... on PostActionSuccess { post { id status } } ... on MutationError { message } } }', {'i': inp})['createPost']
    if not r.get('post'):
        raise RuntimeError('Buffer createPost: ' + str(r.get('message', r))[:400])
    return f'buffer-{svc}:' + r['post']['id']


def buffer_verify(s, now):
    """'live' (sets s['live'] = post link), 'retry' (Buffer says error, or not sent 2 h after posting) or 'wait'."""
    pid = s['ref'].split(':', 1)[1]
    try:
        n = bq('query($i: PostId!) { post(input: {id: $i}) { status externalLink error { message } } }', {'i': pid})['post']
    except Exception as e:  # noqa: BLE001 - a failed check is not a failed post; try again next run
        print('verify failed:', str(e)[:200]); return 'wait'
    if n['status'] == 'sent':
        s['live'] = n.get('externalLink') or 'sent'; return 'live'
    age = (now - datetime.fromisoformat(s['at'])).total_seconds() / 3600
    if n['status'] == 'error' or age > 2:
        s['error'] = 'Buffer: ' + ((n.get('error') or {}).get('message') or f'status {n["status"]} after {age:.1f} h'); return 'retry'
    return 'wait'


def via_buffer(p, native):
    def run(it, tk):
        if it['lang'] in BUFFER_LANGS and E('BUFFER_API_KEY'):
            return p_buffer(p, it, tk)
        if not it.get('video'):
            raise Skip(f'{p}: image/text posts only via Buffer')
        return native(it, tk)
    return run


def p_telegram(it, tk):
    """Channel @calcrely_ar via the bot (secret TELEGRAM_BOT_TOKEN): video / photo / text with the post text."""
    tok = (E('TELEGRAM_BOT_TOKEN') or '').strip()
    if not tok:
        raise Skip('missing TELEGRAM_BOT_TOKEN')
    if it.get('tg_html'):
        text = it['caption']
    else:
        esc = lambda x: x.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        text = '\n\n'.join(x for x in [f'<b>{esc(it.get("title", ""))}</b>', esc(it.get('caption', '').strip()),
                                         it.get('link') and '👈 ' + it['link'], '🔔 فعّل الإشعارات وشارك القناة مع اللي يحتاجها'] if x)
    url = f'https://api.telegram.org/bot{tok}/'
    if it.get('video'):
        b = uuid.uuid4().hex
        fields = {'chat_id': TG_CHAT, 'caption': text[:1024], 'parse_mode': 'HTML', 'supports_streaming': 'true'}
        body = b''.join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items())
        body += (f'--{b}\r\nContent-Disposition: form-data; name="video"; filename="v.mp4"\r\nContent-Type: video/mp4\r\n\r\n'.encode()
                 + open(video_file(it), 'rb').read() + f'\r\n--{b}--\r\n'.encode())
        req = urllib.request.Request(url + 'sendVideo', body, {'Content-Type': f'multipart/form-data; boundary={b}'})
    elif it.get('image'):
        # upload the bytes: GitHub release assets are served as application/octet-stream, which Telegram
        # refuses to fetch by URL ("failed to get HTTP URL content")
        img = urllib.request.urlopen(urllib.request.Request(it['image'], headers={'User-Agent': 'calcrely-bot'}), timeout=120).read()
        b = uuid.uuid4().hex
        fields = {'chat_id': TG_CHAT, 'caption': text[:1024], 'parse_mode': 'HTML'}
        body = b''.join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items())
        body += (f'--{b}\r\nContent-Disposition: form-data; name="photo"; filename="p.jpg"\r\nContent-Type: image/jpeg\r\n\r\n'.encode()
                 + img + f'\r\n--{b}--\r\n'.encode())
        req = urllib.request.Request(url + 'sendPhoto', body, {'Content-Type': f'multipart/form-data; boundary={b}'})
    else:
        req = urllib.request.Request(url + 'sendMessage', urllib.parse.urlencode(
            {'chat_id': TG_CHAT, 'text': text[:4096], 'parse_mode': 'HTML'}).encode())
    try:
        r = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        r = json.load(e)
    if not r.get('ok'):
        raise RuntimeError('telegram: ' + str(r.get('description'))[:300])
    return f'https://t.me/{TG_CHAT.lstrip("@")}/{r["result"]["message_id"]}'


PLAT = {'youtube': p_youtube, 'telegram': p_telegram, 'facebook': via_buffer('facebook', p_facebook), 'instagram': via_buffer('instagram', p_instagram),
        'threads': via_buffer('threads', p_threads), 'tiktok': p_tiktok,
        'snapchat': lambda it, tk: reminder(it, 'snapchat'), 'whatsapp': lambda it, tk: reminder(it, 'whatsapp')}


# ---------------------------------------------------------------- main
def validate(items):
    errs, ids = [], set()
    for i, it in enumerate(items):
        w = f'item {i} ({it.get("id")})'
        for k in ('id', 'at', 'lang', 'title', 'platforms'):
            if not it.get(k) and not (k == 'platforms' and it.get('hold')):   # held items keep platforms [] and are never posted
                errs.append(f'{w}: missing {k}')
        media = it.get('video') or it.get('image')
        if not media and not set(it.get('platforms', [])) <= {'facebook', 'threads', 'telegram'}:
            errs.append(f'{w}: needs video or image (text-only works for facebook/threads only)')
        if not it.get('video') and set(it.get('platforms', [])) & {'youtube', 'tiktok', 'snapchat', 'whatsapp'}:
            errs.append(f'{w}: youtube/tiktok/snapchat/whatsapp need a video')
        if it.get('images') and (it.get('image') != it['images'][0] or len(it['images']) > 10
                                 or not all(str(u).startswith('https://') for u in it['images'])):
            errs.append(f'{w}: images = carousel (max 10 https URLs) and image must equal images[0]')
        if it.get('video') and it.get('image'):
            errs.append(f'{w}: video and image both set')
        if it.get('id') in ids:
            errs.append(f'{w}: duplicate id')
        ids.add(it.get('id'))
        try:
            datetime.strptime(it.get('at', ''), '%Y-%m-%d %H:%M')
        except ValueError:
            errs.append(f'{w}: at must be "YYYY-MM-DD HH:MM" (Saudi time)')
        for p in it.get('platforms', []):
            if p not in PLAT:
                errs.append(f'{w}: unknown platform {p}')
            elif it.get('lang') not in ACCOUNTS[p]:
                errs.append(f'{w}: no {p} account for language {it.get("lang")}')
        if len(it.get('hashtags', [])) > 5:
            errs.append(f'{w}: more than 5 hashtags (owner rule 4)')
        if media and not str(media).startswith('https://'):
            errs.append(f'{w}: video/image must be a public https URL (release asset)')
    return errs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--queue', default=os.path.join(os.path.dirname(__file__), 'queue.json'))
    ap.add_argument('--state', default='/tmp/posted.json')
    ap.add_argument('--tokens', default='/tmp/tokens.enc')
    ap.add_argument('--now', help='override "now" (Saudi time, YYYY-MM-DD HH:MM) for tests')
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--buffer-info', action='store_true', help='print Buffer channels and exit')
    a = ap.parse_args()
    if a.buffer_info:
        org, ch = buffer_channels()
        print('Buffer org', org)
        for c in ch:
            print(' channel', c['service'], c['type'], c['name'], c['id'])
        for status in ('sent', 'error', 'scheduled'):
            try:
                r = bq('query($o: OrganizationId!, $c: [ChannelId!], $s: [PostStatus!]) { posts(input: {organizationId: $o, '
                       'sort: [{field: createdAt, direction: desc}], filter: {status: $s, channelIds: $c}}, first: 10) '
                       '{ edges { node { id channelService status sentAt externalLink error { message } } } } }',
                       {'o': org, 'c': [c['id'] for c in ch], 's': [status]})
                for e in r['posts']['edges']:
                    n = e['node']
                    print(' post', status, n['channelService'], n['id'], n.get('sentAt'), n.get('externalLink'),
                          (n.get('error') or {}).get('message', ''))
            except RuntimeError as e:
                print(' posts query failed:', str(e)[:300])
        return

    items = json.load(open(a.queue, encoding='utf-8'))
    errs = validate(items)
    if errs:
        print('QUEUE ERRORS:\n  ' + '\n  '.join(errs))
        sys.exit(2)
    state = json.load(open(a.state)) if os.path.exists(a.state) and os.path.getsize(a.state) else {}
    tk = Tokens(a.tokens)
    TK['tk'] = tk
    TK['state'] = state
    owner0 = state.get('_tg_owner')
    if E('TELEGRAM_BOT_TOKEN') and not a.dry_run:
        try:
            print('TG bot @' + tg_call('getMe', {})['username'], '| owner chat:', 'found' if tg_owner() else 'NONE (owner must press Start on the bot once)')
        except Exception as e:  # noqa: BLE001
            print('TG check failed:', str(e)[:200])
    now = datetime.strptime(a.now, '%Y-%m-%d %H:%M').replace(tzinfo=KSA) if a.now else datetime.now(KSA)
    changed, failed, summary = False, [], []
    # Gap guard: if a channel had no YouTube upload for GAP_H hours and nothing is due, its next queued video goes out now.
    for lang in [x for x in ACCOUNTS['youtube'] if (x, 'youtube') not in PLAN]:
        mine = [it for it in items if it.get('lang') == lang and 'youtube' in it.get('platforms', [])]
        last = max([datetime.fromisoformat(state[it['id']]['youtube']['at']) for it in mine
                    if state.get(it['id'], {}).get('youtube', {}).get('ok')] or [now - timedelta(days=99)])
        due = [it for it in mine if not state.get(it['id'], {}).get('youtube', {}).get('ok')
               and datetime.strptime(it['at'], '%Y-%m-%d %H:%M').replace(tzinfo=KSA) <= now]
        future = sorted([it for it in mine if datetime.strptime(it['at'], '%Y-%m-%d %H:%M').replace(tzinfo=KSA) > now], key=lambda it: it['at'])
        if (now - last).total_seconds() > GAP_H * 3600 and not due and future:
            print(f'GAP GUARD {lang}: last upload {last:%Y-%m-%d %H:%M}, moving {future[0]["id"]} from {future[0]["at"]} to now')
            future[0]['at'] = now.strftime('%Y-%m-%d %H:%M')

    chosen = plan_slots(items, state, now)
    changed = changed or bool(chosen)
    for it in items:
        at = datetime.strptime(it['at'], '%Y-%m-%d %H:%M').replace(tzinfo=KSA)
        in_window = at <= now <= at + timedelta(hours=WINDOW_H)
        todo = []
        for p in list(it['platforms']) + [a for a, b in POOL_ALIAS.items() if b in it['platforms'] and a not in it['platforms']]:
            s0 = state.get(it['id'], {}).get(p, {})
            if (it['lang'], p) in PLAN and not (p == 'youtube' and it.get('youtube_long')):
                recent = s0.get('ok') and (now - datetime.fromisoformat(s0['at'])) <= timedelta(hours=WINDOW_H)
                if (it['id'], p) in chosen or recent:
                    todo.append(p)
            elif in_window:
                todo.append(p)
        if not todo:
            continue
        st = state.setdefault(it['id'], {})
        for p in todo:
            s = st.get(p, {})
            if (p == 'youtube' and s.get('ok') and it.get('youtube_thumbnail') and not s.get('thumb')
                    and s.get('thumb_tries', 0) < MAX_TRIES and not a.dry_run):
                vid = s['ref'].rstrip('/').split('=')[-1].split('/')[-1]
                try:
                    ok = yt_thumb(it, vid, yt_auth(it, tk))
                except Exception as e:  # noqa: BLE001
                    print('thumbnail retry failed:', str(e)[:300]); ok = False
                s['thumb'] = ok
                if not ok:
                    s['thumb_tries'] = s.get('thumb_tries', 0) + 1
                summary.append(f'THUMBNAIL {it["id"]} -> {"set" if ok else "not set (try %d/%d)" % (s["thumb_tries"], MAX_TRIES)}')
                changed = True
                continue
            if (s.get('ok') and str(s.get('ref', '')).startswith('buffer-') and not s.get('live') and not a.dry_run
                    and E('BUFFER_API_KEY')):
                # self-check: did Buffer really publish it? error / stuck -> counts as a failed try and is re-posted
                v = buffer_verify(s, now)
                if v == 'live':
                    summary.append(f'LIVE {it["id"]} -> {p}: {s["live"]}'); changed = True
                elif v == 'retry':
                    tries = s.get('tries', 0) + 1
                    st[p] = s = {'ok': False, 'tries': tries, 'error': s.get('error', ''), 'at': now.isoformat()}
                    summary.append(f'NOT PUBLISHED {it["id"]} -> {p} (try {tries}/{MAX_TRIES}): {s["error"][:200]}')
                    changed = True
                    if tries >= MAX_TRIES:
                        failed.append(f'{it["id"]} -> {p}: {s["error"][:200]}')
                if v != 'retry':
                    continue
            if s.get('ok') or s.get('tries', 0) >= MAX_TRIES:
                continue
            if a.dry_run:
                summary.append(f'WOULD POST {it["id"]} -> {p}')
                continue
            try:
                ref = PLAT[p](it, tk)
                st[p] = {'ok': True, 'ref': ref, 'at': now.isoformat(), 'tries': s.get('tries', 0)}
                if p == 'youtube' and it.get('youtube_thumbnail'):
                    st[p]['thumb'] = bool(it.get('_thumb_ok'))
                    st[p]['thumb_tries'] = 0 if it.get('_thumb_ok') else 1
                summary.append(f'POSTED {it["id"]} -> {p}: {ref}')
            except Skip as e:
                summary.append(f'skip {it["id"]} -> {p} ({e})')
                continue
            except Exception as e:  # noqa: BLE001 - any platform error counts as one attempt
                tries = s.get('tries', 0) + 1
                st[p] = {'ok': False, 'tries': tries, 'error': str(e)[:500], 'at': now.isoformat()}
                summary.append(f'FAILED {it["id"]} -> {p} (try {tries}/{MAX_TRIES}): {str(e)[:300]}')
                if tries >= MAX_TRIES:
                    failed.append(f'{it["id"]} -> {p}')
            changed = True

    print('\n'.join(summary) or 'nothing due')
    if not a.dry_run:
        changed = changed or state.get('_tg_owner') != owner0
        if changed:
            json.dump(state, open(a.state, 'w'), ensure_ascii=False, indent=1)
        if tk.save():
            changed = True
        if changed and E('GITHUB_OUTPUT'):
            open(E('GITHUB_OUTPUT'), 'a').write('changed=true\n')
    if failed:
        print('GAVE UP AFTER 3 TRIES:', ', '.join(failed))
        if not a.dry_run and E('GITHUB_TOKEN') and E('GITHUB_REPOSITORY'):
            try:
                body = ('النشر التلقائي جرّب 3 مرات ومقدرش ينشر:\n\n' + '\n'.join('- ' + f for f in failed) +
                        '\n\nباقي الجدول شغال عادي. المساعد هيصلحها في أول جلسة.')
                req = urllib.request.Request(f'https://api.github.com/repos/{E("GITHUB_REPOSITORY")}/issues',
                                             json.dumps({'title': '⚠️ منشور لم يُنشر بعد 3 محاولات', 'body': body}).encode(),
                                             {'Authorization': 'Bearer ' + E('GITHUB_TOKEN'), 'Accept': 'application/vnd.github+json'})
                urllib.request.urlopen(req, timeout=30)
            except Exception as e:  # noqa: BLE001
                print('issue not opened:', str(e)[:200])
        sys.exit(1)


if __name__ == '__main__':
    main()
