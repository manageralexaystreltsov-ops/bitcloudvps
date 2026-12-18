(function(){
var RATE=540;
var path=location.pathname.replace(/\/index\.html$/,"/");
var seg=path.match(/^\/([a-z]{2})\//);
var loc=seg?seg[1]:"";
var lang=(document.documentElement.getAttribute("lang")||"en").toLowerCase().slice(0,2);
var on=(!loc||loc==="ru"||lang==="ru")&&!/\/(pay|panel)\//.test(path);
function grp(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"\u00a0");}
function fmt(v){var t=v*RATE;t=t>=100?Math.round(t/10)*10:Math.round(t);return grp(t)+"\u00a0\u20b8";}
window.NVKZT={on:on,rate:RATE,fmt:fmt};
if(!on)return;
var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,SELECT:1,OPTION:1,CODE:1,PRE:1,NOSCRIPT:1,TEMPLATE:1};
var RE=/\$[ \u00a0]?(\d[\d,]*(?:\.\d{1,2})?)/g;
function conv(txt){
  if(txt.indexOf("$")<0)return txt;
  return txt.replace(RE,function(m,num){var v=parseFloat(num.replace(/,/g,""));return isFinite(v)?fmt(v):m;});
}
function okEl(el){
  if(!el||!el.tagName||SKIP[el.tagName])return false;
  if(el.hasAttribute&&(el.hasAttribute("data-nokzt")||el.classList&&el.classList.contains("no-kzt")))return false;
  return true;
}
function walk(node){
  if(node.nodeType===3){
    var p=node.parentNode;
    if(!okEl(p))return;
    var next=conv(node.nodeValue);
    if(next!==node.nodeValue)node.nodeValue=next;
    return;
  }
  if(node.nodeType!==1||!okEl(node))return;
  var kids=node.childNodes;
  for(var i=0;i<kids.length;i++)walk(kids[i]);
}
var busy=false;
function run(){if(busy)return;busy=true;try{walk(document.body);}finally{busy=false;}}
function start(){
  run();
  if(!window.MutationObserver)return;
  var mo=new MutationObserver(function(list){
    if(busy)return;
    busy=true;
    try{
      for(var i=0;i<list.length;i++){
        var added=list[i].addedNodes;
        for(var j=0;j<added.length;j++){
          var n=added[j];
          if(n.nodeType===1&&n.id==="nvGate")continue;
          walk(n);
        }
      }
    }finally{busy=false;}
  });
  mo.observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);
else start();
})();
