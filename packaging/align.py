import zipfile,struct
with zipfile.ZipFile("unsigned.apk") as src, zipfile.ZipFile("aligned.apk","w") as dest:
    for info in src.infolist():
        blob=src.read(info.filename)
        info.extra=b''
        if info.compress_type==zipfile.ZIP_STORED:
            pad=(-(dest.fp.tell()+30+len(info.filename.encode())))%4
            if pad:info.extra=struct.pack("<HH",0xCAFE,pad)+bytes(pad)
        dest.writestr(info,blob)
