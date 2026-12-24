.class public Lcom/echotrail/study/Chrome;
.super Landroid/webkit/WebChromeClient;
.field private activity:Lcom/echotrail/study/Main;

.method public constructor <init>(Lcom/echotrail/study/Main;)V
 .locals 0
 invoke-direct {p0},Landroid/webkit/WebChromeClient;-><init>()V
 iput-object p1,p0,Lcom/echotrail/study/Chrome;->activity:Lcom/echotrail/study/Main;
 return-void
.end method

.method public onPermissionRequest(Landroid/webkit/PermissionRequest;)V
 .locals 6
 iget-object v0,p0,Lcom/echotrail/study/Chrome;->activity:Lcom/echotrail/study/Main;
 invoke-virtual {p1},Landroid/webkit/PermissionRequest;->getOrigin()Landroid/net/Uri;
 move-result-object v1
 invoke-virtual {v1},Landroid/net/Uri;->toString()Ljava/lang/String;
 move-result-object v1
 const-string v2,"https://appassets.androidplatform.net/"
 invoke-virtual {v2,v1},Ljava/lang/String;->equals(Ljava/lang/Object;)Z
 move-result v3
 if-nez v3,:origin
 const-string v2,"https://appassets.androidplatform.net"
 invoke-virtual {v2,v1},Ljava/lang/String;->equals(Ljava/lang/Object;)Z
 move-result v3
 if-eqz v3,:deny
 :origin
 invoke-virtual {p1},Landroid/webkit/PermissionRequest;->getResources()[Ljava/lang/String;
 move-result-object v1
 array-length v2,v1
 const/4 v3,0x1
 if-ne v2,v3,:deny
 const/4 v4,0x0
 aget-object v2,v1,v4
 const-string v5,"android.webkit.resource.AUDIO_CAPTURE"
 invoke-virtual {v5,v2},Ljava/lang/String;->equals(Ljava/lang/Object;)Z
 move-result v2
 if-eqz v2,:deny
 const-string v2,"android.permission.RECORD_AUDIO"
 invoke-virtual {v0,v2},Landroid/content/Context;->checkSelfPermission(Ljava/lang/String;)I
 move-result v5
 if-nez v5,:request
 invoke-virtual {p1,v1},Landroid/webkit/PermissionRequest;->grant([Ljava/lang/String;)V
 return-void
 :request
 iget-object v5,v0,Lcom/echotrail/study/Main;->pending:Landroid/webkit/PermissionRequest;
 if-nez v5,:deny
 iput-object p1,v0,Lcom/echotrail/study/Main;->pending:Landroid/webkit/PermissionRequest;
 new-array v1,v3,[Ljava/lang/String;
 aput-object v2,v1,v4
 invoke-virtual {v0,v1,v3},Landroid/app/Activity;->requestPermissions([Ljava/lang/String;I)V
 return-void
 :deny
 invoke-virtual {p1},Landroid/webkit/PermissionRequest;->deny()V
 return-void
.end method

.method public onPermissionRequestCanceled(Landroid/webkit/PermissionRequest;)V
 .locals 2
 iget-object v0,p0,Lcom/echotrail/study/Chrome;->activity:Lcom/echotrail/study/Main;
 iget-object v1,v0,Lcom/echotrail/study/Main;->pending:Landroid/webkit/PermissionRequest;
 if-ne p1,v1,:exit
 const/4 v1,0x0
 iput-object v1,v0,Lcom/echotrail/study/Main;->pending:Landroid/webkit/PermissionRequest;
 :exit
 return-void
.end method

.method public onShowFileChooser(Landroid/webkit/WebView;Landroid/webkit/ValueCallback;Landroid/webkit/WebChromeClient$FileChooserParams;)Z
 .locals 5
 iget-object v0,p0,Lcom/echotrail/study/Chrome;->activity:Lcom/echotrail/study/Main;
 iget-object v1,v0,Lcom/echotrail/study/Main;->picker:Landroid/webkit/ValueCallback;
 const/4 v2,0x0
 if-eqz v1,:start
 invoke-interface {v1,v2},Landroid/webkit/ValueCallback;->onReceiveValue(Ljava/lang/Object;)V
 :start
 iput-object p2,v0,Lcom/echotrail/study/Main;->picker:Landroid/webkit/ValueCallback;
 invoke-virtual {p3},Landroid/webkit/WebChromeClient$FileChooserParams;->createIntent()Landroid/content/Intent;
 move-result-object v1
 const/4 v3,0x1
 invoke-virtual {v0,v1,v3},Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
 :end
 .catch Ljava/lang/Exception; {:start .. :end} :fail
 return v3
 :fail
 iput-object v2,v0,Lcom/echotrail/study/Main;->picker:Landroid/webkit/ValueCallback;
 return v2
.end method
