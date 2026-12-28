import json,sys
sys.path.insert(0,'eszkoz')
import frissit,jarvany,re
from leolvas import olvas
a=olvas();print('kanyaró:',jarvany.kanyaro(a,frissit.le));print('###K',json.dumps(a['has'].get('kanyaro'),ensure_ascii=False))
H=frissit.le(jarvany.KANYARO).decode();d=json.loads(re.search(r'"data":(\[\["Austria","Belgium".*?\]\])',H,re.S)[1]);n=d[0]
for o in('Hungary','Slovakia','Slovenia','Austria','Romania','Croatia','EU/EEA'):print(o,[r[n.index(o)] for r in d[1:]])
