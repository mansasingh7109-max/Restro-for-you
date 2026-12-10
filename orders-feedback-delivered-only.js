// ============================================================
// orders-feedback-delivered-only.js - SEPARATE FILE - 1 LINE SE CONNECT
// Use: <script src="orders-feedback-delivered-only.js"></script>
// Kaam: orders.html me Feedback button sirf Delivered pe dikhega
// OLD CODE SAVE - orders.html ka purana code kuch nahi badla
// ============================================================
(function(){
"use strict";
// OLD SAVE: orders.html me button aise laga hai:
// OLD SAVE: <button>⭐ Feedback</button>  <button>🆘 Help / Inquiry</button>
// NEW: Sirf Delivered wale order card me Feedback dikhega, baaki me chhup jayega

function isDeliveredCard(card){
  if(!card) return false;
  var txt = (card.innerText || '').toLowerCase();
  // Agar card me Delivered likha hai to hi dikhao
  if(txt.indexOf('delivered') >= 0) return true;
  return false;
}

function applyFeedbackRule(){
  // orders.html me jitne bhi Feedback button hain, sab ko pakdo
  var allBtns = document.querySelectorAll('button, a, span, div');
  for(var i=0;i<allBtns.length;i++){
    var b = allBtns[i];
    var t = (b.innerText || '').trim();
    // Sirf chhota Feedback button - jisme sirf "⭐ Feedback" likha ho
    if(t === '⭐ Feedback' || t === 'Feedback' || t === '⭐Feedback'){
      // Is button ka order card dhoondo - sabse paas wala bada box
      var card = b.closest('div');
      // Upar tak jao jab tak order card na mile - jisme Order # ya ID ho
      for(var j=0;j<6 && card;j++){
        var ct = card.innerText || '';
        if(ct.indexOf('Order #') >= 0 || ct.indexOf('RESTRO') >= 0){
          break;
        }
        card = card.parentElement;
      }
      if(card){
        var show = isDeliveredCard(card);
        b.style.display = show ? '' : 'none';
        // Agar Feedback ke bahar wala span/div hai to usko bhi chhupao
        if(!show && b.parentElement && (b.parentElement.innerText||'').trim() === t){
          b.parentElement.style.display = 'none';
        }
        if(show && b.parentElement){
          b.parentElement.style.display = '';
        }
      } else {
        // Card nahi mila to safety ke liye chhupao - Pending pe galat na dikhe
        b.style.display = 'none';
      }
    }
  }
}

function start(){
  applyFeedbackRule();
  // orders.html baar-baar render hota hai, isliye har 1 sec me check karo
  setInterval(applyFeedbackRule, 1000);
  // Naya order aaye to bhi check karo
  try{
    var obs = new MutationObserver(function(){ applyFeedbackRule(); });
    obs.observe(document.body, {childList:true, subtree:true});
  }catch(e){}
}
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
setTimeout(start, 500);
console.log('✅ orders-feedback-delivered-only.js loaded - Feedback sirf Delivered pe');
})();