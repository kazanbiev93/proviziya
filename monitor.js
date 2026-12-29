(function(){
  "use strict";
  var cfg=window.PROVIZIYA_MONITOR_CONFIG;
  if(!cfg||!cfg.token||cfg.host!=="https://us.i.posthog.com")return;
  var visit;
  try{visit=crypto.randomUUID()}catch(_){return}
  var allowed=new Set(["app_load","auth_error","register_error","startup_error","refresh_error","operation_error","runtime_error","promise_error"]);
  var counts=Object.create(null),total=0;
  window.pvMonitor=function(event,ms){
    try{
      if(!allowed.has(event)||total>=30||(counts[event]||0)>=5)return;
      counts[event]=(counts[event]||0)+1;total++;
      var props={$process_person_profile:false,$geoip_disable:true};
      if(event==="app_load"&&Number.isFinite(ms))props.load_ms=Math.min(120000,Math.max(0,Math.round(ms/100)*100));
      fetch(cfg.host+"/i/v0/e/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({api_key:cfg.token,event:"pv_"+event,distinct_id:visit,properties:props}),credentials:"omit",referrerPolicy:"no-referrer",keepalive:true}).catch(function(){});
    }catch(_){}
  };
  window.addEventListener("error",function(e){if(e.error)window.pvMonitor("runtime_error")});
  window.addEventListener("unhandledrejection",function(){window.pvMonitor("promise_error")});
})();