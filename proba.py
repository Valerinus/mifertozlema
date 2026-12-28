import copy,json,subprocess,sys
sys.path.insert(0,'eszkoz')
from leolvas import olvas,ment
eredeti=olvas()
def fut(cim):
    r=subprocess.run([sys.executable,'-u','eszkoz/frissit.py'],capture_output=True,text=True);print('=====',cim,'kilépési kód',r.returncode);print(r.stdout+r.stderr);return olvas()
a=fut('1. mai állapot');print('###K',json.dumps(a['has'].get('kanyaro'),ensure_ascii=False));print('légúti változatlan:',all(a[k]==eredeti[k] for k in eredeti if k not in('has','szoveg','jelent','forrasok')),'jelent változatlan:',a['jelent']==eredeti['jelent'])
b=copy.deepcopy(a);j=b['jelent'];H=j['hetek'][-3:]
for k in('hetek','mpox'):j[k]=j[k][:-3]
for v in j['lista'].values():v['sor']=v['sor'][:-3]
b['has']['AT'].update(ho=10,noro=77);b['has']['SI']['cum'].pop();ment(b)
c=fut('2. három héttel visszatekerve');print('hetek',c['jelent']['hetek'][-4:],'jó' if c['jelent']['hetek']==a['jelent']['hetek'][-len(c['jelent']['hetek']):] else 'ELTÉR')
print('sorok',[k for k in c['jelent']['lista'] if c['jelent']['lista'][k]!=a['jelent']['lista'][k]] or 'jó','mpox',c['jelent']['mpox']==a['jelent']['mpox'],'AT',c['has']['AT']==a['has']['AT'],'SI',c['has']['SI']==a['has']['SI'],'járvány',c['jelent']['jarvany']==a['jelent']['jarvany'],'mondat',c['szoveg']==a['szoveg'])
fut('3. még egyszer')
import jarvany,frissit
d=copy.deepcopy(a);del d['jelent']['hetek'][-1];jarvany.SOROK.append(('x','Nincs Ilyen Kór'));e=copy.deepcopy(d['jelent']);print('hibás forrás:',jarvany.frissit(d,frissit.le),'érintetlen',d['jelent']==e)
