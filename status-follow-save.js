/* status-follow-save.js - OLD CODE SAFE */
/* Kaam: Admin + Customer - dono ka Status ek saath 3 jagah save karna */
/* 1. orders / OrderID */
/* 2. restro_orders / OrderID */
/* 3. customers / Mobile / orders / OrderID - Website User ID wali jagah */
/* Saath me History bhi save hogi - Kab, Kisne, Kya */

(function(){
  if(window.__STATUS_FOLLOW_ON__) return;
  window.__STATUS_FOLLOW_ON__ = true;

  function abhiTime(){
    try{
      return new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true});
    }catch(e){ return new Date().toLocaleString(); }
  }

  function getDB(){
    try{
      if(typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) return firebase.firestore();
    }catch(e){}
    return null;
  }

  // Yehi ek function sab jagah se chalega - Admin se bhi, Customer se bhi
  // orderId = RESTRO... , newStatus = Packing / Packed / Shipped / Delivered / OTP Saved
  // kaun = 'Admin' ya 'Customer' , mobile = customer ka mobile , userId = website login ID
  window.saveStatusFollow = function(orderId, newStatus, kaun, mobile, userId){
    if(!orderId || !newStatus) return;
    var db = getDB();
    if(!db) return;

    var mob = String(mobile || localStorage.getItem('restro_mobile') || localStorage.getItem('customer_mobile') || '').slice(-10);
    var uid = userId || localStorage.getItem('restro_userId') || localStorage.getItem('customer_userId') || mob || 'Website-User';
    var timeStr = abhiTime();

    var entry = {
      status: newStatus,
      by: kaun || 'Admin',
      userId: uid,
      mobile: mob,
      time: timeStr,
      at: Date.now()
    };

    var data = {
      status: newStatus,
      trackingStatus: newStatus,
      lastStatus: newStatus,
      lastStatusBy: kaun || 'Admin',
      lastStatusUserId: uid,
      lastStatusTime: timeStr,
      updatedAt: Date.now(),
      statusHistory: firebase.firestore.FieldValue.arrayUnion(entry)
    };

    // 1. orders me
    try{ db.collection('orders').doc(String(orderId)).set(data, {merge:true}).catch(function(){}); }catch(e){}
    // 2. restro_orders me
    try{ db.collection('restro_orders').doc(String(orderId)).set(data, {merge:true}).catch(function(){}); }catch(e){}
    // 3. Website User ID wali jagah - customers / Mobile / orders / OrderID
    if(mob){
      try{ db.collection('customers').doc(mob).collection('orders').doc(String(orderId)).set(data, {merge:true}).catch(function(){}); }catch(e){}
      // User ID se bhi ek copy - agar tumhari site userId se chalti hai to
      try{ db.collection('customers').doc(String(uid)).collection('orders').doc(String(orderId)).set(data, {merge:true}).catch(function(){}); }catch(e){}
    }

    // Admin html me turant dikhane ke liye - agar History wali file lagi hai to usko bhi bata do
    try{ if(window.saveStatusHistory) window.saveStatusHistory(orderId, newStatus, kaun); }catch(e){}
  };

  // --- Admin wale purane function ko pakadna, bina hataye ---
  // Jab Admin Status dabayega, to ye apne aap 3 jagah save kar dega
  function adminKoPakdo(){
    if(typeof window.saveOrderStatusAll === 'function' && !window.saveOrderStatusAll.__followWrapped){
      var purana = window.saveOrderStatusAll;
      var naya = function(orderId, status, mobile){
        // Pehle purana wala chalne do
        var r = purana.apply(this, arguments);
        // Fir naya wala 3 jagah save karega - Admin naam se
        try{
          var m = mobile || (arguments[2] || '');
          // Agar mobile function me nahi mila, to us order ke card se nikaalo
          if(!m){
            try{
              var card = document.querySelector('[data-order-id="'+orderId+'"]');
              if(card) m = (card.innerText.match(/[0-9]{10}/) || [''])[0];
            }catch(e){}
          }
          window.saveStatusFollow(orderId, status, 'Admin', m, '');
        }catch(e){}
        return r;
      };
      naya.__followWrapped = true;
      window.saveOrderStatusAll = naya;
    }
  }

  setInterval(adminKoPakdo, 2000);
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(adminKoPakdo, 800); });
  setTimeout(adminKoPakdo, 800);

})();