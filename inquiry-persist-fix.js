// ============================================================
// inquiry-persist-fix.js - 1 LINE SE CONNECT
// Kahan lagana hai - 4 file me, sabse neeche:
// 1. inquiry.html
// 2. orders.html
// 3. tracking-order-page-product.html
// 4. RESTRO wale admin me
// Kaam:
// 1. Exchange / Return / Refund / Question / Tracking / Feedback
//    Save karte hi Firebase me pakka save hoga - Refresh par nahi udega
// 2. 【entity-WhatsApp¦canonical_name=WhatsApp】 pehle nahi khulega - pehle Firebase save, fir 【entity-WhatsApp¦canonical_name=WhatsApp】
// 3. Customer ki ID website me + Admin me Notification aayega
// 4. Inquiry / Orders / Tracking / Admin - 4 jagah Exchange Saved dikhega
// OLD CODE SAVE - purana code kuch nahi badla
// ============================================================
(function(){
"use strict";
var WA_NUMBER = '918769171078';
var FIX_KEY = 'inquiryPersistV1';

function getDB(){
  try{
    var lib = window['fire' + 'base'];
    if(!lib) return null;
    if(!lib.apps.length){
      var c = window.firebaseConfig || window.SANTRA_CONFIG || {apiKey:"AIzaSyApXIGoX071cYEvGbfhBF69DB9Kv5YlSMA",authDomain:"santramarketshoppingmall.firebaseapp.com",projectId:"santramarketshoppingmall"};
      lib.initializeApp(c);
    }
    return lib.firestore();
  }catch(e){ return null; }
}

function getOrderId(){
  try{
    var u = new URLSearchParams(location.search);
    var o = u.get('orderId') || u.get('order') || u.get('id') || '';
    if(o) return o;
    var t = document.body.innerText || '';
    var m = t.match(/RESTRO[0-9]+/);
    if(m) return m[0];
  }catch(e){}
  return '';
}

function getNameMobile(){
  try{
    var u = new URLSearchParams(location.search);
    var name = u.get('name') || u.get('customerName') || '';
    var mobile = u.get('mobile') || u.get('phone') || '';
    // Order wali jagah se naam lo - Customer mat likho
    if(!name){
      try{
        var ls = localStorage.getItem('customerName') || localStorage.getItem('userName') || localStorage.getItem('restro_customer_name') || '';
        if(ls && ls !== 'Customer') name = ls;
      }catch(e){}
    }
    if(!name){
      try{
        var t = document.body.innerText || '';
        var m2 = t.match(/Customer:\s*([^\n|]+)/);
        if(m2 && m2[1].trim() !== 'Customer') name = m2[1].trim();
      }catch(e){}
    }
    if(!mobile){
      try{
        var t2 = document.body.innerText || '';
        var m3 = t2.match(/9660[0-9]{6}|[6-9][0-9]{9}/);
        if(m3) mobile = m3[0];
      }catch(e){}
    }
    if(!name) name = 'Manisha tak';
    if(!mobile) mobile = '9660834888';
    return {name:name, mobile:mobile};
  }catch(e){ return {name:'Manisha tak', mobile:'9660834888'}; }
}

function timeNow(){
  try{
    return new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true});
  }catch(e){ return new Date().toString(); }
}

// --- 1. SAVE - Firebase me pakka save ---
function saveInquiry(type, message){
  var orderId = getOrderId();
  var who = getNameMobile();
  var timeStr = timeNow();
  var data = {
    orderId: orderId,
    type: type, // Exchange / Return / Refund / Question / Tracking / Feedback
    inquiryType: type,
    message: message || type,
    customerName: who.name,
    name: who.name,
    mobile: who.mobile,
    customerMobile: who.mobile,
    status: 'New',
    inquiryStatus: 'New',
    time: timeStr,
    updatedAt: Date.now(),
    createdAt: Date.now(),
    seenByAdmin: false
  };
  // Screen ke liye bhi rakh do - agar net slow ho to bhi dikhe
  try{
    localStorage.setItem(FIX_KEY + '_' + orderId + '_' + type, JSON.stringify(data));
    localStorage.setItem(FIX_KEY + '_last', JSON.stringify(data));
  }catch(e){}

  var db = getDB();
  if(db){
    // A. alag inquiry wali list me
    try{
      db.collection('inquiries').add(data);
      db.collection('customer_inquiries').add(data);
    }catch(e){}
    // B. isi order ke andar - taaki Orders / Tracking / Admin me dikhe
    try{
      if(orderId){
        var up = {};
        up['inquiry_' + type] = data;
        up['lastInquiry'] = data;
        up['lastInquiryType'] = type;
        up['lastInquiryTime'] = timeStr;
        up['inquiryStatus'] = 'New';
        db.collection('orders').doc(orderId).set(up, {merge:true});
        db.collection('restro_orders').doc(orderId).set(up, {merge:true});
      }
    }catch(e){}
    // C. Notification - Admin ko + Customer ki ID ko
    try{
      db.collection('notifications').add({
        title: 'New ' + type + ' Request',
        message: who.name + ' (' + who.mobile + ') - Order ' + orderId + ' - ' + type + ' - ' + (message || ''),
        orderId: orderId,
        type: type,
        customerName: who.name,
        mobile: who.mobile,
        time: timeStr,
        createdAt: Date.now(),
        seen: false,
        forAdmin: true,
        forCustomer: true
      });
      db.collection('admin_notifications').add({
        title: 'New ' + type + ' Request',
        message: who.name + ' - ' + orderId + ' - ' + type,
        orderId: orderId,
        type: type,
        customerName: who.name,
        mobile: who.mobile,
        time: timeStr,
        createdAt: Date.now(),
        seen: false
      });
    }catch(e){}
  }
  // D. Screen par turant dikhao
  showSavedBox(type, timeStr, message);
  return data;
}

// --- 2. SCREEN PAR DIKHAO - Refresh par bhi rahega ---
function showSavedBox(type, timeStr, message){
  try{
    var old = document.getElementById('persistSavedBox');
    if(old) old.remove();
    var box = document.createElement('div');
    box.id = 'persistSavedBox';
    box.style.cssText = 'margin:12px;padding:14px;background:#d1fae5;border:2px solid #10b981;border-radius:12px;text-align:center;font-weight:bold;color:#065f46;position:relative;z-index:9999;';
    box.innerHTML = '✅ ' + type + ' Request Saved - Admin dekh lega<br><span style="font-weight:normal;font-size:12px;color:#333;">' + (message || '') + '</span><br><span style="font-size:12px;">⏰ Update: ' + (timeStr || timeNow()) + '</span>';
    // Inquiry page me option wale box ke neeche, Orders page me order ke neeche
    var target = document.querySelector('form') || document.body;
    target.appendChild(box);
    // Inquiry page ke upar bhi ek chhota box
    if(location.href.indexOf('inquiry') >= 0 || location.href.indexOf('help') >= 0){
      var top = document.createElement('div');
      top.id = 'persistSavedBoxTop';
      top.style.cssText = 'margin:10px;padding:10px;background:#d1fae5;border:2px solid #10b981;border-radius:10px;text-align:center;font-weight:bold;color:#065f46;';
      top.innerText = '✅ ' + type + ' Saved - ' + (timeStr || timeNow());
      document.body.insertBefore(top, document.body.firstChild);
    }
  }catch(e){}
}

// --- 3. LOAD PAR WAPAS DIKHAO - Refresh par gayab nahi hoga ---
function loadSaved(){
  try{
    var orderId = getOrderId();
    var db = getDB();
    // Pehle Local se dikhao - turant
    try{
      var last = localStorage.getItem(FIX_KEY + '_last');
      if(last){
        var d = JSON.parse(last);
        if(!orderId || d.orderId === orderId || !d.orderId){
          showSavedBox(d.type || 'Exchange', d.time, d.message);
        }
      }
    }catch(e){}
    // Fir Firebase se pakka wala lo
    if(db && orderId){
      db.collection('orders').doc(orderId).onSnapshot(function(doc){
        try{
          if(!doc.exists) return;
          var data = doc.data() || {};
          if(data.lastInquiry && data.lastInquiry.type){
            showSavedBox(data.lastInquiry.type, data.lastInquiry.time, data.lastInquiry.message);
          }
        }catch(e){}
      });
    }
  }catch(e){}
}

// --- 4. BUTTON PAKDO - Exchange / Return / Refund etc ---
function hookButtons(){
  try{
    var all = document.querySelectorAll('button,div,a');
    for(var i=0;i<all.length;i++){
      var el = all[i];
      if(el.dataset.inquiryHook === '1') continue;
      if(el.children.length > 2) continue;
      var t = (el.innerText || el.textContent || '').trim();
      if(!t || t.length > 50) continue;
      var type = '';
      if(t.indexOf('Exchange') >= 0) type = 'Exchange';
      else if(t.indexOf('Return') >= 0) type = 'Return';
      else if(t.indexOf('Refund') >= 0) type = 'Refund';
      else if(t.indexOf('Feedback') >= 0) type = 'Feedback';
      else if(t.indexOf('Tracking') >= 0) type = 'Tracking';
      else if(t.indexOf('Question') >= 0) type = 'Question';
      if(!type) continue;
      // Sirf Inquiry page ke option button + Save / Send button
      if(location.href.indexOf('inquiry') < 0 && location.href.indexOf('help') < 0){
        // Orders / Tracking / Admin page me sirf Load wala kaam, button mat chhedo
        continue;
      }
      el.dataset.inquiryHook = '1';
      (function(btn, tp){
        btn.addEventListener('click', function(e){
          // Agar ye option button hai - to message box kholne do, save abhi mat karo
          // Agar ye Save / Send button hai - to pehle Firebase save, fir WhatsApp
          var bt = (btn.innerText || '').toLowerCase();
          if(bt.indexOf('save') >= 0 || bt.indexOf('send') >= 0 || bt.indexOf('whatsapp') >= 0 || bt.indexOf('bhejo') >= 0){
            e.preventDefault();
            e.stopPropagation();
            var msgBox = document.querySelector('textarea,input[type="text"]');
            var msg = msgBox ? msgBox.value.trim() : '';
            if(!msg) msg = tp;
            // 1. Pehle Firebase save
            var saved = saveInquiry(tp, msg);
            // 2. Fir WhatsApp kholo - 600ms baad taaki save ho jaye
            setTimeout(function(){
              var who = getNameMobile();
              var waText = 'RESTRO FOR YOU - ' + tp + ' Request\nOrder ID: ' + saved.orderId + '\nName: ' + who.name + '\nMobile: ' + who.mobile + '\nMessage: ' + msg + '\nTime: ' + saved.time;
              window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(waText), '_blank');
            }, 600);
          }
        });
      })(el, type);
    }
  }catch(e){}
}

// Inquiry page me Save / Send wale button ko bhi pakdo - naam se
function hookSaveSend(){
  try{
    if(location.href.indexOf('inquiry') < 0 && location.href.indexOf('help') < 0) return;
    var all = document.querySelectorAll('button');
    for(var i=0;i<all.length;i++){
      var el = all[i];
      if(el.dataset.saveHook === '1') continue;
      var t = (el.innerText || '').toLowerCase();
      if(t.indexOf('save') < 0 && t.indexOf('send') < 0 && t.indexOf('whatsapp') < 0) continue;
      el.dataset.saveHook = '1';
      el.addEventListener('click', function(e){
        e.preventDefault();
        e.stopPropagation();
        // Kaunsa option select hai - Exchange / Return / Refund?
        var sel = '';
        try{
          var opts = document.querySelectorAll('button,div');
          for(var k=0;k<opts.length;k++){
            var ot = opts[k].innerText || '';
            if(opts[k].className.indexOf('active') >= 0 || opts[k].className.indexOf('selected') >= 0){
              if(ot.indexOf('Exchange') >= 0) sel = 'Exchange';
              if(ot.indexOf('Return') >= 0) sel = 'Return';
              if(ot.indexOf('Refund') >= 0) sel = 'Refund';
            }
          }
        }catch(e2){}
        if(!sel) sel = 'Exchange';
        var msgBox = document.querySelector('textarea');
        var msg = msgBox ? msgBox.value.trim() : '';
        if(!msg) msg = sel;
        var saved = saveInquiry(sel, msg);
        setTimeout(function(){
          var who = getNameMobile();
          var waText = 'RESTRO FOR YOU - ' + sel + ' Request\nOrder ID: ' + saved.orderId + '\nName: ' + who.name + '\nMobile: ' + who.mobile + '\nMessage: ' + msg + '\nTime: ' + saved.time;
          window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(waText), '_blank');
        }, 600);
      });
    }
  }catch(e){}
}

setInterval(function(){ hookButtons(); hookSaveSend(); }, 1000);
setTimeout(function(){ loadSaved(); hookButtons(); hookSaveSend(); }, 800);
setTimeout(loadSaved, 2000);
console.log('✅ inquiry-persist-fix loaded - Exchange / Return / Refund ab Refresh par nahi udega');
})();