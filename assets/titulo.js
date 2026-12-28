/* divide o título da abertura logo depois que ele chega, sem esperar o resto do JavaScript; assim as palavras já entram no primeiro quadro */
(function(){var h=document.querySelector('h1[data-split]');if(!h)return;var n=0;
h.innerHTML=h.textContent.trim().split(/\s+/).map(function(p){return '<span class="p" style="--i:'+(n++)+'">'+p+'</span>'}).join(' ');
h.setAttribute('data-pre','')})();
