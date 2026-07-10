(function() {
    "use strict";

    // ---------- STATE ----------
    let books = [];
    let editingId = null;          // null → add mode, else edit mode
    let nextId = 1;

    // DOM references
    const tbody = document.getElementById('bookTableBody');
    const totalSpan = document.getElementById('totalBooks');
    const availableSpan = document.getElementById('availableBooks');
    const searchInput = document.getElementById('searchInput');

    const modal = document.getElementById('bookModal');
    const modalTitle = document.getElementById('modalTitle');
    const bookForm = document.getElementById('bookForm');
    const titleInput = document.getElementById('bookTitle');
    const authorInput = document.getElementById('bookAuthor');
    const isbnInput = document.getElementById('bookIsbn');
    const statusSelect = document.getElementById('bookStatus');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const openAddBtn = document.getElementById('openAddModalBtn');
    const resetBtn = document.getElementById('resetLibraryBtn');

    // ---------- INITIAL DATA (impressive collection) ----------
    const defaultBooks = [
        { id: 1, title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', status: 'Available' },
        { id: 2, title: 'The Pragmatic Programmer', author: 'Andrew Hunt', isbn: '978-0201616224', status: 'Available' },
        { id: 3, title: 'Design Patterns', author: 'Erich Gamma', isbn: '978-0201633610', status: 'Borrowed' },
        { id: 4, title: 'Introduction to Algorithms', author: 'Cormen, Leiserson', isbn: '978-0262033848', status: 'Available' },
        { id: 5, title: 'Computer Networks', author: 'A. Tanenbaum', isbn: '978-0132126953', status: 'Borrowed' },
    ];

    // ---------- HELPERS ----------
    function updateStats() {
        const total = books.length;
        const available = books.filter(b => b.status === 'Available').length;
        totalSpan.textContent = total;
        availableSpan.textContent = available;
    }

    // render table based on filter
    function renderBooks(filterText = '') {
        const filtered = books.filter(book => {
            const search = filterText.toLowerCase().trim();
            if (!search) return true;
            return book.title.toLowerCase().includes(search) ||
                   book.author.toLowerCase().includes(search) ||
                   book.isbn.toLowerCase().includes(search);
        });

        if (filtered.length === 0) {
            tbody.innerHTML = `<tr class="empty-row"><td colspan="5"><i class="fas fa-book-open" style="opacity:0.5; margin-right: 10px;"></i> No books found. Add one!</td></tr>`;
        } else {
            let rows = '';
            filtered.forEach(book => {
                const statusClass = book.status === 'Available' ? 'status-available' : 'status-borrowed';
                rows += `
                    <tr>
                        <td><strong>${escapeHtml(book.title)}</strong></td>
                        <td>${escapeHtml(book.author)}</td>
                        <td>${escapeHtml(book.isbn)}</td>
                        <td><span class="book-status ${statusClass}">${book.status}</span></td>
                        <td style="text-align: right;" class="action-icons">
                            <i class="fas fa-pencil" data-id="${book.id}" data-action="edit" title="Edit"></i>
                            <i class="fas fa-trash-can" data-id="${book.id}" data-action="delete" title="Delete"></i>
                        </td>
                    </tr>
                `;
            });
            tbody.innerHTML = rows;
        }
        updateStats();
    }

    // simple escape
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ---------- CRUD ----------
    function addBook(title, author, isbn, status) {
        const newBook = {
            id: nextId++,
            title: title.trim(),
            author: author.trim(),
            isbn: isbn.trim(),
            status: status
        };
        books.push(newBook);
        renderBooks(searchInput.value);
    }

    function updateBook(id, title, author, isbn, status) {
        const index = books.findIndex(b => b.id === id);
        if (index !== -1) {
            books[index] = { id, title: title.trim(), author: author.trim(), isbn: isbn.trim(), status };
            renderBooks(searchInput.value);
        }
    }

    function deleteBook(id) {
        books = books.filter(b => b.id !== id);
        renderBooks(searchInput.value);
    }

    function resetLibrary() {
        books = defaultBooks.map(b => ({ ...b }));
        nextId = Math.max(...books.map(b => b.id), 0) + 1;
        renderBooks('');
        searchInput.value = '';
    }

    // ---------- MODAL LOGIC ----------
    function openModal(mode, bookData = null) {
        modal.classList.add('active');
        if (mode === 'add') {
            modalTitle.innerHTML = '<i class="fas fa-plus-circle"></i> Add New Book';
            bookForm.reset();
            statusSelect.value = 'Available';
            editingId = null;
        } else if (mode === 'edit' && bookData) {
            modalTitle.innerHTML = '<i class="fas fa-pencil"></i> Edit Book';
            titleInput.value = bookData.title;
            authorInput.value = bookData.author;
            isbnInput.value = bookData.isbn;
            statusSelect.value = bookData.status;
            editingId = bookData.id;
        }
    }

    function closeModal() {
        modal.classList.remove('active');
        editingId = null;
        bookForm.reset();
    }

    // handle form submit
    function handleFormSubmit(e) {
        e.preventDefault();
        const title = titleInput.value.trim();
        const author = authorInput.value.trim();
        const isbn = isbnInput.value.trim();
        const status = statusSelect.value;

        if (!title || !author || !isbn) {
            alert('Please fill all required fields (Title, Author, ISBN).');
            return;
        }

        if (editingId === null) {
            // add
            addBook(title, author, isbn, status);
        } else {
            // edit
            updateBook(editingId, title, author, isbn, status);
        }
        closeModal();
    }

    // ---------- EVENT DELEGATION (actions) ----------
    function handleTableAction(e) {
        const target = e.target.closest('i');
        if (!target) return;
        const action = target.dataset.action;
        const id = parseInt(target.dataset.id, 10);

        if (action === 'delete') {
            if (confirm('Are you sure you want to delete this book?')) {
                deleteBook(id);
            }
        } else if (action === 'edit') {
            const book = books.find(b => b.id === id);
            if (book) openModal('edit', book);
        }
    }

    // ---------- INIT & EVENT BINDING ----------
    function init() {
        resetLibrary(); // loads default books

        // search
        searchInput.addEventListener('input', (e) => {
            renderBooks(e.target.value);
        });

        // modal open/close
        openAddBtn.addEventListener('click', () => openModal('add'));
        closeModalBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        // form submit
        bookForm.addEventListener('submit', handleFormSubmit);

        // reset
        resetBtn.addEventListener('click', resetLibrary);

        // table action listener
        tbody.addEventListener('click', handleTableAction);

        // close modal on Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
        });
    }

    // start
    init();
})();