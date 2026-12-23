"""Bundle existing artwork without rendering or modifying any images."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import csv
import io
import sys
from subprocess import run

root = Path(__file__).resolve().parents[1]
target = Path(sys.argv[1]) if len(sys.argv)>1 else root/'cast-pack'
target.mkdir(parents=True, exist_ok=True)
old = '132b52808b0ad078395cac9de3f493b5c050b5e9'
tree = '57aa76167c51e548a835c8d24294f1dbe8790ee4'
looks = {'shen-buyi-qipao':'沈不疑_旗袍','shen-buyi-trench':'沈不疑_长风衣',
         'guying-suit':'孤影_长大衣','guying-waistcoat':'孤影_马甲'}
angles = {'front':'正面','side':'侧面','back':'背面','icon':'头像'}
final,archive = {},{}
index = io.StringIO()
writer = csv.writer(index)
writer.writerow(['人物造型','视角','剪映 PNG','可编辑 SVG','仓库 PNG 原名'])
for key,name in looks.items():
    for angle,view in angles.items():
        stem = key+'-'+angle
        icon = angle=='icon'
        src = 'icons' if icon else 'characters'
        group = 'portraits' if icon else 'figures'
        png = 'assets/png/b-print-v3/'+group+'/'+stem+'.png'
        svg = 'assets/'+src+'/b-print-v3/'+stem+'.svg'
        label = name+'/'+name+'_'+view
        fp,fs = '01_剪映PNG/'+label+'.png','02_矢量SVG/'+label+'.svg'
        final[fp]=(root/png).read_bytes()
        final[fs]=(root/svg).read_bytes()
        writer.writerow([name,view,fp,fs,png])
        if not icon and key in ('shen-buyi-trench','guying-suit'):
            for file in (png,svg):
                for commit in (old,tree):
                    result=run(['git','show',commit+':'+file],cwd=root,capture_output=True)
                    if not result.returncode:
                        archive['V3.0_旧大衣/'+Path(file).name]=result.stdout
                        break
                else:
                    raise RuntimeError('需要完整 Git 历史才能取出 V3.0 旧大衣')
final['00_素材索引.csv']=index.getvalue().encode('utf-8-sig')
for key,name in [('turnarounds','四套人物三视图'),('coats','双人大衣对照')]:
    final['00_预览/'+name+'.png']=(root/'previews'/(key+'.png')).read_bytes()
final['00_使用说明.txt']=('《雌雄》人物定稿 V3.1\n\n剪映直接导入 01_剪映PNG。全身图为 512 × 1536，头像为 512 × 512。\n'
    '沈不疑的侧面朝右，孤影朝左。两张全身图设为相同缩放和纵向位置即可对齐脚底。\n'
    '镜像场景分轨放置两人，擦除只作用于孤影。人物面部是纸白色，外部为透明。\n'
    '小桃木项链另作独立道具，本包未合入人物。\n').encode('utf-8-sig')
for folder,version in [('a-sign','V1_A极简'),('b-print','V1_B版画'),('c-geometry','V1_C几何'),('b-print-v2','V2_四套半侧身')]:
    for src in ('png','characters'):
        for f in (root/'assets'/src/folder).iterdir():
            if f.suffix in ('.svg','.png'):
                archive[version+'/'+f.name]=f.read_bytes()
for board in ('characters','wardrobe'):
    archive['预览/'+board+'.png']=(root/'previews'/(board+'.png')).read_bytes()
for title,package,total in [('雌雄_人物定稿_V3.1',final,16),('雌雄_历史造型备选',archive,26)]:
    for ext in ('.svg','.png'):
        assert sum(p.endswith(ext) and '预览' not in p for p in package)==total
    dest=target/(title+'.zip')
    with ZipFile(dest,'w',ZIP_DEFLATED) as z:
        for p,data in package.items():
            z.writestr(title+'/'+p,data)
    with ZipFile(dest) as z:
        assert z.testzip() is None
        print(title,len(z.namelist()))
