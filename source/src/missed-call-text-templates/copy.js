(function(){
  function selectText(el){
    var range=document.createRange();
    range.selectNodeContents(el);
    var sel=window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
  document.querySelectorAll('.copy-btn').forEach(function(btn){
    btn.addEventListener('click',function(){
      var pre=document.getElementById(btn.getAttribute('data-copy-target'));
      if(!pre)return;
      var text=pre.textContent;
      function done(){
        var old=btn.textContent;
        btn.textContent='Copied';
        window.setTimeout(function(){btn.textContent=old},1600);
      }
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(done).catch(function(){selectText(pre)});
      }else{
        selectText(pre);
      }
    });
  });
})();
