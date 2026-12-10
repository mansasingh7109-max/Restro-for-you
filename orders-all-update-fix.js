// ============================================================
// orders-all-updates-fix.js - 1 LINE SE CONNECT - orders.html me
// Kaam - Usi order par saare Update dikhenge, Date Time ke saath:
// 1. Customer ka pehla - Exchange / Return / Refund etc
// 2. Customer ka baad wala Update - jo bhi customer fir se likhe
// 3. Admin ka Jawab / Status Update
// Sab ek ke neeche ek, Time ke hisaab se
// OLD CODE SAVE - v2 wala kaam bhi isi me hai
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

function fmtTime(t){
  try{
    if(!t) return new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true});
    if(typeof t === 'number') return new Date(t).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true});
    return t;
  }catch(e){ return t; }
}

function findOrderCard(orderId){
  try{
    var all = document.querySelectorAll('div');
    for(var i=0;i<all.length;i++){
      var el = all[i];
      var t = el.innerText || '';
      if(t.indexOf(orderId) < 0) continue;
      if(t.length > 2000) continue;
      return el;
    }
  }catch(e){}
  return null;
}

// Usi order ke andar Update wali list banao - ek baar hi banegi, fir update hoti rahegi
function getUpdateBox(orderId){
  try{
    var card = findOrderCard(orderId);
    if(!card) return null;
    var box = card.querySelector('.order-all-updates-box');
    if(box) return box;
    box = document.createElement('div');
    box.className = 'order-all-updates-box';
    box.style.cssText = 'margin:10px 0;padding:12px;background:#fffbeb;border:2px solid #f59e0b;border-radius:12px;font-size:13px;line-height:1.7;';
    box.innerHTML = '<div style="font-weight:bold;color:#92400e;text-align:center">🔔 Is Order par Update</div><div class="update-list"></div>';
    card.appendChild(box);
    return box;
  }catch(e){ return null; }
}

function addUpdate(orderId, who, type, msg, timeStr, key){
  try{
    if(!orderId || !msg) return;
    var box = getUpdateBox(orderId);
    if(!box) return;
    var list = box.querySelector('.update-list');
    if(!list) return;
    // Same update dobara mat dikhao - key se pehchano
    if(key){
      var old = list.querySelector('[data-key="' + key + '"]');
      if(old) return;
    }
    var item = document.createElement('div');
    if(key) item.setAttribute('data-key', key);
    var isAdmin = (who === 'Admin');
    // Customer wala - Hara, Admin wala - Neela
    if(isAdmin){
      item.style.cssText = 'margin:8px 0;padding:10px;background:#dbeafe;border:1.5px solid #3b82f6;border-radius:10px;color:#1e40af;';
      item.innerHTML = '📣 <b>Admin: ' + (type || 'Jawab') + '</b><br><span style="font-weight:normal;color:#333">' + msg + '</span><br><span style="font-size:11px">⏰ Update: ' + fmtTime(timeStr) + ' | RESTRO FOR YOU se</span>';
    } else {
      var bg = '#d1fae5', border = '#10b981', color = '#065f46';
      if(type === 'Return'){ bg = '#fff7ed'; border = '#fdba74'; color = '#c2410c'; }
      if(type === 'Refund'){ bg = '#fefce8'; border = '#fde047'; color = '#a16207'; }
      if(type === 'Exchange'){ bg = '#f0fdf4'; border = '#86efac'; color = '#15803d'; }
      if(type === 'Question'){ bg = '#eff6ff'; border = '#93c5fd'; color = '#1d4ed8'; }
      if(type === 'Tracking'){ bg = '#e0f2fe'; border = '#7dd3fc'; color = '#0284c7'; }
      item.style.cssText = 'margin:8px 0;padding:10px;background:' + bg + ';border:1.5px solid ' + border + ';border-radius:10px;color:' + color + ';';
      item.innerHTML = '👤 <b>Customer: ' + (type || 'Update') + '</b><br><span style="font-weight:normal;color:#333">' + msg + '</span><br><span style="font-size:11px">⏰ Update: ' + fmtTime(timeStr) + '</span>';
    }
    list.appendChild(item);
  }catch(e){}
}

function watchAll(){
  try{
    var db = getDB();
    if(!db) return;

    // A. Orders suno - Customer ka pehla + Customer ka Update + Admin ka Status
    db.collection('orders').onSnapshot(function(snap){
      try{
        snap.forEach(function(doc){
          var d = doc.data() || {};
          var orderId = doc.id;
          // Customer ka pehla Inquiry
          if(d.inquiryType && d.inquiryMsg){
            addUpdate(orderId, 'Customer', d.inquiryType, d.inquiryMsg, d.inquiryTime || d.statusUpdateTime || d.lastUpdate || '', 'order-inquiry-' + orderId);
          }
          // ✅ Customer ka Update - customer ne baad me jo bhi likha
          // Alag-alag naam se save hota hai, sab pakad liya
          var custUpdate = d.customerUpdate || d.customerMsg || d.customerMessage || d.lastMessage || d.lastCustomerUpdate || null;
          if(custUpdate){
            var cm = (typeof custUpdate === 'string') ? custUpdate : (custUpdate.message || custUpdate.msg || custUpdate.inquiryMsg || '');
            var ct = (typeof custUpdate === 'object') ? (custUpdate.type || custUpdate.inquiryType || 'Update') : 'Update';
            var ctime = (typeof custUpdate === 'object') ? (custUpdate.time || custUpdate.inquiryTime || '') : (d.lastMessageTime || '');
            if(cm && cm !== d.inquiryMsg){
              addUpdate(orderId, 'Customer', ct, cm, ctime, 'order-cust-update-' + orderId + '-' + cm.slice(0,20));
            }
          }
          // Customer ne lastInquiry me jo likha
          if(d.lastInquiry && d.lastInquiry.message && d.lastInquiry.message !== d.inquiryMsg){
            addUpdate(orderId, 'Customer', d.lastInquiry.type || 'Update', d.lastInquiry.message, d.lastInquiry.time || '', 'order-lastinq-' + orderId + '-' + d.lastInquiry.message.slice(0,20));
          }
          // Admin ka Jawab
          var adminMsg = d.adminReply || d.adminMessage || d.adminMsg || d.adminResponse || d.adminNote || '';
          if(adminMsg){
            addUpdate(orderId, 'Admin', 'Jawab', adminMsg, d.adminReplyTime || d.statusUpdateTime || d.lastUpdate || '', 'order-admin-' + orderId + '-' + adminMsg.slice(0,20));
          }
          // Admin ka Status Update - jaise Packed -> Shipped
          if(d.status && d.inquiryType){
            addUpdate(orderId, 'Admin', 'Status Update', 'Aapka ' + d.inquiryType + ' Request ab <b>' + d.status + '</b> par hai.', d.statusUpdateTime || d.lastUpdate || '', 'order-status-' + orderId + '-' + d.status);
          }
        });
      }catch(e){}
    });

    // B. Inquiries wali list suno - Customer ka har Update isi me hai
    try{
      db.collection('inquiries').orderBy('createdAt','desc').limit(50).onSnapshot(function(snap){
        try{
          snap.forEach(function(doc){
            var n = doc.data() || {};
            if(n.orderId && (n.inquiryMsg || n.message || n.msg)){
              var m = n.inquiryMsg || n.message || n.msg;
              var tp = n.inquiryType || n.type || 'Update';
              addUpdate(n.orderId, 'Customer', tp, m, n.inquiryTime || n.time || '', 'inq-' + doc.id);
            }
          });
        }catch(e){}
      });
    }catch(e){}

    // C. Customer Messages wali list suno - Customer ka Update
    try{
      db.collection('customer_messages').orderBy('createdAt','desc').limit(50).onSnapshot(function(snap){
        try{
          snap.forEach(function(doc){
            var m = doc.data() || {};
            if(m.orderId && (m.message || m.msg)){
              addUpdate(m.orderId, 'Customer', m.type || 'Update', m.message || m.msg, m.time || '', 'custmsg-' + doc.id);
            }
          });
        }catch(e){}
      });
    }catch(e){}
    try{
      db.collection('messages').orderBy('createdAt','desc').limit(50).onSnapshot(function(snap){
        try{
          snap.forEach(function(doc){
            var m = doc.data() || {};
            if(m.orderId && (m.message || m.msg) && !m.fromAdmin){
              addUpdate(m.orderId, 'Customer', m.type || 'Update', m.message || m.msg, m.time || '', 'msg-' + doc.id);
            }
          });
        }catch(e){}
      });
    }catch(e){}

    // D. Admin Notifications / Admin Messages suno - Admin ka Update
    try{
      db.collection('admin_notifications').orderBy('createdAt','desc').limit(50).onSnapshot(function(snap){
        try{
          snap.forEach(function(doc){
            var n = doc.data() || {};
            if(n.orderId && n.message && (n.message || '').indexOf('New ') !== 0){
              addUpdate(n.orderId, 'Admin', n.title || 'Jawab', n.message, n.time || '', 'adminnotif-' + doc.id);
            }
          });
        }catch(e){}
      });
    }catch(e){}
    try{
      db.collection('admin_messages').orderBy('createdAt','desc').limit(50).onSnapshot(function(snap){
        try{
          snap.forEach(function(doc){
            var m = doc.data() || {};
            if(m.orderId && (m.message || m.msg)){
              addUpdate(m.orderId, 'Admin', 'Jawab', m.message || m.msg, m.time || '', 'adminmsg-' + doc.id);
            }
          });
        }catch(e){}
      });
    }catch(e){}

  }catch(e){}
}

function showTopNotify(){
  try{
    if(document.getElementById('ordersTopNotify')) return;
    var top = document.createElement('div');
    top.id = 'ordersTopNotify';
    top.style.cssText = 'margin:10px;padding:10px;background:#fef3c7;border:2px solid #f59e0b;border-radius:10px;text-align:center;font-weight:bold;color:#92400e;font-size:12px;display:none;';
    top.innerText = '🔔 Nayi Inquiry / Update / Admin Jawab aaya hai - neeche us order par likha hai';
    if(document.body) document.body.insertBefore(top, document.body.firstChild);
    setInterval(function(){
      try{
        var b = document.querySelector('.order-all-updates-box');
        if(b) top.style.display = 'block';
      }catch(e){}
    }, 1000);
  }catch(e){}
}

setTimeout(function(){ showTopNotify(); watchAll(); }, 800);
setTimeout(watchAll, 2000);
console.log('✅ orders-all-updates-fix loaded - Customer Update + Admin Jawab sab dikhenge');
})();