# पूरा ऐप बनाता है: python3 src/build.py (fonts और icons पहले से repo में हैं)
import json,glob,hashlib,subprocess,sys,re,os
for f in('lang.py','angles.py','data.py'):subprocess.run([sys.executable,'src/'+f],check=True)
esb=os.environ.get('ESBUILD','npx esbuild')
def mini(p,extra=''):return subprocess.run(f'{esb} {p} --minify --charset=utf8 {extra}',shell=True,check=True,capture_output=True,text=True).stdout
both=open('src/app.js',encoding='utf-8').read()+'\n'+open('src/alert.js',encoding='utf-8').read()+'\n'+open('src/more.js',encoding='utf-8').read()+'\n'+open('src/engine.js',encoding='utf-8').read().split('if (typeof module')[0]+'\n'+open('src/mt.js',encoding='utf-8').read().split('/*RUN*/')[0]+'\n'+open('src/mt-run.js',encoding='utf-8').read()+'\n'+open('src/read.js',encoding='utf-8').read()+'\n'+open('src/desk.js',encoding='utf-8').read()+'\n'+open('src/update.js',encoding='utf-8').read().replace('__VER__',json.load(open('version.json',encoding='utf-8'))['version'])
open('app.js','w',encoding='utf-8').write(subprocess.run(f'{esb} --minify --charset=utf8 --target=es2018',shell=True,check=True,capture_output=True,text=True,input=both).stdout)
css=mini('src/app.css','--target=chrome80,safari13.1,firefox78')
def face(fam,file,w,rng):return f"@font-face{{font-family:'{fam}';src:url(fonts/{file}) format('woff2');font-weight:{w};font-display:swap;unicode-range:{rng}}}"
LAT='U+0000-00FF,U+2013-2014,U+2018-201D,U+2022,U+2026,U+20B9'
DEV='U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF'
R=[('devanagari',DEV),('bangla','U+0980-09FE,U+0951-0952,U+200C-200D,U+25CC'),('gujarati','U+0A80-0AFF,U+200C-200D,U+25CC'),('gurmukhi','U+0A01-0A76,U+200C-200D,U+25CC'),('kannada','U+0C80-0CF3,U+200C-200D,U+25CC'),('malayalam','U+0D00-0D7F,U+200C-200D,U+25CC'),('odia','U+0B01-0B77,U+200C-200D,U+25CC'),('tamil','U+0B82-0BFA,U+200C-200D,U+25CC'),('telugu','U+0C00-0C7F,U+200C-200D,U+25CC')]
fc=[face('Anek','anek-latin.woff2','100 800',LAT)]+[face('Anek',f'anek-{n}.woff2','100 800',r) for n,r in R]
fc+=[face('Tiro','tiro-latin.woff2','400',LAT)]+[face('Tiro',f'tiro-{n}.woff2','400',r) for n,r in R if n in('devanagari','bangla','gurmukhi','kannada','tamil','telugu')]
AR='U+0600-06FF,U+0750-077F,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC'
fc+=[face('Naskh','naskh-400.woff2','400',AR),face('Naskh','naskh-700.woff2','500 800',AR)]
# एक ही फ़ॉन्ट-नाम में कई लिपियाँ: भाषा के हिसाब से दंड सही लिपि से आए, इसलिए क्रम में देवनागरी आख़िर में
css=css.replace('"Anek Devanagari",Anek Latin','Anek').replace('Anek Devanagari,Anek Latin','Anek')
css=re.sub(r'--b:[^;}]+','--b:Anek,Naskh,system-ui,sans-serif',css);css=re.sub(r'--d:[^;}]+','--d:Tiro,Anek,Naskh,Georgia,serif',css)
open('fonts.css','w').write('\n'.join(fc))
html=open('src/index.html',encoding='utf-8').read().replace('/*CSS*/',css+'\n'+''.join(fc))
os.remove('fonts.css')
open('index.html','w',encoding='utf-8').write(html)
core=['./','index.html','app.js','manifest.webmanifest','data/desk.json','data/angles/hi.json','data/angles/en.json','icons/192.png']+sorted(glob.glob('lang/*.json'))+['fonts/anek-devanagari.woff2','fonts/anek-latin.woff2','fonts/tiro-devanagari.woff2','fonts/tiro-latin.woff2']
h=hashlib.sha1(b''.join(open(p,'rb').read() for p in core if p!='./')).hexdigest()[:10]
open('sw.js','w',encoding='utf-8').write(open('src/sw.js',encoding='utf-8').read().replace('/*ALERT*/',open('src/alert.js',encoding='utf-8').read()).replace('__V__',h).replace('__CORE__',json.dumps(core)))
print(h,len(html),os.path.getsize('app.js'))
