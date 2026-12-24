#define UNICODE
#define _UNICODE
#define COBJMACROS
#include <windows.h>
#include <shlobj.h>
#include <shlwapi.h>
#include <stdio.h>
static BOOL browser(WCHAR *p) {
  const WCHAR *names[]={L"msedge.exe",L"chrome.exe"};
  HKEY roots[]={HKEY_CURRENT_USER,HKEY_LOCAL_MACHINE};
  for (int i=0;i<2;i++) {
    WCHAR key[512];
    swprintf(key,512,L"Software\\Microsoft\\Windows\\CurrentVersion\\App Paths\\%ls",names[i]);
    for (int j=0;j<2;j++) {
      DWORD size=MAX_PATH*sizeof(WCHAR);
      if(RegGetValueW(roots[j],key,NULL,RRF_RT_REG_SZ|RRF_RT_REG_EXPAND_SZ,NULL,p,&size)==ERROR_SUCCESS) {
        PathUnquoteSpacesW(p);
        if(PathIsRelativeW(p)==FALSE && PathFileExistsW(p)) return TRUE;
      }
    }
  }
  return FALSE;
}
int WINAPI WinMain(HINSTANCE inst,HINSTANCE prev,LPSTR args,int show) {
  WCHAR path[MAX_PATH],temp[MAX_PATH],program[MAX_PATH],url[2100],cmd[3000];
  DWORD bytes=0,len=2100;
  HRSRC resource=FindResourceW(inst,MAKEINTRESOURCEW(101),RT_RCDATA);
  DWORD size=SizeofResource(inst,resource);
  const void *data=LockResource(LoadResource(inst,resource));
  if(!data||!size||FAILED(SHGetFolderPathW(NULL,CSIDL_LOCAL_APPDATA|CSIDL_FLAG_CREATE,NULL,SHGFP_TYPE_CURRENT,path)))goto fail;
  if(!PathAppendW(path,L"EchoTrail"))goto fail;
  if(!CreateDirectoryW(path,NULL)&&GetLastError()!=ERROR_ALREADY_EXISTS)goto fail;
  if(wcslen(path)>MAX_PATH-32||!GetTempFileNameW(path,L"ech",0,temp)||!PathAppendW(path,L"EchoTrail.html"))goto fail;
  HANDLE f=CreateFileW(temp,GENERIC_WRITE,0,NULL,CREATE_ALWAYS,FILE_ATTRIBUTE_NORMAL,NULL);
  if(f==INVALID_HANDLE_VALUE)goto fail;
  BOOL success=WriteFile(f,data,size,&bytes,NULL);
  CloseHandle(f);
  if(!success||bytes!=size||!MoveFileExW(temp,path,MOVEFILE_REPLACE_EXISTING)) { DeleteFileW(temp);goto fail; }
  if(browser(program) && SUCCEEDED(UrlCreateFromPathW(path,url,&len,0))) {
    swprintf(cmd,3000,L"\"%ls\" \"--app=%ls\"",program,url);
    STARTUPINFOW si={0}; si.cb=sizeof(si);
    PROCESS_INFORMATION process={0};
    if(CreateProcessW(program,cmd,NULL,NULL,FALSE,0,NULL,NULL,&si,&process)) {
      CloseHandle(process.hThread);CloseHandle(process.hProcess);return 0;
    }
  }
  if((INT_PTR)ShellExecuteW(NULL,L"open",path,NULL,NULL,SW_SHOW)>32)return 0;
fail:
  MessageBoxW(NULL,L"无法启动，请确认本地存储可写，并安装 Edge 或 Chrome。",L"EchoTrail",MB_ICONERROR);
  return 1;
}
