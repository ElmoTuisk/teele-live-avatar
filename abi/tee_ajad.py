# letter times for the two ready-made sound clips, in the same form in which ElevenLabs sends them: chars, char_start_times_ms, char_durations_ms
import json,os,re
W=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); K=dict(A='a',Õ='õ',E='e',U='u',I='i',O='o')
def kirjuta(nimi,tekst,sounds):      # sounds: (start ms, length ms, letter) in the order of the text; other characters get the time in between
    ch=[];st=[];du=[];i=0
    for c in tekst:
        if i<len(sounds) and c.lower()==sounds[i][2]: st.append(sounds[i][0]); du.append(sounds[i][1]); i+=1
        else: st.append(st[-1]+du[-1] if st else 0); du.append(0)
        ch.append(c)
    assert i==len(sounds),(nimi,i,sounds[i]); json.dump(dict(tekst=tekst,chars=ch,char_start_times_ms=st,char_durations_ms=du),open(W+'/heli/%s.json'%nimi,'w',encoding='utf-8'),ensure_ascii=False); print(nimi,len(sounds),'sounds')
L=[l.split() for l in open(W+'/../Teele-10/abi/tere11.cues',encoding='utf-8') if l.strip() and l[0]!='#']; kirjuta('tervitus','Tere õhtust! Mina olen Teele.',[(int(a),int(b),c.lower()) for a,b,c in L if a!='1058'])      # the breath after the last t has no letter of its own
s=open(W+'/../Teele-uleandmine/veeb/stuudio.js',encoding='utf-8').read(); i=s.index('"talv.wav":')+11; T=json.loads(s[i:s.index(']]',i)+2]); H='sin'+'talin'+'vanalin'+'särab'+'a'+'studios'+'on'+'täna'+'täpselt'+'üks'+'krad'+'üle'+'nuli'; assert len(T)==len(H),(len(T),len(H))
KL={'m':1,'p':2,'b':2,'v':3,'t':4,'d':4,'n':4,'l':5,'r':6,'s':7,'i':8,'e':8,'k':9,'g':9,'u':10,'o':10,'a':11}; print('class mismatches',[(k,c,T[k][2]) for k,c in enumerate(H) if c in KL and KL[c]!=T[k][2]])
T=[(a-1.42,b,c) for a,b,c in T[8:]]; H=H[8:]      # heli/talv.wav starts 1.42 s into the original clip: the opening call line is cut off
kirjuta('talv','Vanalinn särab ja stuudios on täna täpselt üks kraad üle nulli.',[(round(a*1000),round(b*1000),c) for (a,b,_),c in zip(T,H)])
