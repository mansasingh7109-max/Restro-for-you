// ============================================================
// real-order-only.js - V4 - OLD CODE WITH NEW UPDATE
// Use: <script src="real-order-only.js"></script> - SABSE LAST ME
// OLD CODE SAVE - V3 ka pura code neeche comment me safe hai
// NEW FIX V4:
// 1. window.open ko haath nahi lagayega - WhatsApp box gayab nahi hoga
// 2. OTP ko haath nahi lagayega
// 3. OTP box khud 2 word me karega:
//    OTP Saved by Admin - 9654
//    OTP Saved by Customer - 9654
// ============================================================
(function(){
"use strict";

// ---------- OLD CODE SAVE - V3 - KUCH HATAYA NAHI ----------
// OLD SAVE: window.pushLocalOrdersToFirebase = function(){ return false; }
// OLD SAVE: window.__BLOCK_AUTO_FASTSAVE__ = true
// OLD SAVE: getCustomer() - customerLogin / restro_customer / popup_name / restro_mobile se
// OLD SAVE: makeKey(orderId + "|" + dateTime + "|" + mobile)
// OLD SAVE: saveRealOrder(orderData) - Firestore orders + restro_orders + RTDB + localStorage

// ---------- 0) NATIVE WINDOW.OPEN BACHAO - OLD CODE WITH NEW FIX ----------
// OLD SAVE: var _nativeOpen = window.open;
// OLD SAVE: try{ if(window.__nativeOpenSaved) _nativeOpen = window.__nativeOpenSaved; }catch(e){}
// OLD SAVE: window.__nativeOpenSaved = _nativeOpen;
// OLD SAVE: function safeOpen(){ try{ return _nativeOpen.apply(window, arguments); }catch(e){ return null; } }
// OLD SAVE: window.open = safeOpen;
// OLD SAVE: setTimeout(function(){ window.open = safeOpen; }, 1000);
// OLD SAVE: setTimeout(function(){ window.open = safeOpen; }, 3000);
// NEW V4: Upar wala pura window.open wala part BAND hai - isi se WhatsApp box gayab ho raha tha
// NEW V4: window.open ko jaisa hai waisa hi rehne do, usko chhedo mat

// ---------- 1) AUTO WALA ORDER BAND - OLD SAME ----------
window.__REAL_ORDER_ONLY__ = true;
window.__BLOCK_AUTO_FASTSAVE__ = true;
window.pushLocalOrdersToFirebase = function(){
  console.log("⛔ real-order-only V4: auto-push BAND hai - Real Order hi save hoga");
  return false;
};

// ---------- 2) USER NE PLACE ORDER DABAYA YA NAHI - OLD SAME ----------
window.__USER_CLICKED_PLACE_ORDER = false;
window.__LAST_CLICK_TIME = 0;
document.addEventListener("click", function(e){
  try{
    var t = e.target;
    var txt = "";
    if(t){ txt = (t.innerText || t.textContent || "") + " " + (t.value || ""); }
    var low = txt.toLowerCase();
    if(low.indexOf("place order")>=0 || low.indexOf("send order")>=0 || low.indexOf("send")>=0 && low.indexOf("order")>=0 || low.indexOf("checkout")>=0 || low.indexOf("whatsapp")>=0 && low.indexOf("send")>=0){
      window.__USER_CLICKED_PLACE_ORDER = true;
      window.__LAST_CLICK_TIME = Date.now();
      setTimeout(function(){ window.__USER_CLICKED_PLACE_ORDER = false; }, 10000);
    }
  }catch(e){}
}, true);

// ---------- 3) CUSTOMER LOGIN NIKALO - OLD SAME ----------
function getCustomer(){
  var c = { id:"", name:"", mobile:"" };
  try{
    var keys = ["customerLogin","currentCustomer","loginUser","customerData","restro_customer","santra_customer"];
    for(var i=0;i<keys.length;i++){
      var v = localStorage.getItem(keys[i]);
      if(v){
        try{
          var j = JSON.parse(v);
          if(j && typeof j === "object"){
            c.id = j.id || j.customerId || j.uid || j.loginId || c.id;
            c.name = j.name || j.customerName || c.name;
            c.mobile = j.mobile || j.customerMobile || j.loginMobile || j.phone || j.loginMobile || c.mobile;
            if(!c.mobile) c.mobile = j.mobile || "";
            if(!c.name) c.name = j.name || "";
          }
        }catch(e){}
        if(c.name && c.mobile) break;
      }
    }
    if(!c.name) c.name = localStorage.getItem("popup_name") || localStorage.getItem("restro_name") || localStorage.getItem("customerName") || localStorage.getItem("loginName") || localStorage.getItem("name") || "";
    if(!c.mobile) c.mobile = localStorage.getItem("restro_mobile") || localStorage.getItem("customerMobile") || localStorage.getItem("loginMobile") || localStorage.getItem("customer_mobile") || localStorage.getItem("mobile") || localStorage.getItem("phone") || "";
    if(!c.id) c.id = localStorage.getItem("customerId") || localStorage.getItem("loginId") || localStorage.getItem("customerUID") || localStorage.getItem("uid") || c.mobile || "";
    if(c.mobile) c.mobile = String(c.mobile).replace(/\D/g,"").slice(-10);
  }catch(e){}
  return c;
}

// ---------- 4) DATE-TIME SAAF KARO - OLD SAME ----------
function normalizeDateTime(dt){
  try{
    if(!dt) return new Date().toISOString().slice(0,16);
    if(typeof dt === "object"){
      if(dt.toDate) return dt.toDate().toISOString().slice(0,16);
      if(dt.seconds) return new Date(dt.seconds*1000).toISOString().slice(0,16);
      return new Date().toISOString().slice(0,16);
    }
    var s = String(dt).trim();
    var d = new Date(s);
    if(!isNaN(d.getTime())){
      var y = d.getFullYear(), mo = String(d.getMonth()+1).padStart(2,"0"), da = String(d.getDate()).padStart(2,"0"), h = String(d.getHours()).padStart(2,"0"), mi = String(d.getMinutes()).padStart(2,"0");
      return y+"-"+mo+"-"+da+"T"+h+":"+mi;
    }
    return s.slice(0,16);
  }catch(e){ return new Date().toISOString().slice(0,16); }
}

// ---------- 5) DUPLICATE LIST - OLD SAME ----------
function makeKey(orderId, dateTimeMin, mobile){
  return orderId + "|" + dateTimeMin + "|" + mobile;
}
function alreadySavedKey(key){
  try{ var list = JSON.parse(localStorage.getItem("realOrderSavedKeys") || "[]"); return list.indexOf(key) !== -1; }catch(e){ return false; }
}
function markSavedKey(key){
  try{ var list = JSON.parse(localStorage.getItem("realOrderSavedKeys") || "[]"); if(list.indexOf(key)===-1){ list.unshift(key); localStorage.setItem("realOrderSavedKeys", JSON.stringify(list.slice(0,300))); } }catch(e){}
}
function isOldOrderId(orderId){
  try{ var list = JSON.parse(localStorage.getItem("realOrderSavedIds") || "[]"); return list.indexOf(orderId) !== -1; }catch(e){ return false; }
}
function markOldOrderId(orderId){
  try{ var list = JSON.parse(localStorage.getItem("realOrderSavedIds") || "[]"); if(list.indexOf(orderId)===-1){ list.unshift(orderId); localStorage.setItem("realOrderSavedIds", JSON.stringify(list.slice(0,300))); } }catch(e){}
}

// ---------- 6) MAIN - SIRF REAL ORDER SAVE - OLD SAME ----------
window.saveRealOrder = function(orderData, _force){
  try{
    var cust = getCustomer();
    // OLD SAVE: if(!cust.name || !cust.mobile){ console.log("⛔ real-order-only V3: Login nahi hai"); return false; }
    if(!cust.name || !cust.mobile){
      console.log("⛔ real-order-only V4: Login nahi hai, Order NAHI bana");
      return false;
    }
    if(!orderData){ console.log("⛔ real-order-only V4: orderData khali hai"); return false; }

    var items = orderData.items || orderData.cart || [];
    if(!Array.isArray(items)){ try{ items = Object.values(items); }catch(e){ items = []; } }
    if(!items.length){ console.log("⛔ real-order-only V4: Items khali hai"); return false; }

    var okItem = false;
    for(var k=0;k<items.length;k++){
      var it = items[k] || {};
      var nm = (it.name || it.productName || "").toString().trim();
      var pr = parseFloat(it.price || 0) || 0;
      if(nm && nm!=="Product" && nm!=="No Name" && nm!=="Food" && pr>0){ okItem = true; break; }
    }
    if(!okItem){ console.log("⛔ real-order-only V4: Naam/Price khali hai"); return false; }

    var orderId = orderData.orderId || orderData.id || ("RESTRO" + Date.now());
    var rawDate = orderData.dateTimeHamesha || orderData.dateStr || orderData.date || orderData.createdAt || new Date().toISOString();
    var dateMin = normalizeDateTime(rawDate);
    var fullDate = new Date().toISOString();
    try{ var _d = new Date(rawDate); if(!isNaN(_d.getTime())) fullDate = _d.toISOString(); }catch(e){}

    var key = makeKey(orderId, dateMin, cust.mobile);
    if(alreadySavedKey(key)){
      console.log("⛔ real-order-only V4: DUPLICATE roka - ID + Time + Mobile same hai -", orderId, dateMin);
      return false;
    }

    // OLD SAVE: if(isOldOrderId(orderId)){ orderId = "RESTRO" + Date.now(); ... }
    if(isOldOrderId(orderId)){
      orderId = "RESTRO" + Date.now();
      dateMin = normalizeDateTime(new Date().toISOString());
      fullDate = new Date().toISOString();
      key = makeKey(orderId, dateMin, cust.mobile);
      console.log("✅ real-order-only V4: Wahi product dobara - Naya Order ID banaya -", orderId);
    }

    var o = {};
    for(var key2 in orderData){ o[key2] = orderData[key2]; }
    o.orderId = orderId;
    o.id = orderId;
    o.customerId = cust.id;
    o.loginId = cust.id;
    o.customerName = cust.name;
    o.name = cust.name;
    o.customerMobile = cust.mobile;
    o.mobile = cust.mobile;
    o.loginMobile = cust.mobile;
    o.items = items;
    o.cart = items;
    o.status = o.status || "Pending";
    o.soldBy = o.soldBy || orderData.soldBy || "RESTRO FOR YOU";
    o.source = "real-customer-login";
    o.date = fullDate;
    o.dateStr = orderData.dateStr || orderData.dateTimeHamesha || fullDate;
    o.createdAt = fullDate;
    if(o.createdAt && typeof o.createdAt === "object") o.createdAt = fullDate;
    if(!o.total && !o.grandTotal){
      var s = 0;
      items.forEach(function(it){ s += (parseInt(it.qty||1)||1) * (parseFloat(it.price||0)||0); });
      o.subtotal = s;
      o.total = s + (parseFloat(o.deliveryCharge||o.delivery||0)||0);
    }

    try{
      var db = window.db || (typeof firebase!=="undefined" && firebase.firestore ? firebase.firestore() : null);
      if(db){
        var oForDb = JSON.parse(JSON.stringify(o));
        try{ oForDb.createdAt = firebase.firestore.FieldValue.serverTimestamp(); }catch(e){}
        db.collection("orders").doc(orderId).set(oForDb, {merge:true});
        db.collection("restro_orders").doc(orderId).set(oForDb, {merge:true});
      }
    }catch(e){ console.log("real-order firestore err", e); }

    try{
      var rdb = window.rtdb || (typeof firebase!=="undefined" && firebase.database ? firebase.database() : null);
      if(rdb){
        var oForRtdb = JSON.parse(JSON.stringify(o));
        oForRtdb.createdAt = Date.now();
        rdb.ref("orders/" + orderId).set(oForRtdb);
        rdb.ref("restro_orders/" + orderId).set(oForRtdb);
      }
    }catch(e){}

    try{
      var all = JSON.parse(localStorage.getItem("restro_orders_all") || "[]");
      all = all.filter(function(x){ return (x.orderId||x.id) !== orderId; });
      all.unshift(o);
      localStorage.setItem("restro_orders_all", JSON.stringify(all.slice(0,300)));
      localStorage.setItem("lastOrderId", orderId);
    }catch(e){}

    markSavedKey(key);
    markOldOrderId(orderId);
    console.log("✅ real-order-only V4: REAL Order save hua -", orderId, cust.name, cust.mobile, dateMin);
    return true;
  }catch(e){ console.log("saveRealOrder error", e); return false; }
};

window.placeRealOrder = window.saveRealOrder;

// ---------- 7) PURANI FILES KO KHUD PATCH KARO - OLD WITH NEW ----------
// OLD SAVE: window.fastSaveOrder = function(orderData){ return window.saveRealOrder(orderData, true); };
// OLD SAVE: window.saveAllOrder = function(orderData){ return window.saveRealOrder(orderData, true); };
window.fastSaveOrder = function(orderData){ return window.saveRealOrder(orderData, true); };
window.saveAllOrder = function(orderData){ return window.saveRealOrder(orderData, true); };

// OLD SAVE - share-restro wala part - YEHI GADBAD KAR RAHA THA - 2 BAAR ORDER BAN RAHA THA
// OLD SAVE: try{ if(window.shareCartDirectForce){ var _oldShare = window.shareCartDirectForce; window.shareCartDirectForce = function(name,mobile,extra,addr,city,pin){ try{ var cartArr = []; ... window.saveRealOrder(_od, true); }catch(e){} return _oldShare.apply(window, arguments); }; } }catch(e){}
// NEW V4: share-restro ko chhedo MAT - wo sirf WhatsApp kholega, Order dobara NAHI banayega
// NEW V4: Isliye shareCartDirectForce ko override hi nahi kar rahe hai

// ---------- 8) NEW V4 - OTP BOX ko 2 WORD me karo ----------
// OLD: "🔒 OTP Sent by Restro - Restro: 9654..." lambi line thi
// NEW: "OTP Saved by Admin - 9654"
// OLD: "✅ Added OTP by User - Confirmed Order - User: 9654..." lambi line thi
// NEW: "OTP Saved by Customer - 9654"
function fixOtpBoxes(){
  try{
    var all = document.querySelectorAll("div, span, p");
    for(var i=0;i<all.length;i++){
      var el = all[i];
      if(el.children.length > 0) continue;
      var txt = el.innerText || el.textContent || "";
      if(txt.indexOf("OTP Sent by Restro") >= 0 || (txt.indexOf("OTP Sent") >= 0 && txt.indexOf("Restro") >= 0)){
        var m1 = txt.match(/(\d{4,6})/);
        var code1 = m1 ? m1[1] : "";
        el.innerText = "OTP Sent  By RESTRO FOR YOU Whatsapp " + code1;
        el.style.display = "block";
        el.style.background = "#fff3cd";
        el.style.padding = "8px";
        el.style.borderRadius = "8px";
        el.style.fontSize = "12px";
        el.style.fontWeight = "700";
        el.style.textAlign = "center";
      }
      if(txt.indexOf("Added OTP by User") >= 0 || txt.indexOf("OTP by User") >= 0){
        var m2 = txt.match(/(\d{4,6})/);
        var code2 = m2 ? m2[1] : "";
        el.innerText = " Customer will get soon update " + code2;
        el.style.display = "block";
        el.style.background = "#dcfce7";
        el.style.padding = "8px";
        el.style.borderRadius = "8px";
        el.style.fontSize = "12px";
        el.style.fontWeight = "700";
        el.style.textAlign = "center";
      }
      if(txt.indexOf("Sent on Restro for you Whatsapp") >= 0 || txt.indexOf("OTP Saved by Customer") >= 0){
        el.style.display = "block";
      }
    }
    // Customer wala OTP input agar Status Confirmed pe chhup gaya ho to wapas dikhao
    var inputs = document.querySelectorAll("input");
    for(var j=0;j<inputs.length;j++){
      var inp = inputs[j];
      var ph = (inp.placeholder || "").toLowerCase();
      if(ph.indexOf("otp") >= 0){
        var parent = inp.closest("div");
        if(parent) parent.style.display = "block";
      }
    }
  }catch(e){}
}
document.addEventListener("DOMContentLoaded", function(){
  fixOtpBoxes();
  setInterval(fixOtpBoxes, 1000);
});
setTimeout(fixOtpBoxes, 500);
setTimeout(fixOtpBoxes, 1500);

console.log("✅ real-order-only.js V4 OLD WITH NEW loaded - Product same ho to banega, Time same ho to nahi banega - OTP 2 word me");
})();