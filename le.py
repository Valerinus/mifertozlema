import re,html,urllib.request
h=urllib.request.urlopen('https://measles-rubella-monthly.ecdc.europa.eu/',timeout=90).read().decode('utf8','replace')
h=re.sub(r'data:[a-z/+-]+;base64,[A-Za-z0-9+/=]+','B64',h);print('LEN',len(h),h.count('<table'),h.count('<td'))
for m in list(re.finditer('Slovak',h))[:12]: print('S>',m.start(),re.sub(r'\s+',' ',h[max(0,m.start()-160):m.start()+420]))
