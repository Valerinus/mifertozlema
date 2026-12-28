import re,html,urllib.request
from html.parser import HTMLParser
class Tabla(HTMLParser):
    def __init__(s, h): super().__init__(); s.t, s.c = [], None; s.feed(h)
    def handle_starttag(s, t, a):
        if t == "table": s.t.append([])
        elif t == "tr" and s.t: s.t[-1].append([])
        elif t in ("td", "th") and s.t and s.t[-1]: s.t[-1][-1].append(""); s.c = 1
    def handle_endtag(s, t):
        if t in ("td", "th"): s.c = None
    def handle_data(s, d):
        if s.c: s.t[-1][-1][-1] = re.sub(r"\s+", " ", s.t[-1][-1][-1] + d).strip()
h=urllib.request.urlopen('https://measles-rubella-monthly.ecdc.europa.eu/',timeout=90).read().decode('utf8','replace')
for i,t in enumerate(Tabla(h).t):
    print('T',i,len(t)); 
    for r in t[:3]+[r for r in t if r and re.search('Hungary|Slovak|Sloven|Austria|Romania|Croatia|EU/EEA',r[0])]: print('  R',r)
