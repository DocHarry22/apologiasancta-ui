"""Verify the eight original offline videos without access to the network."""
import hashlib,json,subprocess,sys,zipfile
from pathlib import Path
from xml.etree import ElementTree
activity=ElementTree.parse("AndroidManifest.xml").find("application")
attr="{http://schemas.android.com/apk/res/android}"
assert [a.get(attr+"exported") for a in activity.findall('activity') if a.get(attr+'name').endswith('.WatchActivity')]==['false']
player=Path("src/za/co/docheng/apologiasancta/local/WatchActivity.java").read_text()
assert "addJavascriptInterface(" not in player
assert "setAllowContentAccess(false)" in player and "setAllowFileAccess(false)" in player
print("PASS Player declared private. No JavaScript bridge registered by WatchActivity.")
with zipfile.ZipFile(sys.argv[1]) as apk:
 for name in ['peter', 'grace', 'john', 'saints', 'firstborn', 'cross', 'christmas', 'nicaea']:
  path=Path('res/raw/'+name+'.mp4')
  assert apk.getinfo(str(path)).compress_type==zipfile.ZIP_STORED
  assert path.read_bytes()==apk.read(str(path))
  probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)]))
  assert abs(float(probe['format']['duration'])-35)<.1
  video,audio=probe['streams']
  assert (video['codec_name'],video['width'],video['height'],audio['codec_name'])==('h264',540,960,'aac')
  subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(path),'-f','null','-'],check=True)
  print("PASS",path,"matches the packaged copy. Full 35 seconds decoded. H.264 / AAC, 540×960.",hashlib.sha256(path.read_bytes()).hexdigest())

