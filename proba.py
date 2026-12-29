import io,re,urllib.request,zipfile
import xml.etree.ElementTree as ET
A="https://jarvpub.nngyk.gov.hu"
def le(u): return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0 (mifertozlema.hu)"}),timeout=60).read()
N={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
def lapok(b):
    z=zipfile.ZipFile(io.BytesIO(b));sz=[]
    if 'xl/sharedStrings.xml' in z.namelist(): sz=[''.join(t.text or '' for t in s.iter('{%s}t'%N['m'])) for s in ET.fromstring(z.read('xl/sharedStrings.xml'))]
    nev=[s.get('name') for s in ET.fromstring(z.read('xl/workbook.xml')).iter('{%s}sheet'%N['m'])]
    print('   lapok',nev,[n for n in z.namelist() if 'worksheets/sheet' in n])
    for n in sorted(x for x in z.namelist() if re.search(r'worksheets/sheet\d+\.xml$',x)):
        ki=[]
        for r in ET.fromstring(z.read(n)).iter('{%s}row'%N['m']):
            s={}
            for c in r:
                v=c.find('m:v',N);i=c.find('m:is',N)
                x=sz[int(v.text)] if c.get('t')=='s' and v is not None else (''.join(t.text or '' for t in i.iter('{%s}t'%N['m'])) if i is not None else (v.text if v is not None else ''))
                s[re.match('[A-Z]+',c.get('r'))[0]]=x
            ki.append(s)
        yield n,ki
for ut in('egeszsegugyi-ellatassal-osszefuggo-jarvanyok','clostridioides-difficile-okozta-fertozesek-adatai','multirezisztens-korokozok-okozta-fertozesek','veraramfertozesek'):
    try:
        h=le(f"{A}/hu/{ut}").decode('utf8','replace');L=sorted(set(re.findall(r'/uploads/[^"\\\s]+?\.xlsx',h)));print('=====',ut,len(h),L)
        for u in L:
            b=le(A+u);print('--',u,len(b))
            for n,s in lapok(b):
                print('   ',n,len(s),'sor')
                for r in s[:4]+s[-2:]: print('     ',{k:v[:46] for k,v in r.items()})
    except Exception as e: print('HIBA',ut,type(e).__name__,e)
