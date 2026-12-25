# Uma parte da gravação: python -P grava.py parte total. Grava o que falta da lista e escuta cada frase com um reconhecedor.
import sys,json,os,subprocess,time
sys.path.insert(0,'/home/user/vozes/en')
B='/home/user/vozes/en/'
if __name__=='__main__':
    p,t=sys.argv[1:3]; t0=time.time()
    subprocess.run([sys.executable,'-P',B+'vozes_en.py',B+'resto.json',p,t],check=True); print('gravou',p,round(time.time()-t0),flush=True)
    import numpy as np
    from faster_whisper import WhisperModel
    m=WhisperModel('/home/user/w',compute_type='int8',cpu_threads=1,num_workers=1)
    for i,x in enumerate(json.load(open(B+'resto.json'))):
        a=B+'clips/'+x['h']
        if i%int(t)!=int(p) or not x['f'] or not os.path.exists(a+'.json'): continue
        d=json.load(open(a+'.json'))
        s=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',a+'.opus','-ar','16000','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
        r,_=m.transcribe(np.pad(s,(3200,8000)),language='en',beam_size=2,without_timestamps=True,condition_on_previous_text=False)
        d['ouviu']=' '.join(y.text.strip() for y in r); json.dump(d,open(a+'.json','w'),ensure_ascii=False)
    print('ouviu',p,round(time.time()-t0),flush=True)
