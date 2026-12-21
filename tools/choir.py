"""Render an original wordless SATB miniature with a soft organ and chapel tail.
Run with Python + numpy, from the project root.
"""
import wave
import numpy as np
rng=np.random.default_rng(5914)
rate=24000
mix=np.zeros((rate*24,2))
# Each phrase spans 8 beats at 80 bpm. Breaths are staggered within each part.
score=[
 (1,[67,60,52,48]),(1,[69,60,53,41]),(2,[72,64,55,48]),
 (1,[71,62,55,43]),(1,[69,60,53,45]),(2,[67,59,50,43]),
 (2,[64,60,55,48]),(1,[67,60,52,48]),(1,[69,60,53,41]),
 (2,[72,64,57,45]),(2,[74,65,57,50]),
 (1,[76,67,60,48]),(1,[74,65,59,43]),(2,[72,64,57,45]),
 (1,[69,60,53,41]),(1,[71,62,55,43]),(2,[72,64,55,48]),
 (2,[69,60,53,41]),(1,[67,60,52,43]),(1,[67,59,50,43]),(3,[60,55,52,48])]
formants=[(420,860,2530),(730,1170,2570),(510,1720,2480),(360,820,2400)]
for part in range(4):
    for singer in range(5):
        organ=singer==4
        pan=[.22,.64,.38,.78][part]+rng.uniform(-.1,.1)
        tuning=rng.normal(0,.034)
        drift=rng.uniform(.009,.021)
        vibrato=rng.uniform(4.6,5.8)
        beat=0
        previous=0
        for index,(duration,chord) in enumerate(score):
            phrase=beat//8
            start=int((beat*.75+.06+rng.uniform(-.038,.038))*rate)
            beat+=duration
            pause=.24 if beat%8 in (0,7) else 0
            length=int((duration*.75+.07-pause)*rate)
            t=np.arange(length)/rate
            f=440*2**((chord[part]-69+tuning)/12)
            if not previous: previous=f
            freq=f+(previous-f)*np.exp(-t/.029)
            previous=f
            if not organ:
                freq*=1+.005*np.sin(t*2*np.pi*vibrato+index)+.0025*np.sin(t*7.4+singer)+.003*rng.standard_normal(length)
            phase=np.cumsum(freq)*2*np.pi/rate
            a=np.zeros(length)
            centers=np.array(formants[phrase])*(1.11-part*.052)*rng.uniform(.96,1.04)
            for k in range(1,6 if organ else min(33,int(5200/f))):
                if organ: amp=[.36,.15,.04,.035,.01][k-1]
                else:
                    peaks=np.exp(-.5*((k*f-centers)/[115,125,260])**2)
                    amp=(.26+peaks@[1.7,1.12,.51])/k**1.19
                a+=amp*np.sin(phase*k)
            env=np.minimum(1,t/(.04 if organ else .112+drift))*np.minimum(1,(length/rate-t)/.145)
            a*=env*(.88+.11*np.sin(t*3.2))*(1 if organ else [1,1.08,1.27,1.5][part])
            mix[start:start+length]+=a[:,None]*np.sqrt([1-pan,pan])
for ch in range(2):
    t=np.arange(rate*2)/rate
    ir=rng.normal(size=len(t))*np.exp(-t*3.1)*(t>.03)
    ir*=.7/np.linalg.norm(ir)
    echo=np.fft.irfft(np.fft.rfft(ir,n=2**20)*np.fft.rfft(mix[:,ch],n=2**20))
    mix[:,ch]+=echo[:len(mix)]
mix*=.87/np.max(abs(mix))
with wave.open('synthetic-parish.wav','wb') as file:
    file.setparams((2,2,rate,0,'NONE',''))
    file.writeframes((mix*32767).astype('<i2').tobytes())
