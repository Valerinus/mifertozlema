import re,html,json,urllib.request,urllib.parse
import jarvany as J
def le(u):
    r=urllib.request.Request(urllib.parse.quote(u,safe=":/?&=%$'(),"),headers={'User-Agent':'mifertozlema.hu heti frissito (+https://mifertozlema.hu)'})
    return urllib.request.urlopen(r,timeout=60).read()
a={}
for f in (J.hazai,J.szlovenia,J.ausztria):
    try: print(f.__name__,f(a,le))
    except Exception as e: print('HIBA',f.__name__,repr(e))
print('###JSON',json.dumps(a,ensure_ascii=False))
for u in ('https://www.uvzsr.sk/documents/d/uvz/masr_122025','https://www.uvzsr.sk/web/uvz/epidemiologia-aktivity','https://www.uvzsr.sk/web/uvz/hepatitida-a'):
    try:
        b=le(u);print('SK OK',len(b),u);print(sorted(set(re.findall(rb'masr_\d+|href="[^"]*(?:mesac|analyz|hepat|vha)[^"]*"',b)))[:40])
    except Exception as e: print('SK --',e,u)
t=J.szoveg(le('https://measles-rubella-monthly.ecdc.europa.eu/').decode('utf8','replace'));print('ECDC',len(t))
for m in list(re.finditer('Hungary',t))[:8]: print('...',t[max(0,m.start()-500):m.start()+500])
