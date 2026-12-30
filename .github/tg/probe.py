"""One-off: what the bot really is in @calcrely_ar (rights) and the real subscriber count."""
import os, json, urllib.request, urllib.parse
T = os.environ['TELEGRAM_BOT_TOKEN']
def call(m, **p):
    try:
        r = urllib.request.urlopen(f'https://api.telegram.org/bot{T}/{m}?' + urllib.parse.urlencode(p), timeout=30); return json.loads(r.read())
    except urllib.error.HTTPError as e:
        return json.loads(e.read())
me = call('getMe')['result']; print('BOT', me['username'], 'can_join_groups', me.get('can_join_groups'))
print('COUNT', call('getChatMemberCount', chat_id='@calcrely_ar'))
cm = call('getChatMember', chat_id='@calcrely_ar', user_id=me['id'])['result']
print('STATUS', cm['status'], {k: v for k, v in cm.items() if k.startswith('can_')})
