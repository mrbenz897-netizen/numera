"""Daily ECB reference-rate snapshot for the currency converter (spec step 6).
Writes fx-rates.json at the site root ONLY when the ECB publishes a newer, sane set of rates.
Source: European Central Bank euro foreign exchange reference rates (free use with source cited).
Fails loudly (exit 1) on anything unexpected so a bad file is never published."""
import json, os, sys, urllib.request, xml.etree.ElementTree as ET
URL = 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml'
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'fx-rates.json')
NS = {'e': 'http://www.ecb.int/vocabulary/2002-08-01/eurofxref'}
MUST = {'USD', 'GBP', 'JPY', 'CHF', 'CNY', 'TRY', 'INR', 'CAD', 'AUD'}

def main():
    req = urllib.request.Request(URL, headers={'User-Agent': 'calcrely.com rates snapshot (contact@calcrely.com)'})
    xml = urllib.request.urlopen(req, timeout=30).read()
    day = ET.fromstring(xml).find('.//e:Cube[@time]', NS)
    date = day.get('time')
    rates = {c.get('currency'): float(c.get('rate')) for c in day.findall('e:Cube', NS)}
    assert MUST <= set(rates), sorted(MUST - set(rates))
    assert 25 <= len(rates) <= 45, len(rates)
    assert all(v > 0 for v in rates.values())
    old = json.load(open(OUT)) if os.path.exists(OUT) else None
    if old:
        if date <= old['date']:
            print('no newer ECB rates (have', old['date'], ', ECB', date, ')'); return
        for k, v in rates.items():                      # guard against a broken feed
            p = old['rates'].get(k)
            if p and not (0.7 < v / p < 1.3) and k not in ('TRY', 'ARS'):
                sys.exit(f'{k} moved {p} -> {v} in one step: refusing to publish')
    data = {'source': 'European Central Bank', 'url': 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html',
            'date': date, 'base': 'EUR', 'rates': dict(sorted(rates.items()))}
    with open(OUT, 'w') as f: json.dump(data, f, separators=(',', ':')); f.write('\n')
    print('written', date, len(rates), 'currencies')

if __name__ == '__main__':
    main()
