import json,sys
sys.path.insert(0,'eszkoz')
import frissit,jarvany,re
from leolvas import olvas
a=olvas();
H=frissit.le(jarvany.KANYARO).decode();d=json.loads(re.search(r'"data":(\[\["Austria","Belgium".*?\]\])',H,re.S)[1]);n=d[0]
for o in('Hungary','Slovakia','Slovenia','Austria','Romania','Croatia','EU/EEA'):print(o,[r[n.index(o)] for r in d[1:]])

for m in re.finditer(r"average of .{0,60}",H):print("ATL",m[0])
try:print('kanyaró:',jarvany.kanyaro(a,frissit.le))
except Exception as x:print('kanyar hiba',x)
