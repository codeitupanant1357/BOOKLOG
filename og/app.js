class BookLog {
    constructor() {
        this.books = [];
        this.currentBookId = null;
        this.currentView = 'grid';
        this.currentSection = 'dashboard';
        this.currentRating = 0;
        
        
        this.genres = ["Fiction", "Non-Fiction", "Science Fiction", "Fantasy", "Romance", "Mystery", "Thriller", "Historical Fiction", "Biography", "Self-Help", "Horror", "Young Adult", "Poetry", "Drama", "Comedy"];
        this.statuses = ["Want to Read", "Currently Reading", "Completed", "DNF (Did Not Finish)"];
        
        this.init();
    }
    
    init() {
        this.books = [];
        this.populateGenreOptions();
        this.setupEventListeners();
        this.showSection('dashboard');
        this.updateDashboard();
        this.renderBooks();
    }
    
    setupEventListeners() {
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const section = btn.getAttribute('data-section');
                this.showSection(section);
            });
        });
        
        const addBookBtn = document.getElementById('add-book-btn');
        if (addBookBtn) {
            addBookBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.openBookModal();
            });
        }
        
        const viewButtons = document.querySelectorAll('.view-btn');
        viewButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const view = btn.getAttribute('data-view');
                this.setView(view);
            });
        });
        
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.renderBooks();
            });
        }
        
        const statusFilter = document.getElementById('status-filter');
        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.renderBooks();
            });
        }
        
        const genreFilter = document.getElementById('genre-filter');
        if (genreFilter) {
            genreFilter.addEventListener('change', (e) => {
                this.renderBooks();
            });
        }
        
        const sortFilter = document.getElementById('sort-filter');
        if (sortFilter) {
            sortFilter.addEventListener('change', (e) => {
                this.renderBooks();
            });
        }
        
        const closeModal = document.getElementById('close-modal');
        if (closeModal) {
            closeModal.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeBookModal();
            });
        }
        
        const cancelModal = document.getElementById('cancel-modal');
        if (cancelModal) {
            cancelModal.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeBookModal();
            });
        }
        
        const bookForm = document.getElementById('book-form');
        if (bookForm) {
            bookForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveBook();
            });
        }
        
        const pagesInput = document.getElementById('book-pages');
        const pagesReadInput = document.getElementById('book-pages-read');
        
        if (pagesInput) {
            pagesInput.addEventListener('input', () => {
                this.updateProgressDisplay();
            });
        }
        
        if (pagesReadInput) {
            pagesReadInput.addEventListener('input', () => {
                this.updateProgressDisplay();
            });
        }
        
        const coverInput = document.getElementById('book-cover');
        if (coverInput) {
            coverInput.addEventListener('change', (e) => {
                this.handleCoverUpload(e);
            });
        }
        
        const closeDetailModal = document.getElementById('close-detail-modal');
        if (closeDetailModal) {
            closeDetailModal.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeDetailModal();
            });
        }
        
        const closeDetail = document.getElementById('close-detail');
        if (closeDetail) {
            closeDetail.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeDetailModal();
            });
        }
        
        const editBook = document.getElementById('edit-book');
        if (editBook) {
            editBook.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeDetailModal();
                this.editBook(this.currentBookId);
            });
        }
        
        const ratingStars = document.querySelectorAll('#rating-stars span');
        ratingStars.forEach((star, index) => {
            star.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.setRating(index + 1);
            });
            
            star.addEventListener('mouseenter', () => {
                this.highlightStars(index + 1);
            });
        });
        
        const ratingContainer = document.getElementById('rating-stars');
        if (ratingContainer) {
            ratingContainer.addEventListener('mouseleave', () => {
                this.resetStarHighlights();
            });
        }
        
        const bookModal = document.getElementById('book-modal');
        if (bookModal) {
            bookModal.addEventListener('click', (e) => {
                if (e.target.id === 'book-modal') {
                    this.closeBookModal();
                }
            });
        }
        
        const detailModal = document.getElementById('detail-modal');
        if (detailModal) {
            detailModal.addEventListener('click', (e) => {
                if (e.target.id === 'detail-modal') {
                    this.closeDetailModal();
                }
            });
        }
    }
    
    showSection(section) {
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        const activeBtn = document.querySelector(`[data-section="${section}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
        
        document.querySelectorAll('.section').forEach(sec => {
            sec.classList.remove('active');
        });
        const activeSection = document.getElementById(section);
        if (activeSection) {
            activeSection.classList.add('active');
        }
        
        this.currentSection = section;
        
        if (section === 'dashboard') {
            this.updateDashboard();
        } else if (section === 'library') {
            this.renderBooks();
        } else if (section === 'reviews') {
            this.renderReviews();
        }
    }
    
    updateDashboard() {
        const stats = this.calculateStats();
        
        const totalBooksEl = document.getElementById('total-books');
        const currentlyReadingEl = document.getElementById('currently-reading');
        const completedBooksEl = document.getElementById('completed-books');
        const averageRatingEl = document.getElementById('average-rating');
        
        if (totalBooksEl) totalBooksEl.textContent = stats.totalBooks;
        if (currentlyReadingEl) currentlyReadingEl.textContent = stats.currentlyReading;
        if (completedBooksEl) completedBooksEl.textContent = stats.completedBooks;
        if (averageRatingEl) averageRatingEl.textContent = stats.averageRating;
        
        this.renderRecentActivity();
        this.renderReadingProgress();
    }
    
    calculateStats() {
        const totalBooks = this.books.length;
        const currentlyReading = this.books.filter(book => book.status === 'Currently Reading').length;
        const completedBooks = this.books.filter(book => book.status === 'Completed').length;
        
        const ratedBooks = this.books.filter(book => book.rating > 0);
        const averageRating = ratedBooks.length > 0 
            ? (ratedBooks.reduce((sum, book) => sum + book.rating, 0) / ratedBooks.length).toFixed(1)
            : '0.0';
            
        return {
            totalBooks,
            currentlyReading,
            completedBooks,
            averageRating
        };
    }
    
    renderRecentActivity() {
        const container = document.getElementById('recent-books');
        if (!container) return;
        
        const recentBooks = this.books
            .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded))
            .slice(0, 3);
            
        if (recentBooks.length === 0) {
            container.innerHTML = '<div class="empty-state">No books added yet</div>';
            return;
        }
        
        container.innerHTML = recentBooks.map(book => `
            <div class="recent-book-item">
                <div class="recent-book-cover">
                    ${book.coverImage ? 
                        `<img src="${book.coverImage}" alt="${this.escapeHtml(book.title)}">` : 
                        '📖'
                    }
                </div>
                <div class="recent-book-info">
                    <div class="recent-book-title">${this.escapeHtml(book.title)}</div>
                    <div class="recent-book-author">by ${this.escapeHtml(book.author)}</div>
                </div>
            </div>
        `).join('');
    }
    
    renderReadingProgress() {
        const container = document.getElementById('progress-books');
        if (!container) return;
        
        const progressBooks = this.books
            .filter(book => book.status === 'Currently Reading')
            .slice(0, 3);
            
        if (progressBooks.length === 0) {
            container.innerHTML = '<div class="empty-state">No books in progress</div>';
            return;
        }
        
        container.innerHTML = progressBooks.map(book => `
            <div class="progress-book-item">
                <div class="progress-book-cover">
                    ${book.coverImage ? 
                        `<img src="${book.coverImage}" alt="${this.escapeHtml(book.title)}">` : 
                        '📚'
                    }
                </div>
                <div class="progress-book-info">
                    <div class="progress-book-title">${this.escapeHtml(book.title)}</div>
                    <div class="progress-book-author">${book.progress}% complete</div>
                </div>
            </div>
        `).join('');
    }
    
    renderBooks() {
        const container = document.getElementById('books-container');
        if (!container) return;
        
        const filteredBooks = this.getFilteredBooks();
        
        container.className = this.currentView === 'grid' ? 'books-grid' : 'books-list';
        
        if (filteredBooks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📚</div>
                    <h3>No books found</h3>
                    <p>Try adjusting your filters or add your first book!</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = filteredBooks.map(book => this.createBookCard(book)).join('');
        
        const bookCards = container.querySelectorAll('.book-card');
        bookCards.forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.classList.contains('action-btn')) {
                    e.preventDefault();
                    e.stopPropagation();
                    const bookId = parseInt(card.getAttribute('data-book-id'));
                    this.showBookDetail(bookId);
                }
            });
        });
        
        const editButtons = container.querySelectorAll('.edit-btn');
        editButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const bookId = parseInt(btn.getAttribute('data-book-id'));
                this.editBook(bookId);
            });
        });
        
        const deleteButtons = container.querySelectorAll('.delete-btn');
        deleteButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const bookId = parseInt(btn.getAttribute('data-book-id'));
                this.deleteBook(bookId);
            });
        });
    }
    
    getFilteredBooks() {
        let filtered = [...this.books];
        
        const searchInput = document.getElementById('search-input');
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        if (searchTerm) {
            filtered = filtered.filter(book => 
                book.title.toLowerCase().includes(searchTerm) || 
                book.author.toLowerCase().includes(searchTerm)
            );
        }
        
        const statusFilter = document.getElementById('status-filter');
        const statusValue = statusFilter ? statusFilter.value : '';
        if (statusValue) {
            filtered = filtered.filter(book => book.status === statusValue);
        }
        
        const genreFilter = document.getElementById('genre-filter');
        const genreValue = genreFilter ? genreFilter.value : '';
        if (genreValue) {
            filtered = filtered.filter(book => book.genre === genreValue);
        }
        
        const sortFilter = document.getElementById('sort-filter');
        const sortBy = sortFilter ? sortFilter.value : 'dateAdded';
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'title':
                    return a.title.localeCompare(b.title);
                case 'author':
                    return a.author.localeCompare(b.author);
                case 'rating':
                    return b.rating - a.rating;
                case 'dateAdded':
                default:
                    return new Date(b.dateAdded) - new Date(a.dateAdded);
            }
        });
        
        return filtered;
    }
    
    createBookCard(book) {
        const statusClass = book.status.toLowerCase().replace(/\s+/g, '-').replace(/[()]/g, '');
        const ratingStars = book.rating > 0 ? '★'.repeat(book.rating) + '☆'.repeat(5 - book.rating) : 'Not rated';
        
        return `
            <div class="book-card" data-book-id="${book.id}">
                <div class="book-card-header">
                    <div style="display: flex; align-items: flex-start;">
                        <div class="book-cover">
                            ${book.coverImage ? 
                                `<img src="${book.coverImage}" alt="${this.escapeHtml(book.title)}">` : 
                                '📖'
                            }
                        </div>
                        <div class="book-info">
                            <h3 class="book-title">${this.escapeHtml(book.title)}</h3>
                            <p class="book-author">by ${this.escapeHtml(book.author)}</p>
                            <div class="book-meta">
                                <span class="book-status status-${statusClass}">${book.status}</span>
                                <span class="book-rating">${ratingStars}</span>
                            </div>
                        </div>
                    </div>
                </div>
                ${book.status === 'Currently Reading' || book.progress > 0 ? `
                    <div class="book-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${book.progress}%"></div>
                        </div>
                        <div class="progress-text">${book.progress}% complete</div>
                    </div>
                ` : ''}
                <div class="book-actions">
                    <button class="action-btn edit-btn" data-book-id="${book.id}">Edit</button>
                    <button class="action-btn delete-btn" data-book-id="${book.id}">Delete</button>
                </div>
            </div>
        `;
    }
    
    setView(view) {
        this.currentView = view;
        
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        const activeBtn = document.querySelector(`[data-view="${view}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
        
        this.renderBooks();
    }
    
    openBookModal(book = null) {
        const modal = document.getElementById('book-modal');
        const title = document.getElementById('modal-title');
        
        if (!modal || !title) return;
        
        if (book) {
            title.textContent = 'Edit Book';
            this.populateBookForm(book);
            this.currentBookId = book.id;
        } else {
            title.textContent = 'Add New Book';
            this.clearBookForm();
            this.currentBookId = null;
        }
        
        modal.classList.remove('hidden');
    }
    
    closeBookModal() {
        const modal = document.getElementById('book-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
        this.clearBookForm();
        this.currentBookId = null;
    }
    
    populateBookForm(book) {
        const fields = {
            'book-title': book.title,
            'book-author': book.author,
            'book-genre': book.genre,
            'book-year': book.publicationYear || '',
            'book-status': book.status,
            'book-pages': book.totalPages || '',
            'book-pages-read': book.pagesRead || 0,
            'book-start-date': book.startDate || '',
            'book-finish-date': book.finishDate || '',
            'book-tags': book.tags ? book.tags.join(', ') : '',
            'book-notes': book.notes || ''
        };
        
        Object.entries(fields).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.value = value;
            }
        });
        
        if (book.coverImage) {
            this.showCoverPreview(book.coverImage);
        } else {
            document.getElementById('cover-preview').innerHTML = '';
        }
        
        this.setRating(book.rating);
        
        setTimeout(() => {
            this.updateProgressDisplay();
        }, 100);
    }
    
    clearBookForm() {
        const form = document.getElementById('book-form');
        if (form) {
            form.reset();
        }
        this.setRating(0);
        
        const progressDisplay = document.getElementById('progress-display');
        if (progressDisplay) {
            progressDisplay.remove();
        }
        
        const coverPreview = document.getElementById('cover-preview');
        if (coverPreview) {
            coverPreview.innerHTML = '';
        }
    }
    
    handleCoverUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        if (!file.type.startsWith('image/')) {
            alert('Please select a valid image file.');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) {
            alert('Image size must be less than 5MB.');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            this.showCoverPreview(e.target.result);
        };
        reader.readAsDataURL(file);
    }
    
    showCoverPreview(imageSrc) {
        const previewContainer = document.getElementById('cover-preview');
        previewContainer.innerHTML = `
            <img src="${imageSrc}" alt="Cover Preview">
            <button type="button" class="remove-cover">Remove Cover</button>
        `;
        
        const removeBtn = previewContainer.querySelector('.remove-cover');
        removeBtn.addEventListener('click', () => {
            previewContainer.innerHTML = '';
        });
    }
    
    updateProgressDisplay() {
        const progress = this.calculateProgress();
        const totalPages = parseInt(document.getElementById('book-pages').value) || 0;
        const pagesRead = parseInt(document.getElementById('book-pages-read').value) || 0;
        
        let progressDisplay = document.getElementById('progress-display');
        if (!progressDisplay) {
            progressDisplay = document.createElement('div');
            progressDisplay.id = 'progress-display';
            progressDisplay.style.cssText = 'margin-top: 8px; padding: 8px; background: var(--secondary); border-radius: 6px; font-size: 14px; color: var(--text-secondary);';
            
            const pagesReadInput = document.getElementById('book-pages-read');
            pagesReadInput.parentNode.appendChild(progressDisplay);
        }
        
        if (totalPages > 0) {
            progressDisplay.textContent = `Progress: ${progress}% (${pagesRead} of ${totalPages} pages)`;
        } else {
            progressDisplay.textContent = 'Enter total pages to see progress';
        }
    }
    
    getCoverImageData() {
        const coverPreview = document.getElementById('cover-preview');
        const img = coverPreview.querySelector('img');
        return img ? img.src : null;
    }
    
    calculateProgress() {
        const totalPages = parseInt(document.getElementById('book-pages').value) || 0;
        const pagesRead = parseInt(document.getElementById('book-pages-read').value) || 0;
        
        if (totalPages === 0) return 0;
        
        const progress = Math.round((pagesRead / totalPages) * 100);
        return Math.min(progress, 100);
    }
    
    saveBook() {
        const getValue = (id) => {
            const element = document.getElementById(id);
            return element ? element.value : '';
        };
        
        const formData = {
            title: getValue('book-title').trim(),
            author: getValue('book-author').trim(),
            genre: getValue('book-genre'),
            publicationYear: parseInt(getValue('book-year')) || null,
            status: getValue('book-status'),
            totalPages: parseInt(getValue('book-pages')) || null,
            pagesRead: parseInt(getValue('book-pages-read')) || 0,
            progress: this.calculateProgress(),
            startDate: getValue('book-start-date') || null,
            finishDate: getValue('book-finish-date') || null,
            tags: getValue('book-tags').split(',').map(tag => tag.trim()).filter(tag => tag),
            notes: getValue('book-notes').trim(),
            rating: this.currentRating,
            coverImage: this.getCoverImageData()
        };
        
        if (!formData.title || !formData.author) {
            alert('Title and Author are required fields.');
            return;
        }
        
        if (this.currentBookId) {
            const bookIndex = this.books.findIndex(book => book.id === this.currentBookId);
            if (bookIndex !== -1) {
                this.books[bookIndex] = { ...this.books[bookIndex], ...formData };
            }
        } else {
            const newBook = {
                id: Date.now(),
                dateAdded: new Date().toISOString().split('T')[0],
                ...formData
            };
            this.books.push(newBook);
        }
        
        this.closeBookModal();
        this.renderBooks();
        this.updateDashboard();
    }
    
    editBook(bookId) {
        const book = this.books.find(book => book.id === bookId);
        if (book) {
            this.openBookModal(book);
        }
    }
    
    deleteBook(bookId) {
        if (confirm('Are you sure you want to delete this book?')) {
            this.books = this.books.filter(book => book.id !== bookId);
            this.renderBooks();
            this.updateDashboard();
        }
    }
    
    showBookDetail(bookId) {
        const book = this.books.find(book => book.id === bookId);
        if (!book) return;
        
        this.currentBookId = bookId;
        const modal = document.getElementById('detail-modal');
        const title = document.getElementById('detail-title');
        const content = document.getElementById('detail-content');
        
        if (!modal || !title || !content) return;
        
        title.textContent = book.title;
        
        const ratingStars = book.rating > 0 ? '★'.repeat(book.rating) + '☆'.repeat(5 - book.rating) : 'Not rated';
        const tags = book.tags && book.tags.length > 0 ? book.tags.join(', ') : 'None';
        
        content.innerHTML = `
            <div class="book-detail">
                <div class="detail-row">
                    <strong>Author:</strong> ${this.escapeHtml(book.author)}
                </div>
                <div class="detail-row">
                    <strong>Genre:</strong> ${book.genre || 'Not specified'}
                </div>
                <div class="detail-row">
                    <strong>Publication Year:</strong> ${book.publicationYear || 'Not specified'}
                </div>
                <div class="detail-row">
                    <strong>Status:</strong> <span class="book-status status-${book.status.toLowerCase().replace(/\s+/g, '-').replace(/[()]/g, '')}">${book.status}</span>
                </div>
                <div class="detail-row">
                    <strong>Rating:</strong> <span class="book-rating">${ratingStars}</span>
                </div>
                <div class="detail-row">
                    <strong>Progress:</strong> ${book.progress}% ${book.totalPages ? `(${book.pagesRead || Math.round(book.progress * book.totalPages / 100)} of ${book.totalPages} pages)` : ''}
                </div>
                ${book.startDate ? `<div class="detail-row"><strong>Started:</strong> ${book.startDate}</div>` : ''}
                ${book.finishDate ? `<div class="detail-row"><strong>Finished:</strong> ${book.finishDate}</div>` : ''}
                <div class="detail-row">
                    <strong>Tags:</strong> ${tags}
                </div>
                ${book.notes ? `
                    <div class="detail-row">
                        <strong>Notes & Review:</strong>
                        <div class="book-notes">${this.escapeHtml(book.notes)}</div>
                    </div>
                ` : ''}
            </div>
        `;
        
        modal.classList.remove('hidden');
    }
    
    closeDetailModal() {
        const modal = document.getElementById('detail-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
        this.currentBookId = null;
    }
    
    renderReviews() {
        const container = document.getElementById('reviews-container');
        if (!container) return;
        
        const reviewedBooks = this.books.filter(book => book.notes && book.notes.trim());
        
        if (reviewedBooks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📝</div>
                    <h3>No reviews yet</h3>
                    <p>Start writing reviews for your books to see them here!</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = reviewedBooks.map(book => {
            const ratingStars = book.rating > 0 ? '★'.repeat(book.rating) + '☆'.repeat(5 - book.rating) : 'Not rated';
            return `
                <div class="review-card">
                    <div class="review-header">
                        <div class="review-book-info">
                            <h4>${this.escapeHtml(book.title)}</h4>
                            <div class="review-author">by ${this.escapeHtml(book.author)}</div>
                        </div>
                        <div class="review-rating">${ratingStars}</div>
                    </div>
                    <div class="review-content">${this.escapeHtml(book.notes)}</div>
                </div>
            `;
        }).join('');
    }
    
    populateGenreOptions() {
        const genreSelect = document.getElementById('book-genre');
        const genreFilter = document.getElementById('genre-filter');
        
        this.genres.forEach(genre => {
            if (genreSelect) {
                const option1 = new Option(genre, genre);
                genreSelect.add(option1);
            }
            if (genreFilter) {
                const option2 = new Option(genre, genre);
                genreFilter.add(option2);
            }
        });
    }
    
    setRating(rating) {
        this.currentRating = rating;
        const stars = document.querySelectorAll('#rating-stars span');
        stars.forEach((star, index) => {
            star.classList.toggle('active', index < rating);
        });
    }
    
    highlightStars(rating) {
        const stars = document.querySelectorAll('#rating-stars span');
        stars.forEach((star, index) => {
            star.style.color = index < rating ? 'var(--color-warning)' : '#ddd';
        });
    }
    
    resetStarHighlights() {
        const stars = document.querySelectorAll('#rating-stars span');
        stars.forEach((star, index) => {
            const isActive = star.classList.contains('active');
            star.style.color = isActive ? 'var(--color-warning)' : '#ddd';
        });
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new BookLog();
});