/* =====================================================
   tracking-status-fix.js - Tracking Status Fix - V24
   OLD CODE BACKUP - pehle wala tracking idx logic:
   let s=(o.status||'').toLowerCase();let idx=0;
   if(s.includes('pending')) idx=0;
   if(s.includes('confirm') || s.includes('otp saved')) idx=1;
   if(s.includes('pack')) idx=2;
   if(s.includes('shipping')&&!s.includes('shipped')) idx=2;
   if(s.includes('shipped')) idx=3;
   if(s.includes('out for')) idx=4;
   if(s.includes('delivered')&&!s.includes('out')) idx=5;
   - Isme Out of delivery / Return / Refund / Exchange / Delay / Soon reach ka handle nahi tha
   - Packing galat step pe jata tha, Delivered ka idx=5 tha jabki step 0-4 hain
   Ye purana logic ab comment me safe hai, neeche naya logic chalega.
   ===================================================== */

// Ek hi function - status do, idx + special le lo
window.fixTrackingStatus = function(status){
  var s = (status||'').toLowerCase();
  var idx = 0, special = '';
  if(s.includes('cancel request')){ special='Cancel Requested'; idx=0; }
  else if(s.includes('cancel')){ special='Cancelled'; idx=0; }
  else if(s.includes('return')){ special='Return'; idx=4; }
  else if(s.includes('refund')){ special='Refund'; idx=4; }
  else if(s.includes('exchange')){ special='Exchange'; idx=4; }
  else if(s.includes('delay')){ special='Delay'; idx=2; }
  else if(s.includes('soon')){ special='Soon reach'; idx=3; }
  else if(s.includes('delivered')) idx=4;
  else if(s.includes('out of')||s.includes('out for')) idx=3;
  else if(s.includes('shipped')) idx=2;
  else if(s.includes('shipping')) idx=2;
  else if(s.includes('packed')) idx=1;
  else if(s.includes('packing')) idx=1;
  else if(s.includes('confirm')) idx=0;
  else if(s.includes('pending')) idx=0;
  return {idx:idx, special:special, status:status||'Pending'};
};

// Special status ke liye banner HTML - Return / Refund / Exchange / Delay / Soon reach
window.getTrackingSpecialBanner = function(status){
  var f = window.fixTrackingStatus(status);
  if(!f.special) return '';
  var c = f.special==='Return' ? '#f59e0b' : f.special==='Refund' ? '#0ea5e9' : f.special==='Exchange' ? '#7c3aed' : f.special==='Delay' ? '#f59e0b' : f.special==='Soon reach' ? '#10b981' : '#dc2626';
  var t = f.special==='Return' ? '🔄 Return Requested - Restro Team call karega' : f.special==='Refund' ? '💰 Refund Process me hai - 3-5 din me paise wapas' : f.special==='Exchange' ? '🔁 Exchange Requested - Naya product bheja jayega' : f.special==='Delay' ? '⏳ Delay - Order late hoga' : f.special==='Soon reach' ? '📍 Soon Reach - Order pahuchne wala hai' : f.special;
  return '<div class="card" style="border:2px solid '+c+';background:#fff7ed;text-align:center;font-weight:bold;padding:12px">'+t+'<br><small style="font-weight:normal">Status: '+status+'</small></div>';
};