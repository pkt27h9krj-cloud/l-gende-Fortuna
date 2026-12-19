# Génère test/index.html depuis index.html candidat : jeux réutilisés du site principal,
# pas de service worker (évite de polluer le cache du vrai jeu), bandeau ZONE DE TEST.
import pathlib,re
root=pathlib.Path.home()/"workspace/github-pages-site"
s=(root/"index.html").read_text()
t=s.replace('"games/','"../games/').replace('src="games/','src="../games/').replace('href="manifest.json"','href="../manifest.json"')
t=re.sub(r"if\('serviceWorker'in navigator\)\{.*?\n\}\n","/* zone de test : pas de service worker */\n",t,flags=re.S)
assert 'serviceWorker.register' not in t
if '<title>' in t: t=t.replace('<title>','<meta name="robots" content="noindex,nofollow"><title>TEST — ',1)
banner='<div role="status" aria-label="Zone de test Légendes Fortuna, version en essai avant publication" style="position:fixed;left:10px;bottom:10px;z-index:99;background:#ffd94d;color:#111;font-weight:900;padding:10px 14px;border-radius:999px;font-size:15px">🧪 ZONE DE TEST</div>'
t=t.replace('</body>',banner+'</body>',1)
(root/"test/index.html").write_text(t);print('test regenerated',len(t))
