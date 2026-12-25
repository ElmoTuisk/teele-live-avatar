// Speech rules: turns timed sounds into face movements.  The goals and strengths are the ones of the video (Teele-10/kone10.py), so she speaks the same way live.
// A track is a list of [start, end, sound] in seconds; sounds are Estonian letters.  jaw..uu: face, ots/ette/selg: tongue
const G={
 jaw:[{A:[.312,1],Ä:[.290,1],Õ:[.200,.8],E:[.200,.85],Ö:[.170,1],I:[.112,1.1],Ü:[.095,1.2],O:[.200,1],U:[.105,1.2],H:[.150,.12],K:[.145,.28],R:[.118,1],L:[.165,.6],N:[.122,1.1],T:[.095,1.6],S:[.076,3],Š:[.080,3],F:[.070,2.2],M:[.100,.6],B:[.105,.6],_:[0,.9]},.034,.034,15],
 pk:[{U:[.80,1.4],Ü:[.78,1.4],O:[.54,2],Ö:[.50,1.9],Š:[.34,1.6],A:[0,3.6],Ä:[0,3.6],E:[0,.8],I:[0,1],Õ:[0,.5],F:[0,.4],M:[0,.2],B:[0,.2],S:[0,.25],_:[0,.6]},.054,.056,18],
 fu:[{U:[.12,1.4],Ü:[.10,1.4],O:[.30,2],Ö:[.26,1.9],Š:[.26,1.6],A:[0,3.6],Ä:[0,3.6],E:[0,.8],I:[0,1],Õ:[0,.5],F:[0,.4],M:[0,.2],B:[0,.2],S:[0,.25],_:[0,.6]},.054,.056,18],
 mc:[{U:[.066,1.2],Ü:[.062,1.2],O:[.085,1.2],Ö:[.070,1.2],I:[.012,.8],S:[0,1],Š:[0,1],A:[0,.8],Ä:[0,.8],E:[0,.8],Õ:[0,.8],F:[0,1],_:[0,.8]},.045,.045,18],
 st:[{I:[.56,1.2],E:[.30,.9],Ä:[.40,1],S:[.24,.7],Õ:[.10,.6],A:[.34,1],O:[0,1],U:[0,1],Ö:[0,1],Ü:[0,1],Š:[0,1],F:[.08,.4],T:[.08,.2],N:[.08,.2],L:[.08,.2],R:[.06,.2],K:[.05,.12],M:[.03,.3],B:[0,.3],_:[0,.6]},.045,.045,16],
 na:[{I:[.22,1.2],E:[.15,.9],Ä:[.13,.9],S:[.06,.6],A:[.11,.9],O:[0,1],U:[0,1],Ö:[0,1],Ü:[0,1],Š:[0,.8],F:[0,.4],Õ:[0,.5],M:[0,.3],B:[0,.3],_:[0,.6]},.045,.045,16],
 ld:[{A:[.05,.7],Ä:[.08,.8],E:[.11,.9],I:[.11,.9],Õ:[.08,.7],O:[0,1],U:[0,1],Ö:[.01,1],Ü:[.01,1],S:[.15,1],Š:[.10,1],F:[0,1.4],T:[.10,.6],N:[.07,.5],L:[.08,.5],K:[.06,.25],R:[.08,.4],M:[0,.6],B:[0,.6],_:[0,.6]},.034,.034,13],
 uu:[{A:[.09,.7],Ä:[.11,.8],E:[.10,.9],I:[.09,.9],Õ:[.06,.7],O:[.02,1],U:[0,1],Ö:[.03,1],Ü:[.02,1],S:[.10,1],Š:[.08,1],F:[.13,1.4],T:[.05,.5],N:[.04,.5],L:[.05,.5],K:[.04,.25],R:[.05,.4],M:[0,.6],B:[0,.6],_:[0,.6]},.034,.034,13],
 rl:[{F:[.42,1.6]},.040,.036,12],                                                    // F and V: the lower lip goes up to the upper teeth
 ots:[{T:[1,1],N:[1,1],L:[1,1],R:[1,1.2],S:[.22,1],Š:[.12,1],A:[0,.95],Ä:[0,.9],E:[0,.9],I:[0,.9],O:[0,.9],U:[0,.9],Ö:[0,.9],Ü:[0,.9],Õ:[0,.9],K:[0,.6],F:[0,.4],M:[.1,.3],B:[0,.3],_:[0,.7]},.026,.018,8],
 ette:[{T:[.72,1],N:[.72,1],L:[.80,1],R:[.40,.8],S:[.12,1.2],Š:[.05,1.2],E:[.62,.9],Ä:[.45,.8],I:[.70,1],Ü:[.60,1],Ö:[.45,.8],Õ:[.35,.6],A:[.20,.7],O:[0,.8],U:[0,.8],K:[.1,.4],_:[.25,.6]},.030,.030,12],
 selg:[{K:[.9,1],I:[.60,.8],Ü:[.58,.8],E:[.62,.8],Ö:[.50,.8],Ä:[.30,.8],U:[.30,.8],O:[.08,.8],Õ:[.55,.7],A:[.12,.8],L:[.1,.4],T:[.15,.4],N:[.15,.4],S:[.25,.6],Š:[.35,.6],_:[0,.6]},.030,.030,12]
};
const PAUS={jaw:.045,ld:.03,ette:.3};
const KEYS=Object.keys(G);
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=x=>x*x*(3-2*x);
// written letter -> sound with its own mouth shape
export const TAHT={a:'A',ä:'Ä',e:'E',i:'I',j:'I',y:'Ü',o:'O',õ:'Õ',ö:'Ö',u:'U',ü:'Ü',h:'H',k:'K',g:'K',c:'K',q:'K',x:'K',r:'R',l:'L',n:'N',t:'T',d:'T',s:'S',z:'S',š:'Š',ž:'Š',f:'F',v:'F',w:'F',m:'M',b:'B',p:'B'};
// rest and pauses are filled in between the sounds, exactly as for the video
export function rada(cues){
 const Q=[];if(!cues.length)return Q;
 Q.push([-1e9,cues[0][0]-.13,'_']);
 cues.forEach((a,i)=>{const b=cues[i+1];Q.push(a);const g=b?b[0]-a[1]:99;
  if(g>.10)Q.push([a[1]+.05,b?Math.max(a[1]+.06,b[0]-.09):1e9,g<.7?'~':'_']);});
 return Q;
}
const TAPS=[-1.6,-.8,0,.8,1.6],TW=TAPS.map(x=>Math.exp(-.5*x*x)),TS=TW.reduce((a,b)=>a+b);
function vaartus(Q,k,t){          // one movement at one moment
 const [goals,th0,th1]=G[k];let num=0,den=1e-6;
 for(const [s,e,p] of Q){
  if(s-t>.45||t-e>.45)continue;
  const q=p==='~'?[PAUS[k]||0,.6]:goals[p]||[0,.10];
  const d=Math.max((s-t)/th0,(t-e)/th1,0),w=q[1]*Math.exp(-d*Math.sqrt(d));
  num+=w*q[0];den+=w;
 }
 return num/den;
}
const sile=(Q,k,t)=>{const h=G[k][3]/1000;let v=0;for(let i=0;i<5;i++)v+=TW[i]*vaartus(Q,k,t+TAPS[i]*h);return v/TS;};
function sulg(cues,t){            // M, B, P: lips meet when the voice is cut off, press for a moment and let go
 let v=0;
 for(let k=0;k<cues.length;k++){
  const [s,e,p]=cues[k];if(p!=='M'&&p!=='B')continue;if(s-t>.3||t-e>.3)continue;
  const algus=k===0||s-cues[k-1][1]>.10,a=algus?.17:.047,r=algus?.060:.066;
  v=Math.max(v,sm(clamp(Math.min((t-s+a)/r,(e+.018-t)/.036))));
 }
 return v;
}
// face movements at time t.  loud: loudness 0..1.15 around t.  Writes the values into C (names as in the model)
export function suu(cues,Q,t,loud,C){
 const g={};for(const k of KEYS)g[k]=Q.length?sile(Q,k,k==='jaw'?t+.008:k==='pk'||k==='fu'?t+.012:t):0;
 const amp=clamp(.86+.17*loud,.86,1.04);let J=g.jaw>.09?.09+(g.jaw-.09)*amp:g.jaw;
 const s=Q.length?sulg(cues,t):0;
 C.jawOpen+=J;C.mouthPucker+=g.pk;C.mouthFunnel+=g.fu;C.mouthClose+=g.mc*(1-s);
 for(const [n,v] of [['mouthStretch',g.st],['mouthSmile',g.na],['mouthLowerDown',g.ld],['mouthUpperUp',g.uu]]){C[n+'Left']+=v;C[n+'Right']+=v;}
 const lai=sm(clamp((J-.13)/.16))*(1-clamp(C.mouthPucker/.30));
 C.mouthRollUpper+=.12*lai+.18*s;C.mouthRollLower+=.08*lai+.22*s+g.rl;C.mouthShrugLower+=.12*s;
 const alla=clamp((C.jawOpen-.10)/.09);
 return {sulg:s,yles:clamp((g.ots-.15)*2.4)*(5.5+34.3*C.jawOpen+alla)/7.2,selg:g.selg,ette:g.ette,jaw:J,ymar:g.pk};
}
