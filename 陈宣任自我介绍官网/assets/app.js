/* 轻量“ChatGPT风格”前端：
 * - 左侧模块导航
 * - 主对话区渲染你的档案为知识库片段
 * - 输入关键词进行检索，高亮并返回卡片式摘要
 *
 * 无后端依赖，可直接本地双击打开。
 */
(function () {
	const isLight = () => document.documentElement.classList.contains('light');
	const chat = document.getElementById('chat');
	const navList = document.getElementById('navList');
	const themeToggle = document.getElementById('themeToggle');
	const exportBtn = document.getElementById('exportBtn');
	const collapseBtn = document.getElementById('collapseBtn');
	const composerForm = document.getElementById('composerForm');
	const composerInput = document.getElementById('composerInput');
	const sidebar = document.getElementById('sidebar');
	const presetList = document.getElementById('presetList');
	const modal = document.getElementById('modal');
	const modalBackdrop = document.getElementById('modalBackdrop');
	const modalClose = document.getElementById('modalClose');
	const modalTitle = document.getElementById('modalTitle');
	const modalMeta = document.getElementById('modalMeta');
	const modalContent = document.getElementById('modalContent');
	const content = document.getElementById('content');
	const mediaTabs = document.getElementById('mediaTabs');
	const mediaGrid = document.getElementById('mediaGrid');
	const heroCanvas = document.getElementById('heroCanvas');
	const presetBtn = document.getElementById('presetBtn');
	const presetMenu = document.getElementById('presetMenu');

	// 强制移除历史遗留的滚动进度条（蓝色横杠）
	document.getElementById('scrollProgress')?.remove();

	const knowledge = buildKnowledgeBase();
	renderNav(knowledge);
	renderPresets();
	renderPresetMenu();

	// 默认蓝白主题（已由 HTML 添加 class=light）
	document.documentElement.classList.add('light');
	document.documentElement.classList.remove('theme-orange');
	themeToggle.textContent = '🌙 深色';

	// 首屏隐藏对话输入，进入或滚动到 #chat 时显示
	let chatOpenState = false;
	function setChatOpen(open) {
		if (open === chatOpenState) return; // 防抖：状态不变不触发
		chatOpenState = open;
		if (open) document.body.classList.add('chat-open');
		else document.body.classList.remove('chat-open');
		if (open) setTimeout(() => composerInput?.focus(), 0);
	}
	setChatOpen(false);

	let lastQuery = '';

	// 初始消息：快速名片
	appendAssistantCard('快速名片',
		`姓名：陈宣任（男，25岁）\n现居：上海·嘉定｜办公：宝山区逸仙路1328号6号楼\n手机：183-8466-6818｜微信：18384666818\n邮箱：1025048717@qq.com / mm1025048717@gmail.com\n公司：上海易问数据科技有限公司（“亿问”）\n职位：AI产品经理（AI+BI，兼测试）\n求职：Agent/ChatBI/数据智能；到岗：月内（上海）`
	);

	// 主题切换
	themeToggle.addEventListener('click', () => {
		document.documentElement.classList.toggle('light');
		themeToggle.textContent = isLight() ? '🌙 深色' : '🌞 浅色';
	});

	// 导出：打印对话为PDF
	exportBtn.addEventListener('click', () => {
		window.print();
	});

	// 移动端侧栏开合
	collapseBtn.addEventListener('click', () => {
		if (window.matchMedia('(max-width: 640px)').matches) {
			sidebar.classList.toggle('open');
		}
	});

	// 卡片点击打开详情
	document.addEventListener('click', (e) => {
		const card = e.target.closest('.js-open');
		if (!card) return;
		const t = card.getAttribute('data-title') || '详情';
		const m = card.getAttribute('data-meta') || '';
		const c = card.getAttribute('data-content') || '';
		// 尝试抽取封面媒体
		let media = null;
		const cover = card.querySelector('.media-card__cover');
		if (cover) {
			const img = cover.querySelector('img');
			const video = cover.querySelector('video');
			if (img && img.src) media = { type: 'image', url: img.src };
			else if (video) {
				const poster = video.getAttribute('poster');
				const source = video.querySelector('source')?.getAttribute('src');
				media = { type: 'video', url: poster || source || '' };
			}
		}
		openModal(t, c, m, media);
	});

	// Showcase 交互：标签筛选 + 视频悬停播放
	if (mediaTabs && mediaGrid) {
		mediaTabs.addEventListener('click', (e) => {
			const btn = e.target.closest('.media-tab');
			if (!btn) return;
			[...mediaTabs.querySelectorAll('.media-tab')].forEach(b => b.classList.remove('is-active'));
			btn.classList.add('is-active');
			const filter = btn.getAttribute('data-filter');
			[...mediaGrid.querySelectorAll('.media-card')].forEach(card => {
				if (filter === 'all') { card.style.display = ''; return; }
				const tags = (card.getAttribute('data-tags') || '').split(',');
				card.style.display = tags.includes(filter) ? '' : 'none';
			});
		});

	// 视频悬停播放/离开暂停（移动端不触发悬停，保持静默）
		mediaGrid.addEventListener('mouseenter', (e) => {
			const v = e.target.closest('.media-card__cover')?.querySelector('video');
			if (v) { v.play().catch(()=>{}); }
		}, true);
		mediaGrid.addEventListener('mouseleave', (e) => {
			const v = e.target.closest('.media-card__cover')?.querySelector('video');
			if (v) { v.pause(); v.currentTime = 0; }
		}, true);
	}

	// 首屏艺术粒子（蓝/白/黑）
	if (heroCanvas) {
		const ctx = heroCanvas.getContext('2d');
		const DPR = window.devicePixelRatio || 1;
		function resize() {
			heroCanvas.width = heroCanvas.clientWidth * DPR;
			heroCanvas.height = heroCanvas.clientHeight * DPR;
			// 防止多次缩放叠加导致模糊：重置变换矩阵
			ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
		}
		resize();
		window.addEventListener('resize', resize);
		const dots = Array.from({ length: 60 }, () => ({
			x: Math.random() * heroCanvas.clientWidth,
			y: Math.random() * heroCanvas.clientHeight,
			r: Math.random() * 2 + 0.6,
			dx: (Math.random() - 0.5) * 0.6,
			dy: (Math.random() - 0.5) * 0.6,
		}));
		function frame() {
			ctx.clearRect(0, 0, heroCanvas.clientWidth, heroCanvas.clientHeight);
			// 连接近邻点
			for (let i = 0; i < dots.length; i++) {
				const a = dots[i];
				for (let j = i + 1; j < dots.length; j++) {
					const b = dots[j];
					const dx = a.x - b.x, dy = a.y - b.y; const d = Math.hypot(dx, dy);
					if (d < 120) {
						ctx.strokeStyle = 'rgba(46,108,246,' + (1 - d / 120) * 0.5 + ')';
						ctx.lineWidth = 1;
						ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
					}
				}
			}
			// 画点
			for (const p of dots) {
				ctx.fillStyle = 'rgba(255,255,255,0.8)';
				ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
				p.x += p.dx; p.y += p.dy;
				if (p.x < 0 || p.x > heroCanvas.clientWidth) p.dx *= -1;
				if (p.y < 0 || p.y > heroCanvas.clientHeight) p.dy *= -1;
			}
			requestAnimationFrame(frame);
		}
		frame();
	}

	// 导航跳转
	navList.addEventListener('click', (e) => {
		const link = e.target.closest('a[data-key]');
		if (!link) return;
		e.preventDefault();
		const key = link.getAttribute('data-key');
		const node = knowledge.find((x) => x.key === key);
		if (!node) return;
		openModal(node.title, node.content, node.meta);
		if (window.matchMedia('(max-width: 640px)').matches) sidebar.classList.remove('open');
	});

	// 监测滚动：当 chat 区域进入视口时，展示输入与预设
	const chatSection = document.getElementById('chat');
	// 使用滚动计算 + 迟滞阈值，避免显示/隐藏引发布局抖动而反复触发
	function evaluateChatVisibility() {
		if (!chatSection) return;
		const rect = chatSection.getBoundingClientRect();
		const V = window.innerHeight || document.documentElement.clientHeight;
		// 开启条件：#chat 顶部进入视口并且距底部有空间；关闭条件：完全离开可视区
		const openCond = rect.top < V - 240 && rect.bottom > 160;
		setChatOpen(openCond);
	}
	let ticking = false;
	function onScrollOrResize() {
		if (!ticking) {
			ticking = true;
			requestAnimationFrame(() => { ticking = false; evaluateChatVisibility(); });
		}
	}
	window.addEventListener('scroll', onScrollOrResize, { passive: true });
	window.addEventListener('resize', onScrollOrResize);
	evaluateChatVisibility();

    // 创意渐显：IntersectionObserver + 多种变体 + 交错延时
    const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
            if (en.isIntersecting) {
                en.target.classList.add('is-visible');
                io.unobserve(en.target);
            }
        });
    }, { root: content || null, threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

    function observe(el) { if (el) io.observe(el); }

    function applyRevealStagger(container, selector, variant) {
        const items = container.querySelectorAll(selector);
        items.forEach((el, i) => {
            el.classList.add('reveal');
            if (variant) el.classList.add(variant);
            el.style.setProperty('--delay', (i * 0.06) + 's');
            observe(el);
        });
    }

    const allSections = document.querySelectorAll('.section');
    allSections.forEach((sec, idx) => {
        // 区块本身使用蒙版式显现
        sec.classList.add('reveal', 'reveal--mask', 'reveal--heading');
        // 移除过于花哨的扫光/粒子效果，保持简洁
        sec.classList.remove('reveal--sweep', 'reveal--particles');
        sec.style.setProperty('--delay', (idx * 0.03) + 's');
        observe(sec);
        // 子元素交错弹入
        applyRevealStagger(sec, '.grid > *', 'reveal--up');
        applyRevealStagger(sec, '.media-grid > *', 'reveal--tilt');
        applyRevealStagger(sec, '.price-grid > *', 'reveal--up');
        applyRevealStagger(sec, '.timeline__item', 'reveal--up');
        applyRevealStagger(sec, '.ts-card', 'reveal--left');
        applyRevealStagger(sec, '.faq-item', 'reveal--right');
    });

    // 取消顶部滚动进度条（避免出现蓝色横杠）

    // 视差：跟随鼠标微动（桌面端）
    const hero = document.querySelector('.hero');
    if (hero) {
        const handler = (e) => {
            const rect = hero.getBoundingClientRect();
            const mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const my = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            document.documentElement.style.setProperty('--mx', mx.toFixed(3));
            document.documentElement.style.setProperty('--my', my.toFixed(3));
        };
        hero.addEventListener('mousemove', handler);
    }

    // Showcase 卡片根据鼠标位置添加 3D 倾斜（轻度）
    if (mediaGrid) {
        mediaGrid.addEventListener('mousemove', (e) => {
            const card = e.target.closest('.media-card');
            if (!card) return;
            const r = card.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            // 轻度角度，防止眩晕
            const tiltX = (-py * 4).toFixed(2) + 'deg';
            const tiltY = (px * 6).toFixed(2) + 'deg';
            card.style.setProperty('--tiltX', tiltX);
            card.style.setProperty('--tiltY', tiltY);
        }, true);
        mediaGrid.addEventListener('mouseleave', () => {
            mediaGrid.querySelectorAll('.media-card').forEach(c => {
                c.style.removeProperty('--tiltX');
                c.style.removeProperty('--tiltY');
            });
        }, true);
    }

    // 背景镜头移位（parallax-less）：根据滚动量轻微推拉全局背景层
    const bgShift = () => {
        const st = content ? content.scrollTop : (document.documentElement.scrollTop || document.body.scrollTop);
        const shift = Math.min(80, Math.max(0, st * 0.06));
        document.documentElement.style.setProperty('--bgShift', shift + 'px');
    };
    (content || window).addEventListener('scroll', () => requestAnimationFrame(bgShift), { passive: true });
    bgShift();

	// 提交检索
	composerForm.addEventListener('submit', (e) => {
		e.preventDefault();
		const q = composerInput.value.trim();
		if (!q) return;
		if (q === lastQuery) return;
		appendUser(q);
		showThinking();
		searchAndRespond(q);
		composerInput.blur();
		composerInput.value = '';
		lastQuery = q;
	});

	// Enter 发送，Shift+Enter 换行
	composerInput.addEventListener('keydown', (e) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			composerForm.requestSubmit();
		}
	});

	function renderNav(items) {
		navList.innerHTML = items.map((it) => `
			<a href="#" class="nav-item" data-key="${it.key}">
				<strong>${it.title}</strong>
				<div style="color:var(--muted);font-size:12px;margin-top:2px;">${it.hint || ''}</div>
			</a>
		`).join('');
	}

	function renderPresets() {
		const presets = [
			{ q: '核心卖点TOP3', inject: '核心卖点 / 雇主为什么选我？' },
			{ q: '30/60/90计划', inject: '入职30/60/90天计划' },
			{ q: 'Agentic BI做过什么', inject: 'Agentic BI 端到端 Demo 与落地' },
			{ q: '移动端BI经验', inject: '移动端 BI 首页模板 统一规范' },
			{ q: '如何把AI接进业务主干', inject: '把AI接进业务主干 三个月见真章' },
			{ q: '最快联系方式', inject: '联系方式 手机 邮箱 微信' },
			{ q: '关于我全览', inject: '关于我全览' },
			{ q: '项目全览', inject: '项目全览' },
			{ q: '经历全览', inject: '经历全览' },
		];
		presetList.innerHTML = presets.map(p => `<button class="chip" data-q="${p.inject}">${p.q}</button>`).join('');
		presetList.addEventListener('click', (e) => {
			const btn = e.target.closest('button.chip');
			if (!btn) return;
			const text = btn.getAttribute('data-q');
			appendUser(text);
			searchAndRespond(text);
		});
	}

	function renderPresetMenu() {
		if (!presetMenu) return;
		const groups = [
			{
				title: '关于我',
				items: [
					{ icon: '🧭', title: '核心卖点TOP3', desc: '雇主视角的三条硬核价值', q: '核心卖点 / 雇主为什么选我？' },
					{ icon: '🧑‍💻', title: '工作经历', desc: '倒序概览与亮点', q: '工作经历（倒序）' },
					{ icon: '🎯', title: '入职30/60/90', desc: '三阶段目标与交付', q: '入职30/60/90天计划' },
				]
			},
			{
				title: '项目与技能',
				items: [
					{ icon: '🤖', title: 'Agentic BI做过什么', desc: '端到端Demo与落地', q: 'Agentic BI 端到端 Demo 与落地' },
					{ icon: '📱', title: '移动端BI经验', desc: '首页规范/组件库/权限审计', q: '移动端 BI 首页模板 统一规范' },
					{ icon: '🧠', title: '技能栈', desc: 'AI×BI/数据/内容/协作', q: '能力与技能栈' },
				]
			},
			{
				title: '合作与背书',
				items: [
					{ icon: '📦', title: '可交付物清单', desc: 'Demo/口径库/模板/部署文档', q: '可交付物清单' },
					{ icon: '🔒', title: '如何把AI接进业务主干', desc: '口径-权限-执行打穿', q: '把AI接进业务主干 三个月见真章' },
					{ icon: '📞', title: '最快联系方式', desc: '邮箱/微信/电话', q: '联系方式 手机 邮箱 微信' }
				]
			}
		];

		presetMenu.innerHTML = groups.map(g => `
			<div class="preset-group">
				${g.items.map(it => `
					<div class="preset-item" data-q="${it.q}">
						<div class="preset-icon">${it.icon}</div>
						<div>
							<div class="preset-title">${it.title}</div>
							<div class="preset-desc">${it.desc}</div>
						</div>
					</div>
				`).join('')}
			</div>
		`).join('');

		// 打开/关闭
		presetBtn?.addEventListener('click', () => {
			presetMenu.classList.toggle('open');
		});
		// 点击外部关闭
		document.addEventListener('click', (e) => {
			if (!presetMenu.classList.contains('open')) return;
			if (e.target.closest('#presetMenu') || e.target.closest('#presetBtn')) return;
			presetMenu.classList.remove('open');
		});
		// 点击项即发送
		presetMenu.addEventListener('click', (e) => {
			const item = e.target.closest('.preset-item');
			if (!item) return;
			const text = item.getAttribute('data-q') || '';
			if (!text) return;
			appendUser(text);
			showThinking();
			searchAndRespond(text);
			lastQuery = text;
			presetMenu.classList.remove('open');
		});
	}

	// FAQ 展开/收起
	const faqList = document.getElementById('faqList');
	if (faqList) {
		faqList.addEventListener('click', (e) => {
			const q = e.target.closest('.faq-q');
			if (!q) return;
			const item = q.closest('.faq-item');
			const ans = item.querySelector('.faq-a');
			if (!ans) { item.classList.toggle('open'); return; }
			// 在打开前计算内容高度，用 CSS 变量驱动动画
			const willOpen = !item.classList.contains('open');
			if (willOpen) {
				// 先临时展示获取自然高度
				ans.style.maxHeight = 'none';
				const h = ans.scrollHeight;
				ans.style.maxHeight = '';
				item.style.setProperty('--h', h + 'px');
			}
			item.classList.toggle('open');
		});

		// 批量展开/收起按钮
		const faqSection = document.getElementById('faq');
		if (faqSection) {
			const head = faqSection.querySelector('.section__head');
			if (head) {
				const actions = document.createElement('div');
				actions.className = 'faq-actions';
				actions.innerHTML = `
					<button class="mini-btn" data-act="open-all">展开全部</button>
					<button class="mini-btn" data-act="close-all">收起全部</button>`;
				head.appendChild(actions);
				actions.addEventListener('click', (e) => {
					const btn = e.target.closest('button[data-act]');
					if (!btn) return;
					const act = btn.getAttribute('data-act');
					faqList.querySelectorAll('.faq-item').forEach(item => {
						if (act === 'open-all') {
							const ans = item.querySelector('.faq-a');
							if (ans) {
								ans.style.maxHeight = 'none';
								const h = ans.scrollHeight;
								ans.style.maxHeight = '';
								item.style.setProperty('--h', h + 'px');
							}
						}
						item.classList.toggle('open', act === 'open-all');
					});
				});
			}
		}
	}

	// 统一处理站内锚点的平滑滚动（包括“立即对话”）
	document.addEventListener('click', (e) => {
		const a = e.target.closest('a[href^="#"]');
		if (!a) return;
		const hash = a.getAttribute('href');
		const el = document.querySelector(hash);
		if (!el) return;
		e.preventDefault();
		el.scrollIntoView({ behavior: 'smooth', block: 'start' });
		if (hash === '#chat') setChatOpen(true);
	});

	// 顶部导航 ScrollSpy（滚动高亮当前区块）
	(function initTopNavScrollSpy() {
		const topNavLinks = document.querySelectorAll('.topbar__nav .nav-link');
		if (!topNavLinks.length) return;
		const sectionMap = Array.from(topNavLinks)
			.map(a => ({ a, hash: a.getAttribute('href') }))
			.filter(x => x.hash && x.hash.startsWith('#'))
			.map(x => ({ a: x.a, el: document.querySelector(x.hash) }))
			.filter(x => x.el);
		if (!sectionMap.length) return;
		const io = new IntersectionObserver((entries) => {
			entries.forEach(en => {
				if (!en.isIntersecting) return;
				const id = '#' + en.target.id;
				sectionMap.forEach(({ a, el }) => a.classList.toggle('is-active', ('#' + el.id) === id));
			});
		}, { root: content || null, threshold: 0.45 });
		sectionMap.forEach(({ el }) => io.observe(el));
	})();

	// PRD目录：高亮当前可视章节
	const tocLinks = document.querySelectorAll('.toc-link');
	if (tocLinks.length) {
		const map = Array.from(tocLinks).map(a => a.getAttribute('href'));
		const io2 = new IntersectionObserver((entries) => {
			entries.forEach(en => {
				if (en.isIntersecting) {
					const id = '#' + en.target.id;
					for (const link of tocLinks) link.classList.toggle('is-active', link.getAttribute('href') === id);
				}
			});
		}, { root: content || null, threshold: 0.3 });
		map.forEach(h => { const sec = document.querySelector(h); if (sec) io2.observe(sec); });
	}

	// 产品文档块：折叠/展开 + 批量控制
	(function enhanceDocBlocks() {
		const product = document.getElementById('product');
		if (!product) return;
		const blocks = product.querySelectorAll('.doc-block');
		if (!blocks.length) return;
		blocks.forEach((blk, idx) => {
			const h3 = blk.querySelector('h3');
			if (!h3) return;
			let body = blk.querySelector('.doc-body');
			if (!body) {
				body = document.createElement('div');
				body.className = 'doc-body';
				const nodes = Array.from(blk.childNodes).filter(n => n !== h3);
				nodes.forEach(n => body.appendChild(n));
				blk.appendChild(body);
			}
			// 计算自然高度供动画使用
			body.style.maxHeight = 'none';
			const h = body.scrollHeight;
			body.style.maxHeight = '';
			blk.style.setProperty('--h', Math.max(220, h) + 'px');
			// 默认前两项展开
			if (idx < 2) blk.classList.add('is-open');
			h3.addEventListener('click', () => {
				blk.classList.toggle('is-open');
			});
		});
		// 目录下方添加 批量展开/收起
		const toc = product.querySelector('.prd-toc');
		if (toc) {
			const actions = document.createElement('div');
			actions.className = 'toc-actions';
			actions.innerHTML = `
				<button class="mini-btn" data-act="open-all">展开全部</button>
				<button class="mini-btn" data-act="close-all">收起全部</button>`;
			toc.appendChild(actions);
			actions.addEventListener('click', (e) => {
				const btn = e.target.closest('button[data-act]');
				if (!btn) return;
				const act = btn.getAttribute('data-act');
				blocks.forEach(b => b.classList.toggle('is-open', act === 'open-all'));
			});
		}
	})();

	function appendUser(text) {
		const el = document.createElement('div');
		el.className = 'message message--user';
		el.innerHTML = `
			<div class="message__avatar">🧑</div>
			<div class="message__content"><pre>${escapeHtml(text)}</pre></div>
		`;
		chat.appendChild(el);
		scrollToBottom();
	}

	function appendAssistantCard(title, content, meta) {
		const el = document.createElement('div');
		el.className = 'message message--assistant';
		el.innerHTML = `
			<div class="message__avatar">🤖</div>
			<div class="message__content" aria-live="polite">
				<div class="message__tools"><button class="message__btn js-copy">复制</button></div>
				<div class="message__title">${escapeHtml(title)}</div>
				${meta ? `<div class="message__meta">${escapeHtml(meta)}</div>` : ''}
				<pre>${escapeHtml(content)}</pre>
				<div class="qa-actions">
					<button class="chip-small js-toggle">展开/收起</button>
					<button class="chip-small js-copy-points">复制要点</button>
					<button class="chip-small js-export">导出</button>
					<button class="chip-small js-like">👍 有用</button>
					<button class="chip-small js-dislike">👎 无用</button>
					<button class="chip-small js-more">更多类似</button>
				</div>
			</div>
		`;
		clearThinking();
		chat.appendChild(el);
		scrollToBottom();
	}

	// 关于我全览：三卡合一可视化（画像 / 能力 / 经历）
	function appendAboutOverview() {
		const group = document.createElement('div');
		group.className = 'viz-group';
		group.innerHTML = `
			<div class="viz-header">
				<span class="viz-header__badge">关于我 · 全览</span>
				<span>画像 / 能力 / 经历</span>
			</div>
			<div class="viz-cards">
				<article class="viz-card">
					<h4 class="viz-title">画像与定位</h4>
					<p class="viz-content">战略操盘 × 资源整合 × 节奏驾控（AI+BI）。把我当作一款“产品”：可插即用，三个月见真章。</p>
					<div class="viz-tags">
						<span class="viz-tag">战略+落地</span>
						<span class="viz-tag">资源整合</span>
						<span class="viz-tag">节奏驾控</span>
					</div>
					<ul>
						<li>优势：会看远、能落地、带得动人</li>
						<li>风格：严肃里带点幽默；只讲结果与证据</li>
					</ul>
				</article>
				<article class="viz-card">
					<h4 class="viz-title">能力与方向</h4>
					<ul>
						<li>Agentic BI / ChatBI / 数据智能</li>
						<li>指标口径库与权限/审计；SQL 协作（安全约束）</li>
						<li>移动端 BI 信息架构与模板沉淀</li>
					</ul>
					<div class="viz-score">
						<div class="viz-score__bar"><i style="width:86%"></i></div>
						<span class="viz-score__label">匹配度 86%</span>
					</div>
					<div class="viz-kpis">
						<div class="viz-kpi"><div class="v">3周</div><div class="l">出Demo</div></div>
						<div class="viz-kpi"><div class="v">90天</div><div class="l">最小闭环</div></div>
						<div class="viz-kpi"><div class="v">3个</div><div class="l">行业模板</div></div>
					</div>
				</article>
				<article class="viz-card">
					<h4 class="viz-title">经历摘要</h4>
					<ol>
						<li>2025—至今｜AI 产品经理（AI+BI，兼测试）</li>
						<li>2024｜AIGC 实习生；创意内容经理助理</li>
						<li>军旅：武警天津总队 新闻报道员（优秀士兵）</li>
					</ol>
				</article>
			</div>
		`;
		chat.appendChild(group);
		scrollToBottom();
	}

	// 项目全览：标签 + KPI + 列表
	function appendProjectsOverview() {
		const group = document.createElement('div');
		group.className = 'viz-group';
		group.innerHTML = `
			<div class="viz-header">
				<span class="viz-header__badge">项目 · 全览</span>
				<span>代表项目 / 能力聚焦 / 可交付</span>
			</div>
			<div class="viz-cards">
				<article class="viz-card">
					<h4 class="viz-title">代表项目</h4>
					<ul>
						<li>ChatBI 移动端优化（进行中）</li>
						<li>雅戈尔 BI 移动端首页（模板）</li>
						<li>Agentic BI Demo（端到端）</li>
					</ul>
					<div class="viz-tags">
						<span class="viz-tag">ChatBI</span>
						<span class="viz-tag">移动端</span>
						<span class="viz-tag">RAG/函数</span>
					</div>
				</article>
				<article class="viz-card">
					<h4 class="viz-title">能力聚焦</h4>
					<ul>
						<li>自然语言→SQL 安全协作</li>
						<li>指标口径库与权限/审计</li>
						<li>移动端信息架构与组件库</li>
					</ul>
					<div class="viz-kpis">
						<div class="viz-kpi"><div class="v">2</div><div class="l">行业模板</div></div>
						<div class="viz-kpi"><div class="v">1</div><div class="l">端到端Demo</div></div>
						<div class="viz-kpi"><div class="v">1</div><div class="l">进行中</div></div>
					</div>
				</article>
				<article class="viz-card">
					<h4 class="viz-title">可交付</h4>
					<ul>
						<li>一页纸案例 / Demo 视频</li>
						<li>口径库样例（含审计）</li>
						<li>移动端首页模板（橙色主题）</li>
					</ul>
					<div class="viz-tags">
						<span class="viz-tag">Demo</span>
						<span class="viz-tag">模板</span>
						<span class="viz-tag">口径库</span>
					</div>
				</article>
			</div>
		`;
		chat.appendChild(group);
		scrollToBottom();
	}

	// 经历全览：标签 + KPI + 摘要
	function appendExperienceOverview() {
		const group = document.createElement('div');
		group.className = 'viz-group';
		group.innerHTML = `
			<div class="viz-header">
				<span class="viz-header__badge">经历 · 全览</span>
				<span>履历 / 标签 / 能力域</span>
			</div>
			<div class="viz-cards">
				<article class="viz-card">
					<h4 class="viz-title">履历概览</h4>
					<ol>
						<li>2025—至今｜AI 产品经理（AI+BI）</li>
						<li>2024｜AIGC 实习生；创意内容经理助理</li>
						<li>2019—2021｜武警天津总队 新闻报道员</li>
					</ol>
				</article>
				<article class="viz-card">
					<h4 class="viz-title">角色标签</h4>
					<div class="viz-tags">
						<span class="viz-tag">AI产品经理</span>
						<span class="viz-tag">AIGC</span>
						<span class="viz-tag">军旅背景</span>
					</div>
					<div class="viz-kpis">
						<div class="viz-kpi"><div class="v">1</div><div class="l">正职</div></div>
						<div class="viz-kpi"><div class="v">2</div><div class="l">实习</div></div>
						<div class="viz-kpi"><div class="v">1</div><div class="l">军旅</div></div>
					</div>
				</article>
				<article class="viz-card">
					<h4 class="viz-title">能力域</h4>
					<ul>
						<li>AI×BI / 数据智能 / 对话式分析</li>
						<li>指标口径 / 权限审计 / 安全协作</li>
						<li>移动端信息架构 / 组件库</li>
					</ul>
				</article>
			</div>
		`;
		chat.appendChild(group);
		scrollToBottom();
	}

	function openModal(title, content, meta, media) {
		// 改为在对话中可视化展示，而非弹窗
		appendAssistantCard('打开：' + (title || '详情'), meta || '', '');
		appendVisualPanel({ title, content, meta, media });
		setChatOpen(true);
		scrollToBottom();
	}

	function appendVisualPanel({ title, content, meta = '', media }) {
		const group = document.createElement('div');
		group.className = 'viz-group';
		const hasMedia = media && media.url;
		const bodyHTML = formatRichContent(content);
		group.innerHTML = `
			<div class="viz-cards">
				<article class="viz-card viz-card--detail">
					<h4 class="viz-title">${escapeHtml(title)}</h4>
					${meta ? `<div class="viz-meta">${escapeHtml(meta)}</div>` : ''}
					${hasMedia ? `<div class="viz-media"><img src="${escapeHtml(media.url)}" alt="${escapeHtml(title)}"/></div>` : ''}
					<div class="viz-content">${bodyHTML}</div>
				</article>
			</div>`;
		chat.appendChild(group);
		clearThinking();
	}

	function formatRichContent(text) {
		if (!text) return '';
		const lines = (text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
		if (lines.length === 0) return '';
		const isOrdered = lines.filter(l => /^\d+[).、．\.]+\s+/.test(l)).length >= 2;
		const isUnordered = !isOrdered && lines.filter(l => /^[-•·]\s+/.test(l)).length >= 2;
		if (isOrdered) {
			const items = lines.map(l => l.replace(/^\d+[).、．\.]+\s+/, ''))
				.map(escapeHtml)
				.map(t => `<li>${t}</li>`)
				.join('');
			return `<ol>${items}</ol>`;
		}
		if (isUnordered) {
			const items = lines.map(l => l.replace(/^[-•·]\s+/, ''))
				.map(escapeHtml)
				.map(t => `<li>${t}</li>`)
				.join('');
			return `<ul>${items}</ul>`;
		}
		return lines.map(escapeHtml).map(p => `<p>${p}</p>`).join('');
	}

	modalBackdrop.addEventListener('click', () => modal.classList.remove('open'));
	modalClose.addEventListener('click', () => modal.classList.remove('open'));

	// Testimonials 简易左右滚动
	const tsScroll = document.getElementById('tsScroll');
	if (tsScroll) {
		const prev = document.querySelector('.ts-prev');
		const next = document.querySelector('.ts-next');
		prev?.addEventListener('click', () => tsScroll.scrollBy({ left: -360, behavior: 'smooth' }));
		next?.addEventListener('click', () => tsScroll.scrollBy({ left: 360, behavior: 'smooth' }));

		// 拖拽滑动（Desktop）
		let isDown = false, startX = 0, startLeft = 0;
		tsScroll.addEventListener('mousedown', (e) => { isDown = true; startX = e.clientX; startLeft = tsScroll.scrollLeft; tsScroll.classList.add('dragging'); });
		tsScroll.addEventListener('mouseleave', () => { isDown = false; tsScroll.classList.remove('dragging'); });
		tsScroll.addEventListener('mouseup', () => { isDown = false; tsScroll.classList.remove('dragging'); });
		tsScroll.addEventListener('mousemove', (e) => {
			if (!isDown) return;
			e.preventDefault();
			const dx = e.clientX - startX;
			tsScroll.scrollLeft = startLeft - dx;
		});

		// 电影感：滚动时让中间卡片更聚焦（缩放/上浮/透明渐变）
		const updateFocus = () => {
			const rect = tsScroll.getBoundingClientRect();
			const center = rect.left + rect.width / 2;
			tsScroll.querySelectorAll('.ts-card').forEach(card => {
				const r = card.getBoundingClientRect();
				const c = r.left + r.width / 2;
				const dist = Math.abs(center - c);
				const t = Math.min(1, dist / (rect.width / 2));
				const scale = 1 + (1 - t) * 0.04; // 中心放大 4%
				const dy = -(1 - t) * 8; // 轻微上浮
				const alpha = 0.72 + (1 - t) * 0.28; // 中心更实
				card.style.setProperty('--scale', scale.toFixed(3));
				card.style.setProperty('--dy', dy.toFixed(2) + 'px');
				card.style.setProperty('--alpha', alpha.toFixed(3));
			});
		};
		updateFocus();
		tsScroll.addEventListener('scroll', () => requestAnimationFrame(updateFocus), { passive: true });
	}

	function scrollToBottom() {
		chat.scrollTop = chat.scrollHeight;
	}

	function showThinking() {
		const el = document.createElement('div');
		el.className = 'message message--assistant js-thinking';
		el.innerHTML = `
			<div class="message__avatar">🤖</div>
			<div class="message__content">
				<div class="skeleton-card">
					<div class="sk-line lg"></div>
					<div class="sk-line"></div>
					<div class="sk-line"></div>
					<div class="sk-line sm"></div>
				</div>
			</div>
		`;
		chat.appendChild(el);
		scrollToBottom();
	}

	function clearThinking() {
		document.querySelectorAll('.js-thinking').forEach(n => n.remove());
	}

	function searchAndRespond(q) {
		const qq = q.trim();
		// 关键词/意图识别：关于我全览 / 项目全览 / 经历全览
		if (/关于我全览|about\s*overview|关于我|自我介绍/.test(qq)) {
			appendAssistantCard('打开：关于我全览', '', '');
			appendAboutOverview();
			return;
		}
		if (/项目全览|projects\s*overview|项目|代表项目/.test(qq)) {
			appendAssistantCard('打开：项目 · 全览', '', '');
			appendProjectsOverview();
			return;
		}
		if (/经历全览|experience\s*overview|经历|履历/.test(qq)) {
			appendAssistantCard('打开：经历 · 全览', '', '');
			appendExperienceOverview();
			return;
		}
		const results = rank(knowledge, qq).slice(0, 3);
		if (results.length === 0) {
			appendAssistantCard('未找到结果', `没有检索到与“${q}”相关的内容。可尝试：工作经历 / 项目 / Agentic BI / 移动端BI / 指标口径 / 30-60-90 / 联系方式。`);
			return;
		}

		// 单结果或极高分：弹窗直接打开
		if (results.length === 1 || results[0].score >= 22) {
			openModal(results[0].title, results[0].content, results[0].meta || '');
			return;
		}

		// 多结果：以“AI 可视化问答”形式呈现
		appendAssistantVizGroup(q, results);
	}

	// 复制按钮
	document.addEventListener('click', (e) => {
		const btn = e.target.closest('.js-copy');
		if (!btn) return;
		const pre = btn.closest('.message__content')?.querySelector('pre');
		if (!pre) return;
		navigator.clipboard?.writeText(pre.textContent || '').then(() => {
			btn.textContent = '已复制';
			setTimeout(() => (btn.textContent = '复制'), 1200);
		});
	});

	// 回答：展开/收起 + 反馈 + 更多类似 + 复制要点 + 导出
	document.addEventListener('click', (e) => {
		const toggle = e.target.closest('.js-toggle');
		const like = e.target.closest('.js-like');
		const dislike = e.target.closest('.js-dislike');
		const more = e.target.closest('.js-more');
		const exportBtn = e.target.closest('.js-export');
		const copyPoints = e.target.closest('.js-copy-points');
		const vizView = e.target.closest('.js-viz-view');
		const vizCopy = e.target.closest('.js-viz-copy');
		const vizExport = e.target.closest('.js-viz-export');
		if (toggle) {
			const box = toggle.closest('.message__content');
			box.classList.toggle('collapsed');
			return;
		}
		if (like || dislike) {
			const chip = like || dislike;
			chip.classList.add('is-active');
			// 弹出“改进建议”浮层
			const box = chip.closest('.message__content');
			const pop = document.createElement('div');
			pop.className = 'improve-pop';
			pop.innerHTML = `
				<div style="font-weight:700;">改进建议</div>
				<div class="row">
					<button class="chip-small" data-q="更简洁总结">更简洁总结</button>
					<button class="chip-small" data-q="提供KPI指标">提供KPI指标</button>
					<button class="chip-small" data-q="补充落地步骤">补充落地步骤</button>
				</div>
			`;
			box.appendChild(pop);
			setTimeout(() => { chip.classList.remove('is-active'); pop.remove(); }, 2200);
			return;
		}
		if (more) {
			const wrap = more.closest('.message__content');
			const sugg = document.createElement('div');
			sugg.className = 'sugg-chips';
			sugg.innerHTML = `
				<button class="chip-small" data-q="核心卖点 / 雇主为什么选我？">核心卖点</button>
				<button class="chip-small" data-q="入职30/60/90天计划">30/60/90</button>
				<button class="chip-small" data-q="Agentic BI 端到端 Demo 与落地">Agentic BI</button>
			`;
			wrap.appendChild(sugg);
			return;
		}
		if (exportBtn) {
			window.print();
			return;
		}
		if (copyPoints) {
			const box = copyPoints.closest('.message__content');
			const pre = box?.querySelector('pre');
			if (!pre) return;
			const text = pre.textContent || '';
			const lines = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean).slice(0, 5);
			navigator.clipboard?.writeText(lines.join('\n')).then(() => {
				copyPoints.textContent = '已复制要点';
				setTimeout(() => (copyPoints.textContent = '复制要点'), 1200);
			});
			return;
		}
		if (vizView) {
			const group = vizView.closest('.viz-group');
			group.querySelectorAll('.js-viz-view').forEach(b => b.classList.remove('is-active'));
			vizView.classList.add('is-active');
			const view = vizView.getAttribute('data-view');
			group.classList.toggle('is-list', view === 'list');
			return;
		}
		if (vizCopy) {
			const group = vizCopy.closest('.viz-group');
			const text = Array.from(group.querySelectorAll('.viz-card .viz-title, .viz-card .viz-content'))
				.map(n => n.textContent?.trim() || '')
				.filter(Boolean)
				.join('\n');
			navigator.clipboard?.writeText(text).then(() => {
				vizCopy.textContent = '已复制';
				setTimeout(() => (vizCopy.textContent = '复制摘要'), 1200);
			});
			return;
		}
		if (vizExport) {
			window.print();
			return;
		}
	});

	// 回答：展开/收起 + 反馈 + 更多类似
	document.addEventListener('click', (e) => {
		const toggle = e.target.closest('.js-toggle');
		const like = e.target.closest('.js-like');
		const dislike = e.target.closest('.js-dislike');
		const more = e.target.closest('.js-more');
		if (toggle) {
			const box = toggle.closest('.message__content');
			box.classList.toggle('collapsed');
			return;
		}
		if (like || dislike) {
			const chip = like || dislike;
			chip.classList.add('is-active');
			setTimeout(() => chip.classList.remove('is-active'), 800);
			return;
		}
		if (more) {
			const wrap = more.closest('.message__content');
			const sugg = document.createElement('div');
			sugg.className = 'sugg-chips';
			sugg.innerHTML = `
				<button class="chip-small" data-q="核心卖点 / 雇主为什么选我？">核心卖点</button>
				<button class="chip-small" data-q="入职30/60/90天计划">30/60/90</button>
				<button class="chip-small" data-q="Agentic BI 端到端 Demo 与落地">Agentic BI</button>
			`;
			wrap.appendChild(sugg);
		}
	});

	// 建议chips点击即检索
	document.addEventListener('click', (e) => {
		const chip = e.target.closest('.sugg-chips .chip-small');
		if (!chip) return;
		const text = chip.getAttribute('data-q') || '';
		if (!text) return;
		appendUser(text);
		showThinking();
		searchAndRespond(text);
	});

	function rank(items, q) {
		const query = q.toLowerCase();
		return items
			.map((it) => {
				const text = (it.title + ' ' + it.content + ' ' + (it.meta || '')).toLowerCase();
				const score = scoreByHeuristics(text, query);
				return { ...it, score };
			})
			.filter((x) => x.score > 0)
			.sort((a, b) => b.score - a.score);
	}

	function scoreByHeuristics(text, query) {
		let score = 0;
		if (text.includes(query)) score += 10;
		// 简单分词命中
		const words = query.split(/\s+|\/|,|，|；|;|、/).filter(Boolean);
		for (const w of words) if (text.includes(w)) score += 3;
		return score;
	}

	function highlight(content, q) {
		if (!q) return escapeHtml(content);
		const words = q.split(/\s+|\/|,|，|；|;|、/).filter(Boolean).map(escapeRegExp);
		if (words.length === 0) return escapeHtml(content);
		const regex = new RegExp(`(${words.join('|')})`, 'gi');
		return escapeHtml(content).replace(regex, '<mark>$1</mark>');
	}

	function escapeHtml(s) {
		return s
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;');
	}

	function escapeRegExp(s) {
		return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	}

	function appendAssistantVizGroup(query, items) {
		const group = document.createElement('div');
		group.className = 'viz-group';
		group.innerHTML = `
			<div class="viz-header">
				<span class="viz-header__badge">AI 可视化问答</span>
				<span>基于 “${escapeHtml(query)}” 的最佳匹配</span>
				<div class="viz-header__tools">
					<button class="toggle-btn js-viz-view is-active" data-view="cards">卡片</button>
					<button class="toggle-btn js-viz-view" data-view="list">列表</button>
					<button class="toggle-btn js-viz-copy">复制摘要</button>
					<button class="toggle-btn js-viz-export">导出</button>
				</div>
			</div>
			<div class="viz-cards"></div>
		`;
		const wrap = group.querySelector('.viz-cards');
		items.forEach((it, idx) => {
			const card = document.createElement('article');
			card.className = 'viz-card';
			const percent = Math.max(8, Math.min(100, Math.round((it.score / 30) * 100)));
			card.innerHTML = `
				<h4 class="viz-title">${escapeHtml(it.title)}</h4>
				${it.meta ? `<div class="viz-meta">${escapeHtml(it.meta)}</div>` : ''}
				<p class="viz-content">${highlight(it.content, query)}</p>
				<div class="viz-score">
					<div class="viz-score__bar"><i style="width:${percent}%"></i></div>
					<span class="viz-score__label">相关性 ${percent}%</span>
				</div>
			`;
			wrap.appendChild(card);
			card.style.animationDelay = (idx * 40) + 'ms';
		});
		chat.appendChild(group);
		scrollToBottom();
	}

	function buildKnowledgeBase() {
		const kb = [];
		const add = (key, title, content, hint = '', meta = '') => kb.push({ key, title, content, hint, meta });

		add('定位', '一句话定位', '战略操盘型的资源整合者，擅长“用平台、圈子、资本做杠杆，把AI变成军师，把结果钉死”。', '定位 / 杠杆');

		add('名片', '快速名片（One-Pager）',
			`姓名：陈宣任｜男｜2000-05-17（25岁）\n现居：上海市嘉定区（办公：宝山区逸仙路1328号6号楼）\n手机：183-8466-6818\n邮箱：1025048717@qq.com ｜ mm1025048717@gmail.com\n微信：18384666818\n公司：上海易问数据科技有限公司（“亿问”）\n当前职位：AI产品经理（AI+BI方向），兼顾测试工作流\n求职状态：跳槽中（可月内到岗）；目标岗位：AI产品经理（Agent/ChatBI/数据智能）｜AI解决方案/增长（地点：上海）\n政治面貌：共青团员｜民族：汉\n籍贯：四川省乐山市市中区`
		, '联系方式 / 求职');

		add('跳槽目标', '跳槽目标与关键词',
			`目标岗位：AI产品经理（Agent/ChatBI/数据智能）、AI解决方案/增长（B2B→C端）\n行业优先：企业服务SaaS｜数据智能｜零售/消费｜工业数字化\n投递关键词：Agentic BI，DataAgent，ChatBI，RAG，函数调用，指标口径库，权限/审计，SSO，UAT→生产发布流程，移动端BI，对话式分析，数据可视化，n8n/Dify/Coze 编排，SDK集成\n到岗时间：月内｜城市：上海｜薪资：面议`
		, '岗位 / 关键词');

		add('教育军旅', '教育背景 & 军旅经历',
			`四川师范大学｜影视与传媒学院 网络与新媒体（本科）\n武警天津总队（2019.09—2021.09）：副班长、新闻报道员\n荣誉：“四有优秀士兵”、嘉奖、军事训练之星`
		, '教育 / 军旅');

		add('工作经历', '工作经历（倒序）',
			`上海易问数据科技有限公司（Akool/亿问）｜AI产品经理（兼测试流程 Owner）（2025.01—至今）\n负责亿问 ChatBI 等 AI+BI 产品规划、落地；Mac-Chrome/Safari测试。\n\nFANSAI｜AIGC实习生（2024.11—2024.12）\n云阙智能｜AIGC创意内容经理助理（2024.05—2024.11）\n字节跳动 CQC 团队｜AI编辑实习生（POC）（时间未提供）\n美和教育｜新媒体助理（2023.06—2023.09）\n北京多氪信息科技有限公司｜内容运营体验官（2022.04—2022.07）\n新通教育｜运营实习生（2022.01—2022.04）\n武警天津总队｜新闻报道员（2019.09—2021.09)`
		, '简历主干');

		add('项目', '项目经历（节选）',
			`“亿问 ChatBI 移动端优化”项目（进行中）\n- 标杆“超级店铺”；双路径查询（自然语言→SQL 与按钮式菜单）；内嵌口径库与血缘；收藏订阅播报；权限审计；统一组件库与KPI（DAU、D7、查询成功率等）。\n\n雅戈尔BI移动端首页（橙色主题模板）\n- 统一时间筛选；顶部销售区；两区块主内容；Icon 风格；四页一致；一级菜单 2–3 个。\n\nInnofusion 创意融合平台（概念设计+Cursor初版实现）\nAICP智链社区（创始人）/ Soraforge开源社区（联合创始人）\n华商书院AI化升级改造（产品助理）\n南昌文旅局AIGC宣传项目\n网易云音乐人（原创说唱）\n四川省学联公众号运营`
		, '项目 / 模板 / 社区');

		add('证书', '资格证书',
			`全国计算机二级｜英语CET 口语B级｜英语CET｜新媒体管理师四级｜全媒体运营师四级｜普通话二乙（均为长期有效）`
		, '证书');

		add('技能', '能力与技能栈',
			`AI/研发协作：RAG、函数调用、Agentic BI、模型评估、口径库与权限/审计、SDK集成、测试用例与回归。\n工具与工作流：ChatGPT/Claude；Cursor；Coze；Dify / n8n；飞书多维表格；Notion；GA。\nAIGC内容：MJ、SD、Pika、Runway；视频剪辑（PR/达芬奇/AE/剪映）；设计（PS/AI/Canva/Figma）。\n数据/产品：数据分析、指标口径、SQL协作（AI代写与安全约束）、BI看板与移动端信息架构、增长与留存策略（B→C）。`
		, 'AI×BI / 工具 / AIGC / 数据产品');

		add('画像', '个人画像（八字+星盘融合）',
			`定位：战略操盘 × 资源整合 × 节奏驾控\n性格底色：外柔内刚；稳中带野（乙木日主、官杀旺；太阳金牛+上升射手）。\n核心能力：资源调度、联盟合作、表达与框架（丙伤官透+双子群星）。\n行动风格：有计划的冒险；背后棋手型；阶段性爆发（辰戌/巳亥冲）。\n优势：战略+落地双核；人脉可放大；现金流敏感。\n短板：水木偏弱→学习需补；官杀混杂→需明确责权；偶发冲动→服务战略。`
		, '性格 / 能力');

		add('稀缺', '稀缺性与站位',
			`战略格局 × AI认知 双高；商业落地 × 节奏驾控 动态平衡；资源整合 早期成型。\n一句话：会看远、能落地、带得动人——在AI+商业化的人才缺口中无同龄对手。`
		, '优势 / 稀缺');

		add('路线', '战略路线与国家顺序（字符画）',
			`全球打法：你 → [中国·3–5年主战场] → [美国·5年后切入] → [欧洲·长期沉淀]\n圈子偏好：高势能/跨界融合/高净值执行圈；拒绝低门槛流量圈。\n判断法则：能否复利？是否稀缺高位资源？能否贡献独特价值？`
		, '路线 / 圈子');

		add('90天', '近期目标与执行（90天）',
			`- 跑通 Agentic BI 端到端 Demo（口径库/函数调用/SQL/安全）。\n- 首个付费试点：一页纸案例与可复用 SOP。\n- 绑定：1位守业型合伙人 + 2位平台级KOL。`
		, '目标 / Demo / 试点');

		add('306090', '入职30/60/90天计划',
			`30天：梳理业务线与口径；完善权限/审计与SSO清单；修复单闭环；一线试点对话式分析。\n60天：交付Agentic BI最小闭环；上线移动端首页模板并跑通数据；标准化部署文档（UAT→生产）。\n90天：沉淀3个行业模板；建立口径库与变更审计；签下1个对外背书/试点案例。`
		, '30/60/90');

		add('交付', '可交付物清单（面试/入职前）',
			`- Agentic BI Demo（视频+一页纸）\n- 指标口径库样例（含权限/审计）\n- 移动端BI首页模板（橙色主题）\n- SSO/环境切换部署文档模板（UAT/准生产/生产）`
		, '交付');

		add('卖点', '核心卖点 TOP8（雇主视角）',
			`1. 懂AI×BI全链路\n2. 会把AI接进业务主干\n3. 场景化落地强\n4. 懂部署与运维协同\n5. 移动端信息架构经验\n6. 资源整合与节奏驾控\n7. 表达与SOP沉淀\n8. 军旅背景的执行力`
		, '雇主价值');

		add('方法', '方法与原则（产品/项目）',
			`Notion式 7.5分法则：可用性×商业化平衡；乐高式积木+统一上下文；“酿啤酒式”研发。\n吴恩达三个月闭环：场景够深→几天/几千出首版→三个月定生死→融入既有流程。`
		, '方法论');

		add('B2C', 'B端→C端打法（基线）',
			`先占心智，再抢流量；入口变资产；用B端思路防守护城河；战术爆发服务战略。`
		, '打法');

		add('关系', '关系与能量互动（重要他人）',
			`对象（1993，护士）：你冲锋拿地，她稳守现金流与关系网；“主将+副将”。\n母亲（1972-02-23 亥时）：情绪与智慧兜底；“动中有稳，稳中能动”。`
		, '关系');

		add('对比', '同龄对比（摘要）',
			`你 vs 朋友（拼多多策略产品经理）：短期他更稳；中长期你更有上限。综合评分：你86.5；朋友67.1。合盘（你+对象）vs朋友：合盘得分91.0。`
		, '对比');

		add('兴趣', '兴趣与生活',
			`阅读、跑步、健身、吉他、说唱、钢琴、写作。价值观：先固本，再开枝；“财富→兴趣反哺事业→传承”。座右铭：敢让AI重塑世界的人，才有资格引领世界。`
		, '兴趣');

		add('风险', '风险点与对策（大白话）',
			`学习/适应力不足→ 每周复盘+技能补课清单；AI作学习外脑。\n责权不清→ 先签“责权利一页纸”。\n冲动变动→ 任何爆发必须嵌入“战略闭环”。`
		, '风险');

		add('九宫格', '你的商业九宫格（口袋清单）',
			`1. 价值  2. 流量入口  3. 复购留存  4. 成本结构  5. 本质  6. 护城河  7. 差价空间  8. 变现模式  9. 可持续性`
		, '九宫格');

		add('字符画', '经典字符画（长期路线）',
			`战略路线图\n你 → [资源积累期] → [案例爆发期] → [全球杠杆期] → [势能掌控]\n\n利益链打法（简版）\n入口 → 放大器 → 护城河 → 变现 → 保护（监管/关系/标准）\n       ↑———————————  闭环  ————————————↑`
		, '字符画');

		add('合作', '期望合作与价值',
			`对企业：把AI接进业务主干，三个月见真章；从“指标口径-权限-执行”打穿一条线，沉淀为可复用资产。\n对团队：把复杂的AI/BI落到“可演示、可交付、可复利”的方案；统筹节奏与外部资源。`
		, '合作');

		add('获奖', '附录（竞赛/获奖）',
			`2023 华迪杯 中国大学生计算机设计大赛 国家三等奖\n2022 大广赛四川（西藏）赛区 省级三等奖\n2022 “挑战杯”校级二等奖｜互联网+省级铜奖\n网易青春创作营/青媒计划 优秀学员`
		, '获奖');

		add('版本', '版本信息', 'v2025.08.14 · 建议：按“项目/案例/背书”三类持续补齐；新获背书与里程碑优先置顶。', '版本');

		return kb;
	}

	// 光标跟随渐变光晕（桌面端）
	(function initCursorBlob() {
		if (window.matchMedia('(pointer: coarse)').matches) return;
		const blob = document.createElement('i');
		blob.className = 'cursor-blob';
		document.body.appendChild(blob);
		let rafId = 0;
		function onMove(e) {
			if (rafId) cancelAnimationFrame(rafId);
			rafId = requestAnimationFrame(() => {
				const x = e.clientX - 100;
				const y = e.clientY - 100;
				blob.style.transform = `translate3d(${x}px, ${y}px, 0)`;
			});
		}
		window.addEventListener('mousemove', onMove, { passive: true });
	})();

	// 右侧滚动进度条（跟随主内容区滚动）
	(function initScrollProgress() {
		const barWrap = document.createElement('div');
		barWrap.className = 'scrollbar-v';
		const bar = document.createElement('i');
		bar.className = 'scrollbar-v__bar';
		barWrap.appendChild(bar);
		document.body.appendChild(barWrap);
		function update() {
			const root = content || document.documentElement;
			const max = (root.scrollHeight - (root.clientHeight || window.innerHeight));
			const st = (content ? content.scrollTop : (document.documentElement.scrollTop || window.scrollY));
			const p = max > 0 ? (st / max) * 100 : 0;
			bar.style.height = p.toFixed(2) + '%';
		}
		(content || window).addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
		window.addEventListener('resize', () => requestAnimationFrame(update));
		update();
	})();

	// 返回顶部按钮（跟随主内容滚动显示）
	(function initBackTop() {
		const btn = document.createElement('button');
		btn.className = 'backtop';
		btn.setAttribute('aria-label', '返回顶部');
		btn.textContent = '↑';
		document.body.appendChild(btn);
		const root = content || document.documentElement;
		function update() {
			const st = content ? content.scrollTop : (document.documentElement.scrollTop || window.scrollY);
			btn.classList.toggle('show', st > 320);
		}
		(content || window).addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
		window.addEventListener('resize', () => requestAnimationFrame(update));
		btn.addEventListener('click', () => {
			if (content) content.scrollTo({ top: 0, behavior: 'smooth' });
			else window.scrollTo({ top: 0, behavior: 'smooth' });
		});
		update();
	})();

	// 通用文本超长自动收起并提供“展开更多”
	(function initAutoClamp() {
		const targets = [
			'.about .card p',
			'.feature__body p',
			'.media-desc'
		];
		const lines = 3;
		const toCheck = document.querySelectorAll(targets.join(','));
		toCheck.forEach(p => {
			if (!(p instanceof HTMLElement)) return;
			const style = window.getComputedStyle(p);
			const lineHeight = parseFloat(style.lineHeight || '20');
			const max = lineHeight * lines + 4;
			const needClamp = p.scrollHeight > max;
			if (!needClamp) return;
			p.classList.add('clamp');
			p.style.setProperty('--lines', String(lines));
			const btn = document.createElement('button');
			btn.className = 'expand-btn';
			btn.textContent = '展开更多';
			btn.addEventListener('click', () => {
				const expanded = p.classList.toggle('is-expanded');
				if (expanded) {
					p.classList.remove('clamp');
					btn.textContent = '收起';
				} else {
					p.classList.add('clamp');
					btn.textContent = '展开更多';
				}
			});
			p.insertAdjacentElement('afterend', btn);
		});
	})();

	// 键盘快捷键：/ 聚焦输入；g h 回首页；g c 到对话
	(function initShortcuts() {
		let awaiting = false;
		let timer = 0;
		window.addEventListener('keydown', (e) => {
			if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
				e.preventDefault();
				setChatOpen(true);
				composerInput?.focus();
				return;
			}
			if (!awaiting && e.key.toLowerCase() === 'g') {
				awaiting = true;
				clearTimeout(timer);
				timer = window.setTimeout(() => (awaiting = false), 600);
				return;
			}
			if (awaiting) {
				const k = e.key.toLowerCase();
				if (k === 'h') {
					e.preventDefault();
					document.querySelector('#home')?.scrollIntoView({ behavior: 'smooth' });
				}
				if (k === 'c') {
					e.preventDefault();
					document.querySelector('#chat')?.scrollIntoView({ behavior: 'smooth' });
					setChatOpen(true);
				}
				awaiting = false;
			}
		}, { passive: false });
	})();

	// Showcase 可视区域动效：自动播放视频 + Ken Burns 图像
	(function initMediaObserver() {
		if (!mediaGrid) return;
		const root = content || null;
		const observer = new IntersectionObserver((entries) => {
			entries.forEach((en) => {
				const card = en.target;
				const cover = card.querySelector('.media-card__cover');
				const vid = cover?.querySelector('video');
				if (en.isIntersecting) {
					card.classList.add('kenburns');
					if (vid) vid.play().catch(()=>{});
				} else {
					card.classList.remove('kenburns');
					if (vid) { vid.pause(); }
				}
			});
		}, { root, threshold: 0.6 });
		mediaGrid.querySelectorAll('.media-card').forEach(c => observer.observe(c));
		// 页面隐藏时暂停视频
		document.addEventListener('visibilitychange', () => {
			if (document.hidden) {
				mediaGrid.querySelectorAll('video').forEach(v => v.pause());
			}
		});
	})();

	// 增强磁吸按钮：指针跟随轻微偏移
	(function initMagnetic() {
		const elems = document.querySelectorAll('.magnetic');
		elems.forEach((el) => {
			let raf = 0;
			function onMove(e) {
				const r = el.getBoundingClientRect();
				const px = (e.clientX - r.left) / r.width - 0.5;
				const py = (e.clientY - r.top) / r.height - 0.5;
				if (raf) cancelAnimationFrame(raf);
				raf = requestAnimationFrame(() => {
					el.style.transform = `translate(${(px*6).toFixed(1)}px, ${(py*4).toFixed(1)}px)`;
				});
			}
			function onLeave() { el.style.transform = ''; }
			el.addEventListener('mousemove', onMove);
			el.addEventListener('mouseleave', onLeave);
		});
	})();
})();


