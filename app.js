/**
 * DevAI — Premium Bento Portfolio
 * Repulsive particle curtain + golden leaves + scroll reveal + mouse glow + ring animation
 */

// ============================================================
// 1. Hero — Repulsive Black Particle Curtain + Golden Leaves
//     Dense dark particles blanket the screen.
//     Mouse pushes them away → bright aurora shows through.
// ============================================================
(function () {
  var canvas = document.getElementById('particles');
  var heroEl = document.getElementById('hero');
  if (!canvas || !heroEl) return;

  var ctx = canvas.getContext('2d');
  var W, H;
  var mouseX = -500, mouseY = -500;
  var mouseOn = false;
  var time = 0;

  /* ======== Curtain: dense dark particles ======== */
  var curtain = [];
  var REPEL_R = 140;  // repel radius

  function makeParticle(hx, hy) {
    return {
      homeX: hx, homeY: hy,
      x: hx + (Math.random() - 0.5) * 20,
      y: hy + (Math.random() - 0.5) * 20,
      vx: 0, vy: 0,
      r: 1.6 + Math.random() * 3.6,       // particle radius
      alpha: 0.55 + Math.random() * 0.45,  // darkness
      // idle wobble params
      wA: 0.15 + Math.random() * 0.7,
      wS: 0.012 + Math.random() * 0.032,
      wO: Math.random() * Math.PI * 2
    };
  }

  function buildCurtain() {
    curtain = [];
    // grid spacing: tight enough that particles overlap into a solid curtain
    var sp = 24;  // px between grid points
    var cols = Math.ceil(W / sp) + 1;
    var rows = Math.ceil(H / sp) + 1;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var cx = (c / Math.max(cols - 1, 1)) * W;
        var cy = (r / Math.max(rows - 1, 1)) * H;
        // jitter within cell
        cx += (Math.random() - 0.5) * sp * 0.7;
        cy += (Math.random() - 0.5) * sp * 0.7;
        curtain.push(makeParticle(cx, cy));
      }
    }
  }

  /* ======== Golden leaves ======== */
  var leaves = [];
  var LEAF_N = 16;

  function newLeaf(fromTop) {
    return {
      x: Math.random() * W,
      y: fromTop ? -(Math.random() * H * 0.6 + 20) : Math.random() * H,
      vy: 0.25 + Math.random() * 0.75,
      vx: (Math.random() - 0.5) * 0.2,
      sz: 5 + Math.random() * 10,
      rot: Math.random() * Math.PI * 2,
      rs: (Math.random() - 0.5) * 0.02,
      swA: 8 + Math.random() * 20,
      swS: 0.005 + Math.random() * 0.013,
      swO: Math.random() * Math.PI * 2,
      hue: 35 + Math.random() * 22,
      sat: 60 + Math.random() * 40,
      lit: 45 + Math.random() * 40,
      a: 0.4 + Math.random() * 0.6
    };
  }

  function buildLeaves() {
    leaves = [];
    for (var i = 0; i < LEAF_N; i++) leaves.push(newLeaf(false));
  }

  /* ======== resize ======== */
  function resize() {
    var r = heroEl.getBoundingClientRect();
    W = r.width;
    H = r.height;
    canvas.width = W * window.devicePixelRatio;
    canvas.height = H * window.devicePixelRatio;
    ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  }

  /* ======== mouse on hero (avoids z-index issues) ======== */
  heroEl.addEventListener('mousemove', function (e) {
    var r = heroEl.getBoundingClientRect();
    var tx = e.clientX - r.left;
    var ty = e.clientY - r.top;
    if (!mouseOn) { mouseX = tx; mouseY = ty; }
    mouseOn = true;
    mouseX += (tx - mouseX) * 0.35;
    mouseY += (ty - mouseY) * 0.35;
  });
  heroEl.addEventListener('mouseleave', function () { mouseOn = false; });

  /* ======== draw leaf shape ======== */
  function drawLeaf(x, y, a, sz, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, -sz);
    ctx.bezierCurveTo(sz * 0.55, -sz * 0.35, sz * 0.7, sz * 0.38, 0, sz);
    ctx.bezierCurveTo(-sz * 0.7, sz * 0.38, -sz * 0.55, -sz * 0.35, 0, -sz);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -sz * 0.85);
    ctx.lineTo(0, sz * 0.7);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.restore();
  }

  /* ======== MAIN LOOP ======== */
  function loop(ts) {
    time = ts;

    // keep size current
    if (Math.abs(W - heroEl.getBoundingClientRect().width) > 3) {
      resize();
      buildCurtain();
      buildLeaves();
    }

    ctx.clearRect(0, 0, W, H);
    var mx = mouseOn ? mouseX : -600;
    var my = mouseOn ? mouseY : -600;

    // ---------- L1: Aurora base (revealed where curtain clears) ----------
    var bg = ctx.createRadialGradient(
      mx > 0 ? mx : W * 0.5, my > 0 ? my : H * 0.4, 80,
      mx > 0 ? mx : W * 0.5, my > 0 ? my : H * 0.4, Math.max(W, H)
    );
    bg.addColorStop(0, '#2e1c55');
    bg.addColorStop(0.25, '#1a2245');
    bg.addColorStop(0.55, '#0d1428');
    bg.addColorStop(1, '#05060d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // ---------- L2: Bright warm core at mouse ----------
    if (mouseOn && mx > 0) {
      var g = ctx.createRadialGradient(mx, my, 0, mx, my, 240);
      g.addColorStop(0, 'rgba(220,180,100,0.32)');
      g.addColorStop(0.4, 'rgba(150,110,50,0.10)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // ---------- L3: Golden leaves ----------
    for (var i = 0; i < leaves.length; i++) {
      var lf = leaves[i];
      lf.vy += 0.0015;
      lf.y += lf.vy;
      lf.x += lf.vx + Math.sin(time * lf.swS + lf.swO) * lf.swA * 0.05;
      lf.rot += lf.rs;

      if (lf.y > H + 60) {
        var n = newLeaf(true);
        for (var k in n) { if (n.hasOwnProperty(k)) lf[k] = n[k]; }
      }
      if (lf.x < -60) lf.x = W + 60;
      if (lf.x > W + 60) lf.x = -60;

      drawLeaf(lf.x, lf.y, lf.rot, lf.sz,
        'hsla(' + lf.hue + ',' + lf.sat + '%,' + lf.lit + '%,' + lf.a + ')');
    }

    // ---------- L4: CURTAIN — particles repel from mouse & leaves ----------
    for (var i = 0; i < curtain.length; i++) {
      var p = curtain[i];

      // -- Mouse repel --
      if (mouseOn && mx > 0) {
        var dx = p.x - mx;
        var dy = p.y - my;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < REPEL_R && d > 0.4) {
          var force = (REPEL_R - d) / REPEL_R;
          force = force * force * 5.0;        // quadratic — strong near center
          p.vx += (dx / d) * force;
          p.vy += (dy / d) * force;
        }
      }

      // -- Leaves also push particles --
      for (var j = 0; j < leaves.length; j++) {
        var ldx = p.x - leaves[j].x;
        var ldy = p.y - leaves[j].y;
        var ld = Math.sqrt(ldx * ldx + ldy * ldy);
        if (ld < 20 && ld > 0.3) {
          p.vx += (ldx / ld) * 0.10;
          p.vy += (ldy / ld) * 0.10;
        }
      }

      // -- Return to home (gentle spring) --
      p.vx += (p.homeX - p.x) * 0.014;
      p.vy += (p.homeY - p.y) * 0.014;

      // -- Idle micro-wobble --
      p.vx += Math.sin(time * p.wS + p.wO) * p.wA * 0.016;
      p.vy += Math.cos(time * p.wS + p.wO + 1.5) * p.wA * 0.016;

      // -- Integrate --
      p.vx *= 0.86;
      p.vy *= 0.86;
      p.x += p.vx;
      p.y += p.vy;

      // -- Draw soft dark circle --
      var grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      grad.addColorStop(0, 'rgba(6,4,16,' + p.alpha + ')');
      grad.addColorStop(0.45, 'rgba(6,4,16,' + (p.alpha * 0.65) + ')');
      grad.addColorStop(1, 'rgba(6,4,16,0)');
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // ---------- L5: Brightest center spark ----------
    if (mouseOn && mx > 0) {
      var core = ctx.createRadialGradient(mx, my, 4, mx, my, 65);
      core.addColorStop(0, 'rgba(255,240,180,0.28)');
      core.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = core;
      ctx.fillRect(0, 0, W, H);
    }

    requestAnimationFrame(loop);
  }

  resize();
  buildCurtain();
  buildLeaves();
  loop(0);
  window.addEventListener('resize', function () { resize(); buildCurtain(); buildLeaves(); });
})();

// ============================================================
// 2. Navigation scroll state
// ============================================================
(function () {
  var navbar = document.getElementById('navbar');
  if (!navbar) return;

  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    var current = '';
    sections.forEach(function (sec) {
      var top = sec.offsetTop - 120;
      if (window.scrollY >= top) {
        current = sec.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  });
})();

// ============================================================
// 3. Scroll Reveal (IntersectionObserver)
// ============================================================
(function () {
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length === 0) return;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(function (el) { observer.observe(el); });
})();

// ============================================================
// 3.5 Animated Counters — scroll to trigger number count-up
// ============================================================
(function () {
  var statNumbers = document.querySelectorAll('.stat-number');
  if (statNumbers.length === 0) return;

  var counted = false;
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !counted) {
        counted = true;
        statNumbers.forEach(function (el) {
          animateCounter(el);
        });
        observer.disconnect();
      }
    });
  }, { threshold: 0.5 });

  // Observe the stats card
  var statsCard = document.querySelector('.bento-stats');
  if (statsCard) observer.observe(statsCard);

  function animateCounter(el) {
    var text = el.textContent.trim();
    // Extract number from strings like "5+" or "2"
    var match = text.match(/([\d.]+)/);
    if (!match) return;
    var target = parseFloat(match[1]);
    var suffix = text.replace(match[1], '');
    var current = 0;
    var duration = 1200;
    var start = performance.now();

    function step(ts) {
      var elapsed = ts - start;
      var progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      var eased = 1 - Math.pow(1 - progress, 3);
      current = Math.round(target * eased);
      el.textContent = current + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = text; // restore original
      }
    }
    requestAnimationFrame(step);
  }
})();

// ============================================================
// 4. Mouse glow on bento cards
// ============================================================
(function () {
  var cards = document.querySelectorAll('.bento-card, .project-card-main, .contact-card');
  if (cards.length === 0) return;

  cards.forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var rect = card.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 100;
      var y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
    });
  });
})();

// ============================================================
// 5. Skill ring animation
// ============================================================
(function () {
  var rings = document.querySelectorAll('.skill-ring');
  if (rings.length === 0) return;

  var animated = false;

  function animateRings() {
    rings.forEach(function (ring) {
      var percent = parseInt(ring.getAttribute('data-percent'), 10) || 0;
      var circle = ring.querySelector('.ring-fill');
      if (!circle) return;

      var circumference = 2 * Math.PI * 52;
      var offset = circumference - (percent / 100) * circumference;
      circle.style.strokeDasharray = circumference;
      circle.style.strokeDashoffset = offset;
    });
  }

  var ringObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !animated) {
        animated = true;
        animateRings();
        ringObserver.disconnect();
      }
    });
  }, { threshold: 0.3 });

  if (rings[0]) {
    ringObserver.observe(rings[0].closest('.skill-block') || rings[0]);
  }

  window.addEventListener('scroll', function checkRings() {
    if (animated) { window.removeEventListener('scroll', checkRings); return; }
    rings.forEach(function (ring) {
      var rect = ring.getBoundingClientRect();
      if (rect.top < window.innerHeight - 60) {
        animated = true;
        animateRings();
      }
    });
  }, { passive: true });
})();

// ============================================================
// 6. Form handler (mailto)
// ============================================================
(function () {
  var form = document.getElementById('messageForm');
  var feedback = document.getElementById('formFeedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var name = document.getElementById('formName').value.trim();
    var email = document.getElementById('formEmail').value.trim();
    var message = document.getElementById('formMessage').value.trim();

    if (!name || !email || !message) {
      feedback.textContent = '请填写所有字段';
      feedback.className = 'form-feedback error';
      return;
    }

    var subject = encodeURIComponent(name + ' 的留言 — 来自个人网站');
    var body = encodeURIComponent(
      '来自：' + name + '\n' +
      '邮箱：' + email + '\n\n' +
      '留言内容：\n' + message
    );

    window.location.href = 'mailto:2047164559@qq.com?subject=' + subject + '&body=' + body;

    feedback.textContent = '✓ 邮件客户端已打开，请点击发送';
    feedback.className = 'form-feedback success';

    form.reset();
  });
})();

// ============================================================
// 7. Add SVG gradient definition for skill rings
// ============================================================
(function () {
  var svg = document.querySelector('.skill-ring svg');
  if (!svg) return;

  if (document.getElementById('ringGradient')) return;

  var defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  var gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
  gradient.setAttribute('id', 'ringGradient');
  gradient.setAttribute('x1', '0%');
  gradient.setAttribute('y1', '0%');
  gradient.setAttribute('x2', '100%');
  gradient.setAttribute('y2', '100%');

  var stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
  stop1.setAttribute('offset', '0%');
  stop1.setAttribute('stop-color', '#6366f1');

  var stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
  stop2.setAttribute('offset', '100%');
  stop2.setAttribute('stop-color', '#a78bfa');

  gradient.appendChild(stop1);
  gradient.appendChild(stop2);
  defs.appendChild(gradient);

  svg.insertBefore(defs, svg.firstChild);
})();
