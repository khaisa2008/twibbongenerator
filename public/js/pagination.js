document.addEventListener('DOMContentLoaded', () => {

    function initPagination({ listSelector, paginationSelector, itemsPerPage }) {
        let items = [];
        let pagination;
        let currentPage = 1;
        let totalPages = 1;

        function loadItems() {
            items = Array.from(
                document.querySelectorAll(`${listSelector} .frame-item`)
            );
            pagination = document.querySelector(paginationSelector);
            totalPages = Math.ceil(items.length / itemsPerPage) || 1;

            if (items.length <= itemsPerPage && pagination) {
                pagination.style.display = 'none';
            } else if (pagination) {
                pagination.style.display = 'flex';
            }
        }

        function showPage(page) {
            if (page < 1 || page > totalPages) return;
            currentPage = page;

            items.forEach((item, index) => {
                const visible =
                    index >= (page - 1) * itemsPerPage &&
                    index < page * itemsPerPage;

                item.style.display = visible ? '' : 'none';
            });

            renderPagination();
        }

        function renderPagination() {
            if (!pagination) return;
            pagination.innerHTML = '';

            // ⬅ PREV
            pagination.appendChild(
                createNavButton(
                    'bi-chevron-left',
                    currentPage === 1,
                    () => showPage(currentPage - 1)
                )
            );

            // PAGE NUMBER
            for (let i = 1; i <= totalPages; i++) {
                const li = document.createElement('li');
                li.className = `page-item ${i === currentPage ? 'active' : ''}`;

                const a = document.createElement('a');
                a.className = 'page-link';
                a.href = '#';
                a.textContent = i;
                a.onclick = e => {
                    e.preventDefault();
                    showPage(i);
                };

                li.appendChild(a);
                pagination.appendChild(li);
            }

            // ➡ NEXT
            pagination.appendChild(
                createNavButton(
                    'bi-chevron-right',
                    currentPage === totalPages,
                    () => showPage(currentPage + 1)
                )
            );
        }

        function createNavButton(icon, disabled, action) {
            const li = document.createElement('li');
            li.className = `page-item ${disabled ? 'disabled' : ''}`;

            const a = document.createElement('a');
            a.className = 'page-link';
            a.href = '#';
            a.innerHTML = `<i class="bi ${icon}"></i>`;
            a.onclick = e => {
                e.preventDefault();
                if (!disabled) action();
            };

            li.appendChild(a);
            return li;
        }

        function refresh(goLast = false) {
            loadItems();

            // ⚠️ JIKA HALAMAN SAAT INI SUDAH TIDAK VALID
            if (currentPage > totalPages) {
                currentPage = totalPages;
            }

            if (goLast) {
                currentPage = totalPages;
            }

            showPage(currentPage);
        }

        // INIT
        loadItems();
        showPage(1);
        document.body.classList.add('pagination-ready');

        return {
            refresh,
            goLast: () => refresh(true)
        };
    }

    // 🔹 DESKTOP
    window.desktopPagination = initPagination({
        listSelector: '#frameList',
        paginationSelector: '#framePaginationDesktop',
        itemsPerPage: 3
    });

    // 🔹 MOBILE
    window.mobilePagination = initPagination({
        listSelector: '#frameListMobile',
        paginationSelector: '#framePaginationMobile',
        itemsPerPage: 4
    });

});
