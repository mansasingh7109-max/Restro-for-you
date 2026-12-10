// ============================================================
// orders-otp-【entity-whatsapp¦canonical_name=WhatsApp】-hide-fix.js - SIRF orders.html me - 1 LINE
// Kaam - 2 kaam:
// 1. OTP Save karte hi 【entity-WhatsApp¦canonical_name=WhatsApp】 OTP box TURANT gayab - dobara nahi aayega
// 2. Admin Update aate hi 【entity-WhatsApp¦canonical_name=WhatsApp】 box TURANT dikhega - Hard Reload ka wait nahi
// OLD CODE SAVE - purani otp wali file ka kaam bhi isi me hai
// ============================================================
(function(){
"use strict";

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

// Order card dhoondo
function findCard(orderId){
  try{
    var cards = document.querySelectorAll('.order-card');
    for(var i=0;i<cards.length;i++){
      if((cards[i].innerText || '').indexOf(orderId) > -1) return cards[i];
    }
  }catch(e){}
  return null;
}

// ✅ 1. OTP BOX TURANT CHHUPAO
function hideOtpBoxNow(orderId){
  try{
    if(!orderId) return;
    // Chrome me yaad rakho - is order ka OTP Save ho gaya
    try{ localStorage.setItem('otp_saved_' + orderId, 'yes'); }catch(e){}
    try{ localStorage.setItem('otp_saved_' + String(orderId).slice(-6), 'yes'); }catch(e){}

    var card = findCard(orderId);
    if(card){
      // Main OTP box
      var mainBox = card.querySelector('#mainOtpBox_' + orderId);
      if(mainBox) mainBox.style.display = 'none';
      // Koi bhi OTP box ho - sab chhupao
      var allOtp = card.querySelectorAll('.otp-box');
      allOtp.forEach(function(b){ b.style.display = 'none'; });
    }
    // Poore page me bhi us order wala OTP box chhupao
    var globalBox = document.getElementById('mainOtpBox_' + orderId);
    if(globalBox) globalBox.style.display = 'none';

    // Uske jagah Saved wala box dikhao
    if(card && !card.querySelector('.otp-saved-now-box')){
      var done = document.createElement('div');
      done.className = 'otp-saved-now-box';
      done.style.cssText = 'background:#d1fae5;border:1.5px solid #10b981;border-radius:8px;padding:8px;margin:8px auto;max-width:360px;text-align:center;font-weight:bold;color:#065f46;font-size:12px;';
      done.innerHTML = '✅ OTP Saved by Customer - Confirmed Order';
      card.appendChild(done);
    }
    console.log('✅ OTP Box chhupa diya:', orderId);
  }catch(e){}
}

// ✅ 2. ADMIN UPDATE AATE HI WHATSAPP BOX TURANT DIKHAO
function showAdminWhatsAppBox(orderId, newStatus){
  try{
    if(!orderId || !newStatus) return;
    var card = findCard(orderId);
    if(!card) return;
    // Agar pehle se dikh raha hai to dobara mat banao
    var old = card.querySelector('.admin-whatsapp-now-box');
    if(old){
      old.style.display = 'block';
      var txt = old.querySelector('.admin-wa-status');
      if(txt) txt.innerText = newStatus;
      return;
    }
    var box = document.createElement('div');
    box.className = 'admin-whatsapp-now-box';
    box.style.cssText = 'margin:10px 0;padding:12px;background:#dcfce7;border:2px solid #25D366;border-radius:12px;text-align:center;';
    box.innerHTML =
      '<div style="font-weight:bold;color:#065f46;font-size:13px">📣 Admin Update - <span class="admin-wa-status">' + newStatus + '</span></div>' +
      '<div style="font-size:12px;color:#333;margin:6px 0">Aapka order ab <b>' + newStatus + '</b> par hai. | RESTRO FOR YOU se</div>' +
      '<button type="button" class="admin-wa-btn" style="width:100%;padding:10px;background:#25D366;color:#fff;border:none;border-radius:8px;font-weight:bold;cursor:pointer">📲 WhatsApp pe Dekho</button>';
    // WhatsApp button - dabate hi WhatsApp khulega
    var btn = box.querySelector('.admin-wa-btn');
    if(btn){
      btn.addEventListener('click', function(){
        try{
          var msg = '*RESTRO FOR YOU - ORDER UPDATE*%0AOrder ID: ' + orderId + '%0AStatus: ' + newStatus + '%0A%0AMujhe is order ka update mila hai.';
          window.open('https://wa.me/918769171078?text=' + msg, '_blank');
        }catch(e){}
      });
    }
    card.appendChild(box);
  }catch(e){}
}

// OTP Save wale purane function ko pakdo - Save karte hi box chhupao
function hookOtpSave(){
  try{
    // verifyOTP / saveCustomerOTP ko pakdo
    if(window.verifyOTP && !window.verifyOTP.__otpHideHooked){
      var origVerify = window.verifyOTP;
      window.verifyOTP = function(id){
        try{ hideOtpBoxNow(id); }catch(e){}
        var r = origVerify.apply(this, arguments);
        // Save ke 500ms baad fir chhupao - taaki dobara banne par bhi chhupa rahe
        setTimeout(function(){ hideOtpBoxNow(id); }, 500);
        setTimeout(function(){ hideOtpBoxNow(id); }, 1500);
        return r;
      };
      window.verifyOTP.__otpHideHooked = true;
    }
    if(window.saveCustomerOTP && !window.saveCustomerOTP.__otpHideHooked){
      var origSave = window.saveCustomerOTP;
      window.saveCustomerOTP = function(id, otpVal){
        try{ hideOtpBoxNow(id); }catch(e){}
        var r = origSave.apply(this, arguments);
        setTimeout(function(){ hideOtpBoxNow(id); }, 500);
        setTimeout(function(){ hideOtpBoxNow(id); }, 1500);
        return r;
      };
      window.saveCustomerOTP.__otpHideHooked = true;
    }
  }catch(e){}
}

// Page khulte hi - jo OTP pehle se Save hai, uska box pehle se hi chhupao
function hideAlreadySaved(){
  try{
    var cards = document.querySelectorAll('.order-card');
    cards.forEach(function(card){
      try{
        var t = card.innerText || '';
        var m = t.match(/RESTRO[0-9]+/);
        if(!m) return;
        var orderId = m[0];
        // 1. Local me Save hai to chhupao
        var savedLocal = false;
        try{ savedLocal = localStorage.getItem('otp_saved_' + orderId) === 'yes'; }catch(e){}
        // 2. Page par Saved likha hai to bhi chhupao
        var hasSavedText = t.indexOf('OTP Saved by Customer') > -1 || t.indexOf('Added OTP by User') > -1 || t.indexOf('OTP Saved') > -1;
        if(savedLocal || hasSavedText){
          var box = card.querySelector('.otp-box');
          if(box) box.style.display = 'none';
          var gBox = document.getElementById('mainOtpBox_' + orderId);
          if(gBox) gBox.style.display = 'none';
        }
      }catch(e){}
    });
  }catch(e){}
}

// Admin LIVE suno - Update aate hi WhatsApp box dikhao, Reload ka wait nahi
function watchAdmin(){
  try{
    var db = getDB();
    if(!db) return;
    db.collection('orders').onSnapshot(function(snap){
      try{
        snap.forEach(function(doc){
          var d = doc.data() || {};
          var st = d.status || d.orderStatus || d.trackingStatus || '';
          // Sirf tab dikhao jab Admin ne abhi-abhi update diya ho
          if(st && (d.adminUpdatedStatus || d.adminUpdateTime || d.statusUpdateTime)){
            // Agar order ka Status Pending nahi hai to WhatsApp box dikhao
            if(st !== 'Pending') showAdminWhatsAppBox(doc.id, st);
          }
        });
      }catch(e){}
    });
    db.collection('restro_orders').onSnapshot(function(snap){
      try{
        snap.forEach(function(doc){
          var d = doc.data() || {};
          var st = d.status || d.orderStatus || d.trackingStatus || '';
          if(st && (d.adminUpdatedStatus || d.adminUpdateTime) && st !== 'Pending'){
            showAdminWhatsAppBox(doc.id, st);
          }
        });
      }catch(e){}
    });
  }catch(e){}
}

setInterval(function(){ hookOtpSave(); hideAlreadySaved(); }, 1000);
setTimeout(function(){ hookOtpSave(); hideAlreadySaved(); watchAdmin(); }, 800);
setTimeout(watchAdmin, 2500);
console.log('✅ orders-otp-whatsapp-hide-fix loaded - OTP box turant chhupega, Admin WhatsApp box turant dikhega');
})();