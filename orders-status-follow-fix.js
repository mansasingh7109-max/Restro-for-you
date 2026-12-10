// ============================================================
// orders-status-follow-fix.js - SIRF orders.html me - 1 LINE
// Kaam - Admin ne jo Status save kiya, wo LIVE usi order par dikhega
// Purani 8-query wali ladai ko daba dega - naya Status hi jeetega
// OLD CODE SAVE - purani orders-all-updates wali file ka kaam bhi rehta hai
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

// Order card dhoondo - Order ID se
function findCard(orderId){
  try{
    var cards = document.querySelectorAll('.order-card');
    for(var i=0;i<cards.length;i++){
      var t = cards[i].innerText || '';
      if(t.indexOf(orderId) > -1) return cards[i];
    }
    // Agar .order-card nahi mila to div se dhoondo
    var all = document.querySelectorAll('div');
    for(var j=0;j<all.length;j++){
      var tt = all[j].innerText || '';
      if(tt.indexOf(orderId) > -1 && tt.length < 2000) return all[j];
    }
  }catch(e){}
  return null;
}

// Badge ka text badlo - Packing / Packed / Shipped
function updateBadge(orderId, newStatus){
  try{
    if(!orderId || !newStatus) return;
    var card = findCard(orderId);
    if(!card) return;
    var badge = card.querySelector('.status-badge');
    if(badge){
      badge.innerText = newStatus;
      // Colour bhi badlo
      badge.style.background = '#d1fae5';
      badge.style.color = '#065f46';
      if(newStatus === 'Delivered'){ badge.style.background = '#d1fae5'; badge.style.color = '#065f46'; }
      if(newStatus === 'Packing' || newStatus === 'Packed'){ badge.style.background = '#fef3c7'; badge.style.color = '#92400e'; }
      if(newStatus === 'Shipped' || newStatus === 'Shipping'){ badge.style.background = '#dbeafe'; badge.style.color = '#1e40af'; }
    }
    // Neeche bhi Admin wala box dikhao
    var old = card.querySelector('.order-admin-status-follow-box');
    var html = '📣 <b>Admin: Status Update</b><br>Aapka order ab <b>' + newStatus + '</b> par hai. | RESTRO FOR YOU se';
    if(old){ old.innerHTML = html; return; }
    var box = document.createElement('div');
    box.className = 'order-admin-status-follow-box';
    box.style.cssText = 'margin:10px 0;padding:10px;background:#dbeafe;border:2px solid #3b82f6;border-radius:10px;font-weight:bold;color:#1e40af;font-size:12px;line-height:1.6;';
    box.innerHTML = html;
    card.appendChild(box);
  }catch(e){}
}

function watch(){
  try{
    var db = getDB();
    if(!db) return;
    // orders LIVE suno
    db.collection('orders').onSnapshot(function(snap){
      try{
        snap.forEach(function(doc){
          var d = doc.data() || {};
          var st = d.status || d.orderStatus || d.trackingStatus || '';
          if(st) updateBadge(doc.id, st);
        });
      }catch(e){}
    });
    // restro_orders LIVE suno - dono me se jo naya hoga wahi dikhega
    db.collection('restro_orders').onSnapshot(function(snap){
      try{
        snap.forEach(function(doc){
          var d = doc.data() || {};
          var st = d.status || d.orderStatus || d.trackingStatus || '';
          if(st) updateBadge(doc.id, st);
        });
      }catch(e){}
    });
  }catch(e){}
}

setTimeout(watch, 1000);
setTimeout(watch, 2500);
console.log('✅ orders-status-follow-fix loaded - Admin Status ab LIVE follow hoga');
})();