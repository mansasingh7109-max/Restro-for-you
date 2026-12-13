// restro-follow-yellow.js - V2 LIGHT - No Hang - Sirf ID se kaam, poora page nahi chhanega
(function(){
  if(window._followYellowLoaded) return; window._followYellowLoaded=true;

  function addStyle(){
    if(document.getElementById('followYellowStyle')) return;
    var s=document.createElement('style'); s.id='followYellowStyle';
    s.innerHTML='.follow-yellow{background:#fef08a !important;color:#000 !important;border:2px solid #eab308 !important;font-weight:bold !important}'+
      '.follow-save-yellow{background:#fef9c3 !important;color:#000 !important;border:2px solid #eab308 !important;font-weight:bold !important}'+
      '.follow-normal{background:#fff !important;color:#000 !important;border:1px solid #ddd !important;font-weight:normal !important}'+
      '.now-pill{display:inline-block;padding:6px 10px;border-radius:20px;font-size:12px;font-weight:bold;text-align:center;width:100%;margin:4px 0;box-sizing:border-box}'+
      '.now-green{background:#d1fae5 !important;color:#065f46 !important;border:2px solid #10b981 !important}'+
      '.now-yellow{background:#fef08a !important;color:#000 !important;border:2px solid #eab308 !important;font-weight:bold !important}'+
      '.now-msg{font-size:11px;color:#555;text-align:center;margin:2px 0}'+
      '.sr-yellow{background:#fef08a !important;color:#000 !important;border:2px solid #eab308 !important;font-weight:bold !important;border-radius:8px;padding:5px 6px;font-size:11px;line-height:1.5;display:block;margin-top:4px;text-align:center}';
    document.head.appendChild(s);
  }

  function saveYellowLocal(id, st, tm){ try{ localStorage.setItem('yellow_'+id, st); if(tm) localStorage.setItem('yellow_time_'+id, tm); }catch(e){} }
  function loadYellowLocal(id){ try{ return localStorage.getItem('yellow_'+id)||''; }catch(e){ return ''; } }
  function loadYellowTime(id){ try{ return localStorage.getItem('yellow_time_'+id)||''; }catch(e){ return ''; } }

  // 4 jagah save - SAME OLD
  async function saveToAllPlaces(id, st, msg){
    if(!id || !st) return;
    try{
      if(typeof db==='undefined' || !db) return;
      var abhiTime=new Date().toLocaleString('en-IN');
      var o=(window.allOrders||[]).find(function(x){ return (x.id||x.orderId)==id; })||{};
      var mob=o.mobile||o.customerMobile||o.loginMobile||o.extraMobile||'';
      var histEntry={by:'Admin', status:st, time:abhiTime, timeNum:Date.now(), reason:msg||'', message:msg||'', amount:o.grandTotal||o.totalAmount||o.total||'', product:o.items||o.cart||o.products||[]};
      var upd={status:st, lastStatus:st, lastStatusBy:'Admin', lastStatusTime:abhiTime, yellowStatus:st, yellowTime:abhiTime, yellowDateTime:abhiTime, customerMessage:msg||'', adminNote:msg||'', statusHistory:firebase.firestore.FieldValue.arrayUnion(histEntry)};
      try{ await db.collection('orders').doc(id).set(upd,{merge:true}); }catch(e){}
      try{ await db.collection('restro_orders').doc(id).set(upd,{merge:true}); }catch(e){}
      try{ await db.collection('customerOrders').doc(id).set(upd,{merge:true}); }catch(e){}
      if(mob){
        var cleanMob=String(mob).replace(/[^0-9]/g,'').slice(-10);
        if(cleanMob){ try{ await db.collection('customers').doc(cleanMob).collection('orders').doc(id).set(upd,{merge:true}); }catch(e){} }
      }
      saveYellowLocal(id, st, abhiTime);
    }catch(e){}
  }

  // FIXED - Tracking word dhoondne ke liye poora page MAT chhano - sirf us order ka Tracking pill pakdo
  window.highlightTrackingWord = function(id, st, tm){
    if(!id || !st) return;
    var pill = document.getElementById('trkNow_'+id);
    if(pill){
      pill.classList.remove('now-green'); pill.classList.add('now-yellow');
      pill.innerText = '📍 Tracking - ' + st + (tm ? ' | ' + tm : '');
    }
  };

  // FIXED - Sr No wala pill - poore tr MAT dhoondo - trk_status wale box se uski row pakdo
  function ensureSrPill(id, st, tm){
    if(!id) return;
    var dd = document.getElementById('trk_status_'+id) || document.getElementById('status_'+id);
    if(!dd) return;
    var row = dd.closest('tr');
    if(!row) return;
    var firstTd = row.querySelector('td');
    if(!firstTd) return;
    var old = document.getElementById('srNow_'+id);
    if(old) old.remove();
    var d = document.createElement('div');
    d.id='srNow_'+id; d.className='sr-yellow';
    d.innerHTML='📌 '+st+'<br><span style="font-size:10px;font-weight:normal">🕒 '+(tm||'')+'</span>';
    firstTd.appendChild(d);
  }

  window.updateNowButton = function(id, st, tm){
    if(!id || !st) return;
    tm = tm || new Date().toLocaleString('en-IN');
    saveYellowLocal(id, st, tm);
    var a=document.getElementById('trkNow_'+id);
    if(a){ a.innerText='🟢 Abhi Update Hua: '+st+' | '+tm; a.classList.remove('now-green'); a.classList.add('now-yellow'); }
    var b=document.getElementById('otpNow_'+id);
    if(b){ b.innerText='📌 Abhi Status: '+st+' | '+tm; b.classList.remove('now-green'); b.classList.add('now-yellow'); }
    var m=document.getElementById('writeMsgLine_'+id);
    if(m){ m.innerText='✍️ Write Message - Abhi Status: '+st+' - isi par message likho'; m.classList.add('now-yellow'); }
    ensureSrPill(id, st, tm);
    if(window.highlightTrackingWord) window.highlightTrackingWord(id, st, tm);
  };

  // FIXED - Saare button MAT chhano - sirf us order ke dropdown + badge + Save button pakdo
  window.followOneOrder = function(id, st, tm){
    if(!id || !st) return;
    tm = tm || loadYellowTime(id) || new Date().toLocaleString('en-IN');
    saveYellowLocal(id, st, tm);
    // 1. Dropdown
    var dd=document.getElementById('trk_status_'+id)||document.getElementById('status_'+id);
    if(dd){ try{ dd.value=st; dd.classList.add('follow-yellow'); }catch(e){} }
    // 2. Badge
    var badge=document.getElementById('custStatus_'+id);
    if(badge){ badge.innerText='🔄 '+st; badge.classList.add('follow-yellow'); }
    // 3. Save button - sirf us order ka
    var saveBtn=document.getElementById('btnSave_'+id);
    if(saveBtn){ saveBtn.classList.add('follow-save-yellow'); saveBtn.innerText='✅ Saved - '+st+' - '+tm; }
    var statusBtn=document.getElementById('btnStatus_'+id);
    if(statusBtn){ statusBtn.classList.add('follow-save-yellow'); statusBtn.innerText='✅ Update Status Saved - '+st; }
    // 4. Tabs - sirf us order ke tabs wale box ke andar ke button
    var tabsBox=document.getElementById('tabs_'+id);
    if(tabsBox){
      tabsBox.querySelectorAll('button').forEach(function(btn){
        var txt=(btn.innerText||'').trim().toLowerCase();
        if(txt===String(st).trim().toLowerCase()){ btn.classList.remove('follow-normal'); btn.classList.add('follow-yellow'); }
        else{ btn.classList.remove('follow-yellow'); btn.classList.add('follow-normal'); }
      });
    }
    window.updateNowButton(id, st, tm);
  };

  function ensurePillsForOne(id, st, tm){
    if(!id) return;
    st = st || 'Pending';
    if(!document.getElementById('trkNow_'+id)){
      var dd=document.getElementById('trk_status_'+id);
      if(dd && dd.parentElement){
        var d=document.createElement('div');
        d.id='trkNow_'+id; d.className='now-pill now-green';
        d.innerText='🟢 Abhi Update Hua: '+st+' | '+(tm||'');
        dd.parentElement.insertBefore(d, dd);
        var m=document.createElement('div');
        m.id='writeMsgLine_'+id; m.className='now-msg';
        m.innerText='✍️ Write Message - Abhi Status: '+st+' - isi par message likho';
        dd.parentElement.insertBefore(m, dd);
      }
    }
    if(!document.getElementById('otpNow_'+id)){
      var badge=document.getElementById('custStatus_'+id);
      if(badge && badge.parentElement){
        var o=document.createElement('div');
        o.id='otpNow_'+id; o.className='now-pill now-green';
        o.innerText='📌 Abhi Status: '+st+' | '+(tm||'');
        badge.parentElement.insertBefore(o, badge);
      }
    }
  }

  // FIXED - Saare order ek saath MAT lagao - ek-ek karke, thoda ruk-ruk ke
  window.followAllSavedButtons = function(){
    addStyle();
    var list=window.allOrders||[];
    if(!list.length) return;
    // Ek saath 100 order pe yellow mat lagao - pehle 20 pe lagao, baaki scroll pe khud aa jayenge
    var showList = list.slice(0, 20);
    showList.forEach(function(o){
      var id=o.id||o.orderId; if(!id) return;
      var st=o.yellowStatus||o.status||o.lastStatus||loadYellowLocal(id)||'';
      if(!st) return;
      var tm=o.yellowTime||o.lastStatusTime||loadYellowTime(id)||'';
      ensurePillsForOne(id, st, tm);
      window.followOneOrder(id, st, tm);
    });
  };

  window.showCustomerSavedStatus = function(){
    // Customer page pe alag se mat chalao - Admin me iski zaroorat nahi, hang se bachne ke liye band
    return;
  };

  function wrapSave(){
    if(window.saveFullV22 && !window.saveFullV22._followWrapped){
      var old=window.saveFullV22;
      window.saveFullV22=async function(id){
        var r=await old.apply(this, arguments);
        try{
          var st=document.getElementById('trk_status_'+id)?.value||'';
          var msg=document.getElementById('trk_msg_'+id)?.value||'';
          if(st){ await saveToAllPlaces(id, st, msg); window.followOneOrder(id, st); }
        }catch(e){}
        return r;
      };
      window.saveFullV22._followWrapped=true;
    }
    if(window.updateStatus && !window.updateStatus._followWrapped){
      var old2=window.updateStatus;
      window.updateStatus=async function(id){
        var v=document.getElementById('status_'+id)?.value||document.getElementById('trk_status_'+id)?.value||'';
        if(v) window.updateNowButton(id, v);
        return old2.apply(this, arguments);
      };
      window.updateStatus._followWrapped=true;
    }
    if(window.paintTabs && !window.paintTabs._followWrapped){
      var old3=window.paintTabs;
      window.paintTabs=function(id, st){
        var r=old3.apply(this, arguments);
        try{ if(st) window.followOneOrder(id, st); }catch(e){}
        return r;
      };
      window.paintTabs._followWrapped=true;
    }
  }

  function start(){
    addStyle(); wrapSave();
    // renderTable ke baad 1 baar - baar-baar nahi
    if(window.renderTable && !window.renderTable._yellowWrapped){
      var oldRender = window.renderTable;
      window.renderTable = function(){
        var r = oldRender.apply(this, arguments);
        try{ setTimeout(window.followAllSavedButtons, 300); }catch(e){}
        return r;
      };
      window.renderTable._yellowWrapped = true;
    }
    setTimeout(window.followAllSavedButtons, 1000);
    setTimeout(wrapSave, 2000);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();