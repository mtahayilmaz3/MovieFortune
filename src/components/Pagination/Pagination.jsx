import React from 'react';
import './Pagination.css';

const Pagination = ({
    currentPage,
    totalPages,
    visibleRange,
    onPageChange,
    onNextGroup,
    onPrevGroup,
    itemsPerPage = 20,
    totalItems
}) => {
    // Sayfa en üste scroll etme fonksiyonu
    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // Sayfa değiştirme fonksiyonu - scroll ile birlikte
    const handlePageChangeWithScroll = (page) => {
        onPageChange(page);
        scrollToTop();
    };

    // Next group fonksiyonu - scroll ile birlikte
    const handleNextGroupWithScroll = () => {
        onNextGroup();
        scrollToTop();
    };

    // Prev group fonksiyonu - scroll ile birlikte
    const handlePrevGroupWithScroll = () => {
        onPrevGroup();
        scrollToTop();
    };
    // Eğer totalItems varsa ve itemsPerPage'den küçükse pagination gösterme
    if (totalItems && totalItems <= itemsPerPage) {
        return null;
    }

    // Eğer totalPages 1'den küçük veya eşitse pagination gösterme
    if (totalPages <= 1) {
        return null;
    }

    // Sayfa numaralarını oluşturan fonksiyon
    const renderPagination = () => {
        const pages = [];
        for (let i = visibleRange.start; i <= Math.min(visibleRange.end, totalPages); i++) {
            pages.push(
                <li key={i} className={`page-item ${currentPage === i ? '' : ''}`}>
                    <button
                        onClick={() => handlePageChangeWithScroll(i)}
                        className={`page-link ${currentPage === i ? 'custom-active' : ''}`}
                        style={{
                            backgroundColor: currentPage === i ? '#b8860b' : '',
                            borderColor: '#b8860b',
                            color: currentPage === i ? '#fff' : '',
                            cursor: 'pointer',
                            borderRadius: '0.25rem',
                            border: currentPage === i ? '2px solid #b8860b' : '1px solid #b8860b'
                        }}
                    >
                        {i}
                    </button>
                </li>
            );
        }
        return pages;
    };

    return (
        <nav aria-label="Page navigation" className="d-flex justify-content-center my-4">
            <ul className="pagination mb-0 flex-wrap">
                <li className={`page-item ${visibleRange.start === 1 ? 'disabled' : ''}`}>
                    <button
                        onClick={handlePrevGroupWithScroll}
                        disabled={visibleRange.start === 1}
                        className="page-link"
                        aria-label="Previous group"
                        style={{ 
                            cursor: visibleRange.start === 1 ? 'not-allowed' : 'pointer',
                            backgroundColor: visibleRange.start === 1 ? '#f5deb3' : '',
                            color: visibleRange.start === 1 ? '#8b7355' : '',
                            borderColor: visibleRange.start === 1 ? '#deb887' : '#b8860b'
                        }}
                    >
                        <span aria-hidden="true">&laquo;</span> Prev
                    </button>
                </li>
                {renderPagination()}
                <li className={`page-item ${visibleRange.end >= totalPages ? 'disabled' : ''}`}>
                    <button
                        onClick={handleNextGroupWithScroll}
                        disabled={visibleRange.end >= totalPages}
                        className="page-link"
                        aria-label="Next group"
                        style={{ 
                            cursor: visibleRange.end >= totalPages ? 'not-allowed' : 'pointer',
                            backgroundColor: visibleRange.end >= totalPages ? '#f5deb3' : '',
                            color: visibleRange.end >= totalPages ? '#8b7355' : '',
                            borderColor: visibleRange.end >= totalPages ? '#deb887' : '#b8860b'
                        }}
                    >
                        Next <span aria-hidden="true">&raquo;</span>
                    </button>
                </li>
            </ul>
        </nav>
    );
};

export default Pagination;
