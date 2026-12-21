# usage: python3 tools/gen_voice.py us|gb|usf|gbf LISTFILE KEY [KEY...]  (KEY is a list name in LISTFILE, e.g. sA1 or words.1)
import json,sys,os,subprocess,soundfile as sf
from kokoro_onnx import Kokoro
def h(t):
  x=5381
  for c in t: x=((x*33)^ord(c))&0xffffffff
  return format(x,'08x')
V={'usf':('af_heart','en-us'),'gbf':('bf_emma','en-gb'),'us':('am_michael','en-us'),'gb':('bm_george','en-gb')}
d=sys.argv[1];v,lang=V[d];L=json.load(open(sys.argv[2]))
T=[]
for k in sys.argv[3:]:
  a,_,b=k.partition('.');T+=L[a][b] if b else L[a]
k=Kokoro('tools/kokoro-v1.0.onnx','tools/voices-v1.0.bin')
os.makedirs('audio/'+d,exist_ok=True);w='/tmp/xv'+d+'.wav';n=0
for t in T:
  o='audio/%s/%s.mp3'%(d,h(t))
  if os.path.exists(o):continue
  a,sr=k.create(t,voice=v,speed=1.0,lang=lang);sf.write(w,a,sr)
  subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,'-ac','1','-b:a','32k',o]);n+=1
  if n%50==0:print(d,n,flush=True)
print(d,'done',n,flush=True)
