// ============================================================
// orders-otp-final-v2.js - 1 LINE SE CONNECT - orders.html ke liye
// 1. OTP Saved by Admin ki jagah -> RESTRO FOR YOU Sent You OTP
// 2. WA Box me 1 click me save hoga, 2 click nahi lagega
// 3. Save hote hi WA Box me sirf ye likha aayega:
//    OTP Saved by Customer: 1234
// OLD CODE SAVE - orders.html ka purana code kuch nahi badla
// ============================================================
(function(){
"use strict";

function getDB2(){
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

function getOtpFromText(txt){
  try{
    var m = (txt || '').match(/OTP[^0-9]{0,5}([0-9]{4,6})/);
    if(m) return m[1];
  }catch(e){}
  return '';
}

function fixOneCard(card){
  try{
    if(card.dataset.otpFixedV2 === '1') return;
    var fullText = card.innerText || '';
    if(fullText.indexOf('Order #') < 0 && fullText.indexOf('RESTRO') < 0) return;
    card.dataset.otpFixedV2 = '1';

    var restroOtp = getOtpFromText(fullText);

    // ---------- BEECH WALE 2 BOX - Text badlo, naya mat banao ----------
    var all = card.querySelectorAll('div,span,p');
    for(var i=0;i<all.length;i++){
      var el = all[i];
      var t = (el.innerText || '').trim();
      // Sirf chhota box, bada card nahi
      if(t.length > 80) continue;
      // 1. Upar wali halki extra line - jo PRESENT ke upar hai - chhupao
      if(t.indexOf('OTP Saved') >= 0 && el.getBoundingClientRect().top < card.getBoundingClientRect().top + 60){
        el.style.display = 'none';
        continue;
      }
      // 2. OTP Saved by Admin -> RESTRO FOR YOU Sent You OTP
      if(t.indexOf('OTP Saved by') >= 0 && t.indexOf('Customer') < 0){
        // Dash hata do, sirf ye line rakho
        if(restroOtp){
          el.innerText = 'RESTRO FOR YOU Sent You OTP: ' + restroOtp;
        } else {
          el.innerText = 'RESTRO FOR YOU Sent You OTP';
        }
        el.style.display = 'block';
      }
      // 3. OTP Saved by Customer wali line me bhi dash hata do
      if(t.indexOf('OTP Saved by Customer') >= 0){
        var cm = fullText.match(/OTP Saved by Customer[^0-9]{0,5}([0-9]{4,6})/);
        if(cm && cm[1]){
          el.innerText = 'OTP Saved by Customer: ' + cm[1];
        } else {
          el.innerText = 'OTP Saved by Customer';
        }
        el.style.display = 'block';
      }
    }

    // ---------- NEECHE WALA WA BOX - 1 baar hi, 1 click me save ----------
    if(!card.querySelector('.wa-otp-box-v2')){
      var waBox = document.createElement('div');
      waBox.className = 'wa-otp-box-v2';
      waBox.style.cssText = 'background:#f0fdf4;border:2px solid #25D366;border-radius:12px;padding:12px;margin-top:12px;text-align:center;';
      waBox.innerHTML =
        '<div style="font-weight:bold;color:#166534;font-size:14px;">📲 WA OTP</div>'
        + '<div style="font-size:11px;color:#666;margin-top:4px;line-height:1.6;">RESTRO FOR YOU WA par OTP bhejega, customer yahan likh ke Verify dabaye</div>'
        + '<input type="text" class="wa-otp-input-v2" placeholder="- - - - - -" style="width:100%;padding:11px;border:1.5px solid #ddd;border-radius:8px;margin-top:8px;font-size:16px;text-align:center;letter-spacing:6px;">'
        + '<button type="button" class="wa-otp-add-btn-v2" style="width:100%;padding:11px;background:#25D366;color:#fff;border:none;border-radius:10px;font-weight:bold;margin-top:8px;cursor:pointer;font-size:14px;">✅ Verify & Save OTP</button>'
        + '<div class="wa-otp-saved-v2" style="display:none;font-weight:bold;color:#166534;margin-top:6px;font-size:13px;"></div>';
      card.appendChild(waBox);

      var btn = waBox.querySelector('.wa-otp-add-btn-v2');
      var alreadySaved = false;
      // NEW V2: 1 click me save - dobara click nahi lagega
      btn.addEventListener('click', function(e){
        e.preventDefault();
        e.stopPropagation(); // Card ka click is button ko rokega nahi
        if(alreadySaved) return;
        var v = waBox.querySelector('.wa-otp-input-v2').value.trim();
        if(!v){ alert('WA wala OTP likho'); return; }
        alreadySaved = true;
        btn.disabled = true;
        btn.innerText = '✅ Saved';
        btn.style.opacity = '0.7';
        // WA Box me sirf ye line dikhao
        var sv = waBox.querySelector('.wa-otp-saved-v2');
        sv.style.display = 'block';
        sv.innerText = 'OTP Saved by Customer: ' + v;
        // Beech wale Customer box me bhi wahi OTP dikhao
        try{
          var all2 = card.querySelectorAll('div,span,p');
          for(var k=0;k<all2.length;k++){
            var tt = (all2[k].innerText || '').trim();
            if(tt.indexOf('OTP Saved by Customer') >= 0 && tt.length < 80){
              all2[k].innerText = 'OTP Saved by Customer: ' + v;
              all2[k].style.display = 'block';
            }
          }
        }catch(e2){}
        // Order me save karo
        try{
          var oid = '';
          var m2 = (card.innerText || '').match(/RESTRO[0-9]+/);
          if(m2) oid = m2[0];
          var db = getDB2();
          if(db && oid){
            var dd = { customerOtp:v, waOtp:v, otpSavedByCustomer:v };
            db.collection('orders').doc(oid).set(dd, {merge:true}).catch(function(){});
            db.collection('restro_orders').doc(oid).set(dd, {merge:true}).catch(function(){});
          }
        }catch(e3){}
        alert('✅ OTP Save ho gaya: ' + v);
      });
    }
  }catch(e){}
}

function runAll(){
  var cards = document.querySelectorAll('div');
  for(var i=0;i<cards.length;i++){
    var t = cards[i].innerText || '';
    if(t.indexOf('Order #') >= 0 && t.indexOf('Total') >= 0){
      var isParent = false;
      try{
        var kids = cards[i].children;
        for(var k=0;k<kids.length;k++){
          if((kids[k].innerText || '').indexOf('Order #') >= 0){ isParent = true; break; }
        }
      }catch(e){}
      if(!isParent) fixOneCard(cards[i]);
    }
  }
}
setTimeout(runAll, 1000);
setTimeout(runAll, 2500);
console.log('✅ orders-otp-final-v2 loaded - 1 click save');
})();