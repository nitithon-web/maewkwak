/* หน้ารอโหลด "ร้านแมวกวัก" แทนหน้าโหลดธรรมดา (หลัง mkcat.js) */
(function () { var l = document.querySelector('#app .ld'); if (l && window.MKCat) l.outerHTML = '<div class="mkc-wrap shopw">' + (MKCat.shop ? MKCat.shop('wave', { k: 'a' }) : MKCat.html('wave')) + '</div>'; })();
