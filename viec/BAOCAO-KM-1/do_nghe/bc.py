import re,os,glob,subprocess
O='/home/claude/bt5/do/'; r=['Chạy trên gốc 7eb695f2 (bài mới chép vào bản gốc)','']
for f in sorted(glob.glob(O+'*.txt')):
    t=re.sub(r'\x1b\[[0-9;]*m','',open(f,encoding='utf8').read()); b='cong_cu/'+os.path.basename(f)[:-4]
    L=[x.rstrip()[:260] for x in t.split('\n') if '✗' in x]
    h=subprocess.run(['node',b],capture_output=True,text=True); m=re.findall(r'(\d+) đạt\D+(\d+) hỏng',re.sub(r'\x1b\[[0-9;]*m','',h.stdout))[-1]
    print(b,h.returncode,m); r+=[f'== {b} trên gốc',*L,f'SỐ CA {b}: {int(m[0])+int(m[1])}','']
open('viec/BAOCAO-KM-1/bang_chung_do.txt','w',encoding='utf8').write('\n'.join(r))
