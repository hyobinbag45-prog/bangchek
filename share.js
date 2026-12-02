// 글 공유: 지원하는 기기는 공유 창, 아니면 링크 복사
(function () {
  var btn = document.getElementById("share-btn");
  var msg = document.getElementById("share-msg");
  if (!btn) return;
  function say(t) { msg.hidden = false; msg.textContent = t; }
  btn.addEventListener("click", function () {
    var data = { title: document.title, url: location.href.split("#")[0] };
    if (navigator.share) {
      navigator.share(data).catch(function () {});
      return;
    }
    var done = function () { say("링크가 복사됐어요. 카카오톡에 붙여넣으세요."); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(data.url).then(done).catch(function () { say("주소창의 링크를 복사해 주세요."); });
    } else { say("주소창의 링크를 복사해 주세요."); }
  });
})();
