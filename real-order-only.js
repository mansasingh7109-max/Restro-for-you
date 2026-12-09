// ============================================================
// real-order-only.js - V2 - SIRF REAL ORDER - CUSTOMER LOGIN WALA
// NAYA RULE:
// Duplicate = Order ID + Date-Time + Mobile - teeno same ho tabhi Duplicate
// Product same ho to bhi banega, kyunki Time naya hoga
// Use: <script src="real-order-only.js"></script> - sab script ke BAAD
// ============================================================
(function(){
"use strict";

// ---------- 1) AUTO WALA ORDER BAND KARO ----------
try{
  if(window.__nativeOpenSaved){
    window.open = window.__nativeOpenSaved;
  }
}catch(e){}

window.__REAL_ORDER_ONLY__ = true;
window.pushLocalOrdersToFirebase = function(){
  console.log("⛔ real-order-only: auto-push BAND hai - Real Order hi save hoga");
  return false;
};
window.__BLOCK_AUTO_FASTSAVE__ = true;

// ---------- 2) CUSTOMER LOGIN NIKALO ----------
function getCustomer(){
  var c = { id:"", name:"", mobile:"" };
  try{
    var keys = ["customerLogin","currentCustomer","loginUser","customerData","restro_customer"];
    for(var i=0;i<keys.length;i++){
      var v = localStorage.getItem(keys[i]);
      if(v){
        try{
          var j = JSON.parse(v);
          if(j){ c.id = j.id || j.customerId || j.uid || j.loginId || ""; c.name = j.name || j.customerName || ""; c.mobile = j.mobile || j.customerMobile || j.loginMobile || j.phone || ""; }
        }catch(e){ }
        if(c.name && c.mobile) break;
      }
    }
    if(!c.name) c.name = localStorage.getItem("popup_name") || localStorage.getItem("restro_name") || localStorage.getItem("customerName") || localStorage.getItem("loginName") || localStorage.getItem("name") || "";
    if(!c.mobile) c.mobile = localStorage.getItem("restro_mobile") || localStorage.getItem("customerMobile") || localStorage.getItem("loginMobile") || localStorage.getItem("mobile") || localStorage.getItem("phone") || "";
    if(!c.id) c.id = localStorage.getItem("customerId") || localStorage.getItem("loginId") || localStorage.getItem("customerUID") || localStorage.getItem("uid") || c.mobile || "";
  }catch(e){}
  return c;
}

// ---------- 3) DUPLICATE CHECK - ID + DATE-TIME + MOBILE ----------
// Product ka naam yahan check HI NAHI hota hai
// Isliye wahi product dobara order karne pe bhi banega
function makeKey(orderId, dateTime, mobile){
  return orderId + "|" + dateTime + "|" + mobile;
}
function alreadySavedKey(key){
  try{
    var list = JSON.parse(localStorage.getItem("realOrderSavedKeys") || "[]");
    return list.indexOf(key) !== -1;
  }catch(e){ return false; }
}
function markSavedKey(key){
  try{
    var list = JSON.parse(localStorage.getItem("realOrderSavedKeys") || "[]");
    if(list.indexOf(key) === -1){ list.unshift(key); localStorage.setItem("realOrderSavedKeys", JSON.stringify(list.slice(0,200))); }
  }catch(e){}
}
function isOldOrderId(orderId){
  try{
    var list = JSON.parse(localStorage.getItem("realOrderSavedIds") || "[]");
    return list.indexOf(orderId) !== -1;
  }catch(e){ return false; }
}
function markOldOrderId(orderId){
  try{
    var list = JSON.parse(localStorage.getItem("realOrderSavedIds") || "[]");
    if(list.indexOf(orderId) === -1){ list.unshift(orderId); localStorage.setItem("realOrderSavedIds", JSON.stringify(list.slice(0,200))); }
  }catch(e){}
}

// ---------- 4) MAIN - SIRF REAL ORDER SAVE ----------
window.saveRealOrder = function(orderData){
  try{
    var cust = getCustomer();

    // A) Login nahi hai to Order NAHI banega
    if(!cust.name || !cust.mobile){
      console.log("⛔ real-order-only: Login nahi hai, Order NAHI bana");
      return false;
    }
    if(!orderData){ console.log("⛔ real-order-only: orderData khali hai"); return false; }

    // B) Items khali hai to Order NAHI banega
    var items = orderData.items || orderData.cart || [];
    if(!Array.isArray(items)){ try{ items = Object.values(items); }catch(e){ items = []; } }
    if(!items.length){ console.log("⛔ real-order-only: Items khali hai"); return false; }

    // C) Naam + Price check - Product ka naam same hone se koi farak nahi padta
    var okItem = false;
    for(var k=0;k<items.length;k++){
      var it = items[k] || {};
      var nm = (it.name || it.productName || "").toString().trim();
      var pr = parseFloat(it.price || 0) || 0;
      if(nm && nm!=="Product" && nm!=="No Name" && nm!=="Food" && pr>0){ okItem = true; break; }
    }
    if(!okItem){ console.log("⛔ real-order-only: Naam/Price khali hai"); return false; }

    // D) Order ID + Date-Time nikalo
    var orderId = orderData.orderId || orderData.id || ("RESTRO" + Date.now());
    var dateTime = orderData.date || orderData.createdAt || new Date().toISOString();
    // createdAt agar object hai to usko string banao
    if(typeof dateTime === "object" && dateTime){ dateTime = dateTime.toString(); }
    dateTime = String(dateTime);

    // E) DUPLICATE CHECK - SIRF ID + TIME + MOBILE TEENO SAME HO TO ROKO
    var key = makeKey(orderId, dateTime, cust.mobile);
    if(alreadySavedKey(key)){
      console.log("⛔ real-order-only: DUPLICATE roka - ID + Time + Mobile same hai -", orderId, dateTime);
      return false;
    }

    // F) WAHI PRODUCT DOBARA - Time naya hai to NAYA ORDER ID banao, rokna NAHI
    // Example: Pehla Order 07:35 pm, Dusra Order 07:42 pm - Time alag hai to naya Order banega
    if(isOldOrderId(orderId)){
      // Order ID purani hai par Time naya hai - matlab customer ne khud dobara order kiya hai
      orderId = "RESTRO" + Date.now();
      dateTime = new Date().toISOString();
      key = makeKey(orderId, dateTime, cust.mobile);
      console.log("✅ real-order-only: Wahi product dobara - Naya Order ID banaya -", orderId);
    }

    // G) Final Order - Customer Login wali ID / Name / Mobile ke saath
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
    o.soldBy = o.soldBy || "RESTRO FOR YOU";
    o.source = "real-customer-login";
    o.date = dateTime;
    o.createdAt = dateTime;
    if(!o.total && !o.grandTotal){
      var s = 0;
      items.forEach(function(it){ s += (parseInt(it.qty||1)||1) * (parseFloat(it.price||0)||0); });
      o.subtotal = s;
      o.total = s + (parseFloat(o.deliveryCharge||o.delivery||0)||0);
    }

    // H) Firebase Firestore - orders + restro_orders - SAME ID SE
    try{
      var db = window.db || (typeof firebase!=="undefined" && firebase.firestore ? firebase.firestore() : null);
      if(db){
        db.collection("orders").doc(orderId).set(o, {merge:true});
        db.collection("restro_orders").doc(orderId).set(o, {merge:true});
      }
    }catch(e){ console.log("real-order firestore err", e); }

    // I) RTDB backup - orders/ + restro_orders/ - SAME ID SE
    try{
      var rdb = window.rtdb || (typeof firebase!=="undefined" && firebase.database ? firebase.database() : null);
      if(rdb){
        rdb.ref("orders/" + orderId).set(JSON.parse(JSON.stringify(o)));
        rdb.ref("restro_orders/" + orderId).set(JSON.parse(JSON.stringify(o)));
      }
    }catch(e){}

    // J) localStorage - website pe turant dikhane ke liye
    try{
      var all = JSON.parse(localStorage.getItem("restro_orders_all") || "[]");
      all = all.filter(function(x){ return (x.orderId||x.id) !== orderId; });
      all.unshift(o);
      localStorage.setItem("restro_orders_all", JSON.stringify(all.slice(0,200)));
      localStorage.setItem("lastOrderId", orderId);
    }catch(e){}

    markSavedKey(key);
    markOldOrderId(orderId);
    console.log("✅ real-order-only: REAL Order save hua -", orderId, cust.name, cust.mobile, dateTime);
    return true;
  }catch(e){ console.log("saveRealOrder error", e); return false; }
};

window.placeRealOrder = window.saveRealOrder;
console.log("✅ real-order-only.js V2 loaded - Product same ho to bhi banega, Time same ho to nahi banega");
})();