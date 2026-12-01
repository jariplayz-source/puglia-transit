import re
import os
D=os.path.dirname(os.path.abspath(__file__))+"/"
parts=["a_data.js","b_mon.js","c1_hero.js","c2_flow.js","c3_fight.js","c4_ai.js","e_ch1.js","e_ch2.js","e_camp.js","g_avatar.js","f_view.js"]
s="\n".join(open(D+p).read() for p in parts)
s=s.replace("/*@CSSDICE@*/",open(D+"dicecss.txt").read().replace("`","\\`"))
s=s.replace("/*@DICE@*/",open(D+"dicecode.js").read())
open(D+"../../app/assets/rpg.js","w").write(s)
print(len(s))
