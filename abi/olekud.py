# the faces that are rendered once with Cycles and then laid over the moving face in the browser
import numpy as np
ALUS=dict(mouthSmileLeft=.1332,mouthSmileRight=.12,cheekSquintLeft=.05,cheekSquintRight=.05,eyeSquintLeft=.07,eyeSquintRight=.07,eyeWideLeft=.10,eyeWideRight=.10)
def nagu(jaw=0,pk=0,fu=0,mc=0,st=0,na=0,ld=0,uu=0,rl=0,seal=0,blink=0,kulm=0,sis=0,smile=0,cheek=0,sq=0,dim=0,rull=None):
    y=1-.95*min(1,pk/.45); lai=(lambda t:t*t*(3-2*t))(np.clip((jaw-.13)/.16,0,1))*(1-min(1,pk/.30)); C=dict(jawOpen=jaw,mouthPucker=pk,mouthFunnel=fu,mouthClose=mc*(1-seal),mouthRollUpper=.12*lai+.18*seal,mouthRollLower=.08*lai+.22*seal+rl,mouthShrugLower=.12*seal,browInnerUp=sis)
    for s,k,b in(('Left',1.11,1.15),('Right',1.,1.)): C.update({'mouthSmile'+s:((.12+smile)*y+na)*k,'cheekSquint'+s:.05+cheek,'eyeSquint'+s:(.07+sq)*(1-.9*blink),'eyeWide'+s:.10*(1-.9*blink),'mouthStretch'+s:st,'mouthLowerDown'+s:ld,'mouthUpperUp'+s:uu,'eyeBlink'+s:blink,'browOuterUp'+s:kulm*b,'mouthDimple'+s:dim})
    return C,seal
OLEKUD=[('rahu',nagu()),
 ('A',nagu(jaw=.312,st=.34,na=.11,ld=.05,uu=.09,kulm=.26,sis=.12)),
 ('E',nagu(jaw=.200,st=.30,na=.15,ld=.11,uu=.10)),
 ('I',nagu(jaw=.105,st=.54,na=.21,ld=.12,uu=.09,kulm=.12,sis=.06)),
 ('O',nagu(jaw=.200,pk=.54,fu=.30,mc=.085,uu=.02)),
 ('U',nagu(jaw=.105,pk=.80,fu=.12,mc=.066)),
 ('M',nagu(jaw=.10,seal=1,blink=1.)),
 ('F',nagu(jaw=.070,rl=.42,uu=.13,blink=.5)),
 ('naer',nagu(smile=.175,cheek=.29,sq=.136,dim=.04,kulm=.03,sis=.04)),
 ('naerE',nagu(jaw=.150,st=.22,na=.13,ld=.10,uu=.10,smile=.30,cheek=.26,sq=.13,dim=.02,kulm=.22,sis=.07))]
SUUD=['A','E','I','O','U','naerE']      # faces in which the inside of the mouth is rendered on its own, without the lips in front
