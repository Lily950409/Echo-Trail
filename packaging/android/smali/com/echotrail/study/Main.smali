.class public Lcom/echotrail/study/Main;
.super Landroid/app/Activity;
.field public web:Landroid/webkit/WebView;
.field public picker:Landroid/webkit/ValueCallback;
.field public pending:Landroid/webkit/PermissionRequest;
.field public volatile backup:Ljava/lang/String;

.method public constructor <init>()V
 .locals 0
 invoke-direct {p0}, Landroid/app/Activity;-><init>()V
 return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
 .locals 4
 invoke-super {p0,p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V
 new-instance v0, Landroid/webkit/WebView;
 invoke-direct {v0,p0}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V
 iput-object v0,p0,Lcom/echotrail/study/Main;->web:Landroid/webkit/WebView;
 invoke-virtual {v0}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;
 move-result-object v1
 const/4 v2, 0x1
 invoke-virtual {v1,v2}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V
 invoke-virtual {v1,v2}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V
 const/4 v2, 0x0
 invoke-virtual {v1,v2}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V
 invoke-virtual {v1,v2}, Landroid/webkit/WebSettings;->setAllowContentAccess(Z)V
 invoke-virtual {v1,v2}, Landroid/webkit/WebSettings;->setMediaPlaybackRequiresUserGesture(Z)V
 new-instance v1, Lcom/echotrail/study/Local;
 invoke-direct {v1}, Lcom/echotrail/study/Local;-><init>()V
 invoke-virtual {v0,v1}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V
 new-instance v1, Lcom/echotrail/study/Chrome;
 invoke-direct {v1,p0}, Lcom/echotrail/study/Chrome;-><init>(Lcom/echotrail/study/Main;)V
 invoke-virtual {v0,v1}, Landroid/webkit/WebView;->setWebChromeClient(Landroid/webkit/WebChromeClient;)V
 const-string v1, "EchoBackup"
 invoke-virtual {v0,p0,v1}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V
 invoke-virtual {p0,v0}, Landroid/app/Activity;->setContentView(Landroid/view/View;)V
 const-string v1, "https://appassets.androidplatform.net/index.html"
 invoke-virtual {v0,v1}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V
 return-void
.end method

.method public save(Ljava/lang/String;)V
 .locals 3
 .annotation runtime Landroid/webkit/JavascriptInterface;
 .end annotation
 iput-object p1,p0,Lcom/echotrail/study/Main;->backup:Ljava/lang/String;
 new-instance v0,Landroid/content/Intent;
 const-string v1,"android.intent.action.CREATE_DOCUMENT"
 invoke-direct {v0,v1},Landroid/content/Intent;-><init>(Ljava/lang/String;)V
 const-string v1,"android.intent.category.OPENABLE"
 invoke-virtual {v0,v1},Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;
 const-string v1,"application/json"
 invoke-virtual {v0,v1},Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;
 const-string v1,"android.intent.extra.TITLE"
 const-string v2,"EchoTrail.json"
 invoke-virtual {v0,v1,v2},Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;
 const/4 v1,0x2
 invoke-virtual {p0,v0,v1},Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
 return-void
.end method

.method protected onActivityResult(IILandroid/content/Intent;)V
 .locals 5
 invoke-super {p0,p1,p2,p3},Landroid/app/Activity;->onActivityResult(IILandroid/content/Intent;)V
 const/4 v0,0x1
 const/4 v4,0x0
 if-ne p1,v0,:export
 iget-object v0,p0,Lcom/echotrail/study/Main;->picker:Landroid/webkit/ValueCallback;
 if-eqz v0,:exit
 iput-object v4,p0,Lcom/echotrail/study/Main;->picker:Landroid/webkit/ValueCallback;
 invoke-static {p2,p3}, Landroid/webkit/WebChromeClient$FileChooserParams;->parseResult(ILandroid/content/Intent;)[Landroid/net/Uri;
 move-result-object v1
 invoke-interface {v0,v1},Landroid/webkit/ValueCallback;->onReceiveValue(Ljava/lang/Object;)V
 return-void
 :export
 const/4 v0,0x2
 if-ne p1,v0,:exit
 iget-object v1,p0,Lcom/echotrail/study/Main;->backup:Ljava/lang/String;
 iput-object v4,p0,Lcom/echotrail/study/Main;->backup:Ljava/lang/String;
 const/4 v0,-0x1
 if-ne p2,v0,:exit
 if-eqz p3,:exit
 if-eqz v1,:exit
 :start
 invoke-virtual {p3},Landroid/content/Intent;->getData()Landroid/net/Uri;
 move-result-object v0
 invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;
 move-result-object v2
 invoke-virtual {v2,v0},Landroid/content/ContentResolver;->openOutputStream(Landroid/net/Uri;)Ljava/io/OutputStream;
 move-result-object v2
 const-string v0,"UTF-8"
 invoke-virtual {v1,v0},Ljava/lang/String;->getBytes(Ljava/lang/String;)[B
 move-result-object v3
 invoke-virtual {v2,v3},Ljava/io/OutputStream;->write([B)V
 invoke-virtual {v2},Ljava/io/OutputStream;->close()V
 const-string v0,"备份已保存"
 :end
 .catch Ljava/lang/Exception; {:start .. :end} :error
 goto :notice
 :error
 const-string v0,"备份保存失败，请重新选择位置"
 :notice
 invoke-static {p0,v0,v4},Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;
 move-result-object v0
 invoke-virtual {v0},Landroid/widget/Toast;->show()V
 :exit
 return-void
.end method

.method public onRequestPermissionsResult(I[Ljava/lang/String;[I)V
 .locals 3
 invoke-super {p0,p1,p2,p3},Landroid/app/Activity;->onRequestPermissionsResult(I[Ljava/lang/String;[I)V
 iget-object v0,p0,Lcom/echotrail/study/Main;->pending:Landroid/webkit/PermissionRequest;
 if-eqz v0,:done
 const/4 v1,0x0
 iput-object v1,p0,Lcom/echotrail/study/Main;->pending:Landroid/webkit/PermissionRequest;
 array-length v2,p3
 if-eqz v2,:deny
 aget v2,p3,v1
 if-nez v2,:deny
 invoke-virtual {v0},Landroid/webkit/PermissionRequest;->getResources()[Ljava/lang/String;
 move-result-object v2
 invoke-virtual {v0,v2},Landroid/webkit/PermissionRequest;->grant([Ljava/lang/String;)V
 return-void
 :deny
 invoke-virtual {v0},Landroid/webkit/PermissionRequest;->deny()V
 :done
 return-void
.end method

.method protected onDestroy()V
 .locals 1
 iget-object v0,p0,Lcom/echotrail/study/Main;->web:Landroid/webkit/WebView;
 invoke-virtual {v0},Landroid/webkit/WebView;->destroy()V
 invoke-super {p0},Landroid/app/Activity;->onDestroy()V
 return-void
.end method
