"""Generate the church peal and twelve midnight strokes with Python and numpy."""
import wave
import numpy as np

rate = 24000
rng = np.random.default_rng(596)

def bell(hz):
    t = np.arange(rate*9)/rate
    tone = np.zeros_like(t)
    # Hum, prime, minor third, fifth, nominal and upper modes of a cast bell.
    for ratio, gain, decay in [(.501,.45,2.6),(1,.86,2.15),(1.196,.58,1.9),
            (1.503,.21,1.65),(2,.79,1.28),(2.67,.22,.72),(3.01,.16,.61),
            (3.92,.22,.41),(4.16,.16,.24),(5.42,.09,.19),(6.8,.08,.11)]:
        phase = 2*np.pi*hz*ratio*t
        tone += gain*np.exp(-t/decay)*(np.sin(phase)+.69*np.sin(phase*1.0027))
    tone += rng.normal(size=t.size)*.41*np.exp(-t/.016)
    tone *= np.minimum(1,t/.003)*np.minimum(1,(9-t)/.6)
    echoes = np.zeros_like(t)
    for delay, gain in [(.087,.17),(.162,.09),(.273,.06),(.42,.043)]:
        n = int(rate*delay)
        echoes[n:] += tone[:-n]*gain
    return tone+echoes

bank = [bell(hz) for hz in (220,277.18,329.63,440)]
for name, notes, spacing in [('peal',[0,2,1,3,2,0,1,2,0],1.05),('midnight',[0]*12,1.72)]:
    out = np.zeros(round((spacing*(len(notes)-1)+9)*rate))
    for i, note in enumerate(notes):
        start = round(i*spacing*rate)
        out[start:start+len(bank[note])] += bank[note]*(.94+.06*np.cos(i*2))
    out[-rate:] *= np.linspace(1,0,rate)
    with wave.open('synthetic-'+name+'.wav','wb') as f:
        f.setparams((1,2,rate,0,'NONE','NONE'))
        f.writeframes(np.int16(out*29300/max(abs(out))).tobytes())
