import time,urllib.request,urllib.parse,re,pathlib,html
K=pathlib.Path('ki');K.mkdir()
def le(u,n=None):
    n=n or re.sub(r'[^\w.-]+','_',urllib.parse.unquote(u.split('//')[1]))[-110:]
    t=time.time()
    try:
        r=urllib.request.Request(urllib.parse.quote(u,safe=":/?&=%$'(),"),headers={'User-Agent':'mifertozlema.hu heti frissito (+https://mifertozlema.hu)'})
        d=urllib.request.urlopen(r,timeout=20);b=d.read();(K/n).write_bytes(b);print('OK',round(time.time()-t,1),d.status,len(b),u);return b
    except Exception as e: print('--',round(time.time()-t,1),e,u)
P=le('https://jarvpub.nngyk.gov.hu/hu/fertozo-betegsegek-heti-adatai','jarvpub.html') or b''
for m in set(re.findall(rb'/uploads/[^"\\]+?\.pdf',P)): le('https://jarvpub.nngyk.gov.hu'+m.decode())
L=le('https://nngyk.gov.hu/hu/fertozo-betegsegek/fertozo-betegsegek-heti-adatai.html','heti.html') or b''
for m in ('122026','112026','102026','092026'): le('https://www.uvzsr.sk/documents/d/uvz/masr_'+m,f'sk_{m}.pdf')
A=le('https://www.ages.at/en/human/disease/ages-radar-for-infectious-diseases/details/ages-radar-for-infectious-diseases-17-december-2026','at_dec.html') or b''
for u in set(re.findall(rb'href="([^"]+\.csv[^"]*)"',A)): u=html.unescape(u.decode());le(u if u.startswith('http') else 'https://www.ages.at'+u)
le('https://www.ages.at/en/human/disease/ages-radar-for-infectious-diseases','at_lista.html')
le('https://nijz.si/nalezljive-bolezni/tedensko-spremljanje-virusnih-crevesnih-bolezni/','si.html')
le('https://radio.brezice.eu/tedensko-spremljanje-prijavljenih-virusnih-crevesnih-bolezni/','si48.html')
le('https://measles-rubella-monthly.ecdc.europa.eu/','ecdc_kanyaro.html')
le('https://www.ecdc.europa.eu/en/public-health-events/2011-eip-00003/2026-11-06','ecdc_kanyaro_nov.html')

from concurrent.futures import ThreadPoolExecutor as E
B='https://nngyk.gov.hu/dokumentumok/fertozo_betegsegek_heti_adatai/2026/'
def egy(h):
    for v in (f'Heti tajekoztato a hazai jarvanyugyi helyzetrol 2026. {h}. het.pdf',f'Heti tajekoztato a hazai jarvanyugyi helyzetrol 2026.{h}. het.pdf'):
        if le(B+v,f'hu_{h}.pdf'): return
with E(4) as e: list(e.map(egy,range(36,53)))
