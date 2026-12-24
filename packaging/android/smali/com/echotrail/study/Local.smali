.class public Lcom/echotrail/study/Local;
.super Landroid/webkit/WebViewClient;

.method public constructor <init>()V
 .locals 0
 invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V
 return-void
.end method

.method public shouldOverrideUrlLoading(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z
 .locals 1
 const/4 v0, 0x1
 return v0
.end method

.method public shouldInterceptRequest(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
 .locals 5
 invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;
 move-result-object v0
 invoke-virtual {v0}, Landroid/net/Uri;->toString()Ljava/lang/String;
 move-result-object v0
 const-string v1, "https://appassets.androidplatform.net/index.html"
 invoke-virtual {v1,v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
 move-result v0
 if-eqz v0, :miss
 :start
 invoke-virtual {p1}, Landroid/view/View;->getContext()Landroid/content/Context;
 move-result-object v0
 invoke-virtual {v0}, Landroid/content/Context;->getAssets()Landroid/content/res/AssetManager;
 move-result-object v0
 const-string v1, "index.html"
 invoke-virtual {v0,v1}, Landroid/content/res/AssetManager;->open(Ljava/lang/String;)Ljava/io/InputStream;
 move-result-object v2
 new-instance v3, Landroid/webkit/WebResourceResponse;
 const-string v1, "text/html"
 const-string v4, "UTF-8"
 invoke-direct {v3,v1,v4,v2}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/io/InputStream;)V
 :end
 .catch Ljava/io/IOException; {:start .. :end} :miss
 return-object v3
 :miss
 const/4 v0, 0x0
 return-object v0
.end method
