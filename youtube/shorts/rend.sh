cd /home/user/s-hilft/youtube/shorts; O=/tmp/claude-0/s/891963722750/scratchpad/s2/teil
python3 -c "
import json
for i,p in enumerate(json.load(open('plan.json')),1):
    n=round(p['T']*30)
    for k,a in enumerate(range(0,n,150)): print(i,f'$O/{i}_{k:02d}.mkv',a,min(n,a+150))" | xargs -P4 -L1 sh -c 'node shorts.mjs teil $0 $1 $2 $3 || echo FEHLER $1' ; echo fertig; ls $O | wc -l
