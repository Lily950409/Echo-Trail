"""Restore the seven split files and check all original Git objects. Python 3.8+."""
from pathlib import Path
import hashlib, json, os, tempfile, sys, zipfile
root = Path(__file__).resolve().parent
os.chdir(root)
entries = json.loads(Path("backup-manifest.json").read_text(encoding="utf-8"))
def safe(name):
    path = Path(name)
    if path.is_absolute() or '..' in path.parts or root not in path.resolve().parents:
        raise ValueError(name)
    return path
def check(data, entry):
    digest = hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()
    if digest != entry["sha"] or len(data) != entry["size"]:
        raise ValueError("File verification failed: " + entry["path"])
source = Path("EchoTrail-v20.zip")
if source.exists():
    if hashlib.sha256(source.read_bytes()).hexdigest() != "a592ebc2a8f7029cd1b705050e8855e2dcd0106297d3b6c20d6ef20734237a5f":
        raise ValueError("Unexpected ZIP checksum")
    with zipfile.ZipFile(source) as original:
        for item in entries:
            path = safe(item["path"])
            if item.get("needs_zip") and not path.exists():
                data = original.read(item["path"])
                check(data, item)
                path.parent.mkdir(parents=True, exist_ok=True)
                with path.open("xb") as out:
                    out.write(data)
for item in entries:
    path = safe(item["path"])
    if item.get("needs_zip") and not path.exists():
        sys.exit("Place EchoTrail-v20.zip beside restore.py and try again.")
    if "parts" in item and not path.exists():
        data = b"".join(safe(p).read_bytes() for p in item["parts"])
        if hashlib.sha256(data).hexdigest() != item["sha256"]:
            raise ValueError("Part checksum failed: " + str(path))
        check(data, item)
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("xb") as out:
            out.write(data)
        print("Restored", path)
    check(path.read_bytes(), item)
print(len(entries), "original files verified")
if "--zip" in sys.argv:
    with zipfile.ZipFile("EchoTrail-v20-restored.zip", "x", zipfile.ZIP_DEFLATED) as z:
        for item in entries:
            z.write(item["path"])
        z.writestr("README.md",Path("README.md").read_bytes().split(b"<!-- original -->\n")[-1])
    print("Created EchoTrail-v20-restored.zip")
