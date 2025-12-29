// ==UserScript==
// @name         Facebook Focus Mode v7.0 (No Sidebars & Ads)
// @namespace    http://tampermonkey.net/
// @version      7.0
// @description  إزالة شاملة للريلز، القصص، الإعلانات، والقوائم الجانبية المشتتة
// @author       You
// @match        https://www.facebook.com/*
// @match        https://web.facebook.com/*
// @match        https://m.facebook.com/*
// @icon         https://www.facebook.com/favicon.ico
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    console.log('Facebook Focus Mode v7.0 - Active & Optimized');

    // 1. CSS قوي وشامل
    const style = document.createElement('style');
    style.textContent = `
        /* ========== إخفاء القصص والريلز (مباشر) ========== */
        [aria-label*="قصص"], [aria-label*="Stories"], [data-pagelet*="Stories"],
        [aria-label*="ريلز"], [aria-label*="Reels"], [data-pagelet*="Reels"],
        [data-pagelet*="VideoReels"], [data-pagelet*="ShortVideo"],
        [aria-label*="مشاهدة الريلز"], [aria-label*="Watch Reels"],
        [aria-label*="ريلز ومقاطع الفيديو القصيرة"],
        [aria-label*="Reels and short videos"],
        a[href*="/reel/"], a[href*="/reels/"],

        /* ========== إخفاء القوائم الجانبية (الإعلانات) ========== */
        /* إخفاء العمود الجانبي بالكامل (Right Rail) الذي يحتوي على الإعلانات */
        [data-pagelet="RightRail"],
        [role="complementary"],

        /* إخفاء الإعلانات (مباشر) */
        [aria-label="مُموَّل"], [aria-label="Sponsored"],
        a[aria-label="مُموَّل"], a[aria-label="Sponsored"],

        /* إخفاء أيقونات الفيديو */
        div[role="toolbar"] a[aria-label="Watch"],
        div[role="toolbar"] a[aria-label="Video"],

        /* إخفاء الحاويات الكبيرة باستخدام :has */
        div[data-pagelet^="FeedUnit"]:has([aria-label*="ريلز"]),
        div[data-pagelet^="FeedUnit"]:has([aria-label*="Reels"]),
        div[data-pagelet^="FeedUnit"]:has(a[href*="/reel/"]),
        div[role="article"]:has([aria-label="مُموَّل"]),
        div[role="article"]:has([aria-label="Sponsored"]),

        /* تنظيف إضافي للقوائم */
        [role="navigation"] a[href*="reels"],
        [role="main"] + div /* يخفي العمود الجانبي في بعض التصميمات */
        {
            display: none !important;
            visibility: hidden !important;
            height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            opacity: 0 !important;
            pointer-events: none !important;
        }

        /* توسيع المحتوى الرئيسي ليملأ الشاشة بعد حذف القوائم */
        div[role="main"] {
            width: 100% !important;
            max-width: 800px !important; /* تحديد العرض لسهولة القراءة */
            margin: 0 auto !important;
        }
    `;
    document.head.appendChild(style);

    // 2. دالة التنظيف العميق (محسنة للأداء)
    function deepClean() {
        // البحث في العناصر المحتملة فقط
        const candidates = document.querySelectorAll('span, div[role="article"], div[data-pagelet], a');

        const keywords = ['Reels', 'ريلز', 'Stories', 'قصص', 'Sponsored', 'مُموَّل', 'Short Videos', 'مقاطع قصيرة'];

        candidates.forEach(el => {
            if (el.offsetParent === null) return;

            const text = el.innerText || el.textContent || '';
            const aria = el.getAttribute('aria-label') || '';

            if (keywords.some(kw => text === kw || aria.includes(kw))) {
                const container = el.closest('[data-pagelet^="FeedUnit"]') ||
                                  el.closest('[role="article"]') ||
                                  el.closest('.x1lliihq');

                if (container) {
                    container.style.display = 'none';
                    container.setAttribute('data-cleaned', 'true');
                } else {
                    el.style.display = 'none';
                }
            }

            // تنظيف خاص للروابط
            if (el.tagName === 'A') {
                const href = el.getAttribute('href') || '';
                if (href.includes('/reel/') || href.includes('/reels/')) {
                    const container = el.closest('div[role="article"]') || el.parentElement;
                    if (container) container.style.display = 'none';
                }
            }
        });
    }

    // 3. التشغيل المستمر
    let timeout;
    const observer = new MutationObserver(() => {
        if (!timeout) {
            timeout = requestAnimationFrame(() => {
                deepClean();
                timeout = null;
            });
        }
    });

    setTimeout(() => {
        deepClean();
        if (document.body) {
            observer.observe(document.body, { childList: true, subtree: true });
        }
    }, 1500);

    setInterval(deepClean, 2000);

    // 4. واجهة المستخدم (UI)
    setTimeout(() => {
        const indicator = document.createElement('div');
        indicator.innerHTML = '🛡️ Focus Mode v7.0';
        indicator.style.cssText = `
            position: fixed; bottom: 10px; right: 10px;
            background: linear-gradient(45deg, #1877F2, #0A5BC4);
            color: white; padding: 8px 15px; border-radius: 20px;
            font-size: 13px; font-weight: bold; z-index: 999999;
            font-family: sans-serif; opacity: 0.9; cursor: pointer;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2); border: 2px solid white;
        `;
        indicator.onclick = () => location.reload();
        document.body.appendChild(indicator);


        cleanBtn.onclick = () => {
            cleanBtn.innerHTML = '🔃 جاري المسح...';
            cleanBtn.style.background = '#f0ad4e';
            deepClean();
            setTimeout(() => {
                cleanBtn.innerHTML = '✅ تم';
                cleanBtn.style.background = '#25D366';
                setTimeout(() => cleanBtn.innerHTML = '🧹 تنظيف إضافي', 1500);
            }, 500);
        };
        document.body.appendChild(cleanBtn);

    }, 3000);

})();
