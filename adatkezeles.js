// Az e-mail-cím a kódban és az oldalon is csak {kukac} alakban szerepel, a valódi cím koppintáskor áll össze.
{const k=(window.BEALLITAS||{}).kezelo||{};if(k.nev&&k.email){const p=document.getElementById('kez'),g=document.createElement('button'),r=k.email.replace('@','{kukac}').split('{pont}').join('.');
g.type='button';g.textContent=r.replace('{kukac}',' {kukac} ');g.onclick=()=>{location.href='mail'+'to:'+r.replace('{kukac}',String.fromCharCode(64))};
p.textContent='A mifertozlema.hu üzemeltetője: '+k.nev+'. Elérhetőség: ';p.append(g,' (koppints rá, vagy írd a {kukac} helyére a @ jelet)')}}
