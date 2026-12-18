import json,sys,os,time,subprocess,soundfile as sf
from kokoro_onnx import Kokoro
def h(t):
  x=5381
  for c in t: x=((x*33)^ord(c))&0xffffffff
  return format(x,'08x')
k=Kokoro('tools/kokoro-v1.0.onnx','tools/voices-v1.0.bin')
T=json.load(open('tools/sents.json'));n=int(sys.argv[1]) if len(sys.argv)>1 else len(T)
for d,v,lang in [('us','am_michael','en-us'),('gb','bm_george','en-gb')]:
  os.makedirs('audio/'+d,exist_ok=True)
  for t in T[:n]:
    o='audio/%s/%s.mp3'%(d,h(t))
    if os.path.exists(o):continue
    a,sr=k.create(t,voice=v,speed=1.0,lang=lang);sf.write('x.wav',a,sr)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i','x.wav','-ac','1','-b:a','32k',o])
