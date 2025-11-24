// ...existing code...
// Widget JS: búsqueda simple y UI
(() => {
  const widget = document.getElementById('chatWidget');
  const openBtn = document.getElementById('openWidget');
  const closeBtn = document.getElementById('closeWidget');
  const sendBtn = document.getElementById('widgetSend');
  const input = document.getElementById('widgetInput');
  const messages = document.getElementById('widgetMessages');

  // collect products from page (buttons with .btn-agregar)
  const productButtons = Array.from(document.querySelectorAll('.btn-agregar'));
  const products = productButtons.map(el => ({
    id: el.dataset.id,
    nombre: (el.dataset.nombre || el.textContent || '').trim(),
    precio: el.dataset.precio || null,
    el
  }));

  const productNames = [...new Set(products.map(p => p.nombre))];

  // utility: append message
  function appendMessage(type, text, extraHtml = '') {
    const div = document.createElement('div');
    div.className = 'msg ' + (type === 'user' ? 'user' : 'bot');
    div.innerHTML = text + (extraHtml || '');
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  // Search products (simple contains)
  function searchProducts(q) {
    if (!q) return [];
    const lq = q.toLowerCase();
    return products.filter(p => p.nombre.toLowerCase().includes(lq));
  }

  // on send
  function handleSend() {
    const text = input.value.trim();
    if (!text) return;
    appendMessage('user', escapeHtml(text));
    input.value = '';
    // simulate bot typing
    setTimeout(() => {
      // basic intent: search products
      const results = searchProducts(text);
      if (results.length) {
        const listHtml = results.slice(0,8).map(p => {
          return `<div class="suggestion" data-product-id="${p.id}" role="button" tabindex="0">${escapeHtml(p.nombre)} <small style="opacity:.6">${p.precio ? '$'+p.precio : ''}</small></div>`;
        }).join('');
        appendMessage('bot', 'Encontrado:', `<div style="margin-top:8px; display:flex; flex-direction:column; gap:6px;">${listHtml}</div>`);
        // attach click handlers after appended
        setTimeout(() => {
          messages.querySelectorAll('.suggestion').forEach(node => {
            node.addEventListener('click', () => {
              const id = node.dataset.productId;
              locateProduct(id);
              appendMessage('bot', `He mostrado <strong>${node.textContent}</strong> en la página.`);
            });
          });
        }, 50);
      } else {
        appendMessage('bot', 'No encontré productos relacionados. Prueba otra palabra clave o escríbeme tu duda.');
      }
    }, 360);
  }

  function locateProduct(id) {
    // scroll product card to view
    const btn = document.querySelector(`.btn-agregar[data-id="${id}"]`);
    if (btn) {
      btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // highlight target briefly
      const card = btn.closest('.card') || btn.parentElement;
      if (card) {
        const prevBg = card.style.boxShadow;
        card.style.boxShadow = '0 4px 24px rgba(0,120,255,0.18)';
        setTimeout(() => card.style.boxShadow = prevBg || '');
      }
    }
  }

  // escape html
  function escapeHtml(s){ return s.replace(/[&<>"]/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c])); }

  // persistence for open/closed state
  function setOpen(open) {
    if (open) {
      widget.classList.remove('chat-closed');
      widget.setAttribute('aria-hidden', 'false');
      localStorage.setItem('chat-open', '1');
    } else {
      widget.classList.add('chat-closed');
      widget.setAttribute('aria-hidden', 'true');
      localStorage.removeItem('chat-open');
    }
  }

  openBtn.addEventListener('click', () => setOpen(true));
  closeBtn.addEventListener('click', () => setOpen(false));
  sendBtn.addEventListener('click', handleSend);
  input.addEventListener('keydown', (e) => { if(e.key === 'Enter') { e.preventDefault(); handleSend(); } });

  // open widget on slash key (quick focus)
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== input) {
      e.preventDefault();
      setOpen(true);
      input.focus();
    } else if (e.key === 'Escape') {
      setOpen(false);
      openBtn.focus();
    }
  });

  // on page load restore open state
  if (localStorage.getItem('chat-open') === '1') {
    setOpen(true);
  } else {
    setOpen(false);
  }

  // initial bot greeting
  setTimeout(() => {
    appendMessage('bot', 'Hola 👋 Soy tu asistente. Puedes buscar productos por nombre, por ejemplo "Manzana" o "Lechuga".');
  }, 400);

  // delegate clicks inside messages for product suggestions
  messages.addEventListener('click', (e) => {
    const prod = e.target.closest('[data-product-id]');
    if (prod) {
      locateProduct(prod.dataset.productId);
      appendMessage('bot', `He mostrado ${prod.textContent.trim()} en la página.`);
    }
  });

})();