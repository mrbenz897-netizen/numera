"""One-off: (1) which scopes the AR YouTube key has, (2) does the official API accept a Short's related video,
(3) real per-video numbers (views, average % watched, subscribers gained) if the analytics scope exists."""
import os, json, urllib.request, urllib.parse, datetime
def req(m, u, body=None, h=None, form=False):
    d = None; h = dict(h or {})
    if body is not None:
        d = urllib.parse.urlencode(body).encode() if form else json.dumps(body).encode()
        h['Content-Type'] = 'application/x-www-form-urlencoded' if form else 'application/json'
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, d, h, method=m), timeout=60); return r.status, json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:600]
out = {}
for L in ['AR', 'EN', 'DE']:
    s, t = req('POST', 'https://oauth2.googleapis.com/token', {'client_id': os.environ['YT_CLIENT_ID'], 'client_secret': os.environ['YT_CLIENT_SECRET'],
               'refresh_token': os.environ['YT_REFRESH_' + L], 'grant_type': 'refresh_token'}, form=True)
    tok = t['access_token']; A = {'Authorization': 'Bearer ' + tok}
    o = out[L] = {'scopes': req('GET', 'https://oauth2.googleapis.com/tokeninfo?access_token=' + tok)[1].get('scope')}
    s, ch = req('GET', 'https://www.googleapis.com/youtube/v3/channels?part=statistics,status&mine=true', h=A)
    o['channel'] = ch['items'][0]['statistics'] if s == 200 else ch
    if L == 'AR':
        sid = 'A5twZvTV57c'
        s, r = req('PUT', 'https://www.googleapis.com/youtube/v3/videos?part=contentDetails', {'id': sid, 'contentDetails': {'relatedVideoId': 'P1mlxxT-Wg8'}}, A)
        o['related_try_contentDetails'] = [s, r if s != 200 else r.get('contentDetails')]
        s, r = req('GET', f'https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,status,recordingDetails,player&id={sid}', h=A)
        o['related_field_present'] = 'related' in json.dumps(r).lower()
    end = datetime.date.today().isoformat()
    q = urllib.parse.urlencode({'ids': 'channel==MINE', 'startDate': '2026-12-01', 'endDate': end, 'dimensions': 'video',
        'metrics': 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,likes,comments,shares',
        'sort': '-views', 'maxResults': 50})
    s, r = req('GET', 'https://youtubeanalytics.googleapis.com/v2/reports?' + q, h=A)
    o['analytics'] = r if s == 200 else [s, r]
    q2 = urllib.parse.urlencode({'ids': 'channel==MINE', 'startDate': '2026-12-01', 'endDate': end, 'dimensions': 'insightTrafficSourceType', 'metrics': 'views,estimatedMinutesWatched'})
    s, r = req('GET', 'https://youtubeanalytics.googleapis.com/v2/reports?' + q2, h=A); o['traffic'] = r.get('rows') if s == 200 else [s, str(r)[:200]]
    q3 = urllib.parse.urlencode({'ids': 'channel==MINE', 'startDate': '2026-12-01', 'endDate': end, 'dimensions': 'country', 'metrics': 'views', 'sort': '-views', 'maxResults': 8})
    s, r = req('GET', 'https://youtubeanalytics.googleapis.com/v2/reports?' + q3, h=A); o['country'] = r.get('rows') if s == 200 else [s, str(r)[:200]]
print(json.dumps(out, ensure_ascii=False, indent=1))
