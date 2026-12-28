import urllib.request,urllib.parse,re,html,io
from pypdf import PdfReader
def le(u):
    r=urllib.request.Request(urllib.parse.quote(u,safe=":/?&=%$'(),"),headers={'User-Agent':'mifertozlema.hu heti frissito (+https://mifertozlema.hu)'})
    return urllib.request.urlopen(r,timeout=30).read()
def sz(b):
    h=re.sub(r'(?is)<(script|style|svg).*?</\1>',' ',b.decode('utf8','replace'));h=re.sub(r'(?i)</(p|h\d|li|div|tr|figcaption)>|<br[^>]*>','\n',h);h=re.sub(r'(?i)</t[dh]>',' | ',h)
    return re.sub(r'\n\s*\n+','\n',re.sub(r'[ \t\xa0]+',' ',html.unescape(re.sub(r'<[^>]+>','',h))))
B='https://nngyk.gov.hu/dokumentumok/fertozo_betegsegek_heti_adatai/2026/Heti tajekoztato a hazai jarvanyugyi helyzetrol 2026. %d. het.pdf'
p=PdfReader(io.BytesIO(le(B%50)))
for i,o in enumerate(p.pages): print(f'### 50/{i}');print(o.extract_text())
print('### 50/1 layout');print(p.pages[1].extract_text(extraction_mode='layout') if len(p.pages)>1 else '')
for h in list(range(36,50)):
    t=PdfReader(io.BytesIO(le(B%h))).pages[0].extract_text();print(f'### {h}');print(t[:3500])
print('### SI');t=sz(le('https://nijz.si/nalezljive-bolezni/tedensko-spremljanje-virusnih-crevesnih-bolezni/'));i=t.find('Podatki do');print(t[i:i+3500])
A=le('https://www.ages.at/en/human/disease/ages-radar-for-infectious-diseases/details/ages-radar-for-infectious-diseases-17-december-2026')
for u in set(re.findall(rb'href="([^"]+\.csv[^"]*)"',A)): u=html.unescape(u.decode());print('### AT',u[-60:]);print(le(u if u.startswith('http') else 'https://www.ages.at'+u).decode('utf8','replace'))
print('### AT lista');print('\n'.join(sorted(set(re.findall(r'href="([^"]*ages-radar[^"]*2026)"',le('https://www.ages.at/en/human/disease/ages-radar-for-infectious-diseases').decode('utf8','replace'))))))
print('### jarvpub link');P=le('https://jarvpub.nngyk.gov.hu/hu/fertozo-betegsegek-heti-adatai').decode('utf8','replace');print(re.findall(r'.{60}/uploads/[^"\\]+?\.pdf.{60}',P)[:3])
i=P.find('Rotav');print(P[max(0,i-1500):i+2500])
