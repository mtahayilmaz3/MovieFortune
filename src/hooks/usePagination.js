import { useState, useCallback } from 'react';

const usePagination = (initialPage = 1, initialVisibleRange = { start: 1, end: 5 }) => {
    const [currentPage, setCurrentPage] = useState(initialPage);
    const [visibleRange, setVisibleRange] = useState(initialVisibleRange);

    // Sayfa değiştirme fonksiyonu
    const handlePageChange = useCallback((page) => {
        setCurrentPage(page);
    }, []);

    // Sayfa aralığını ileri taşıma fonksiyonu (5'li gruplar)
    const handleNextGroup = useCallback((totalPages) => {
        const newStart = Math.min(visibleRange.start + 5, totalPages - 4);
        const newEnd = Math.min(newStart + 4, totalPages);
        setVisibleRange({ start: newStart, end: newEnd });
        setCurrentPage(newStart);
    }, [visibleRange.start]);

    // Sayfa aralığını geri taşıma fonksiyonu (5'li gruplar)
    const handlePrevGroup = useCallback(() => {
        const newStart = Math.max(visibleRange.start - 5, 1);
        const newEnd = newStart + 4;
        setVisibleRange({ start: newStart, end: newEnd });
        setCurrentPage(newStart);
    }, [visibleRange.start]);

    // Pagination durumunu sıfırlama fonksiyonu (arama vs. için)
    const resetPagination = useCallback(() => {
        setCurrentPage(1);
        setVisibleRange({ start: 1, end: 5 });
    }, []);

    return {
        currentPage,
        visibleRange,
        handlePageChange,
        handleNextGroup,
        handlePrevGroup,
        resetPagination,
        setCurrentPage,
        setVisibleRange
    };
};

export default usePagination;
