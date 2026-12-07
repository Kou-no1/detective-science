// Registration errors never prevent normal learning.
(function(){
  const status=document.getElementById("appStatus");
  if(!status||!("serviceWorker" in navigator)||!window.isSecureContext||!/^https?:$/.test(location.protocol))return;
  function update(){status.textContent=navigator.onLine?"オフライン学習に対応済み":"オフラインで学習中";}
  navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"}).then(()=>navigator.serviceWorker.ready).then(()=>{update();window.addEventListener("online",update);window.addEventListener("offline",update);}).catch(()=>{status.textContent="オフライン準備ができませんでした。オンラインでは学習できます。";});
})();
