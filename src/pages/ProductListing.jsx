import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import SidebarFilter from '../components/SidebarFilter';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import '../styles/ProductListing.css';

function ProductListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const category = searchParams.get('category') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const brandParam = searchParams.get('brand') || '';
  const brands = brandParam ? brandParam.split(',') : [];
  
  const limit = 12; 
  const currentPage = parseInt(searchParams.get('page')) || 1;

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        let url = 'https://dummyjson.com/products?limit=0';
        if (category) {
          url = `https://dummyjson.com/products/category/${category}?limit=0`;
        }
        
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }
        const data = await response.json();
        
        setAllProducts(data.products);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category]);

  const filteredProducts = useMemo(() => {
    return allProducts.filter(product => {
      const price = product.price;
      if (minPrice && price < parseFloat(minPrice)) return false;
      if (maxPrice && price > parseFloat(maxPrice)) return false;
      
      if (brands.length > 0 && product.brand) {
         if (!brands.includes(product.brand)) return false;
      }
      
      return true;
    });
  }, [allProducts, minPrice, maxPrice, brands]);

  const availableBrands = useMemo(() => {
    const uniqueBrands = new Set();
    allProducts.forEach(p => {
      if (p.brand) uniqueBrands.add(p.brand);
    });
    return Array.from(uniqueBrands).sort();
  }, [allProducts]);

  const totalProducts = filteredProducts.length;
  const totalPages = Math.ceil(totalProducts / limit);
  const validPage = Math.max(1, Math.min(currentPage, totalPages || 1));
  
  const currentProducts = useMemo(() => {
    const skip = (validPage - 1) * limit;
    return filteredProducts.slice(skip, skip + limit);
  }, [filteredProducts, validPage, limit]);

  const handlePageChange = (newPage) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', newPage);
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [showMobileFilters, setShowMobileFilters] = useState(false);

  return (
    <div className="product-listing-page">
      <div className="mobile-filter-toggle">
        <button className="mobile-filter-btn" onClick={() => setShowMobileFilters(true)}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" y1="21" x2="4" y2="14"></line>
            <line x1="4" y1="10" x2="4" y2="3"></line>
            <line x1="12" y1="21" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12" y2="3"></line>
            <line x1="20" y1="21" x2="20" y2="16"></line>
            <line x1="20" y1="12" x2="20" y2="3"></line>
            <line x1="1" y1="14" x2="7" y2="14"></line>
            <line x1="9" y1="8" x2="15" y2="8"></line>
            <line x1="17" y1="16" x2="23" y2="16"></line>
          </svg>
          Filter
        </button>
      </div>

      {showMobileFilters && (
        <div className="mobile-drawer-backdrop" onClick={() => setShowMobileFilters(false)}></div>
      )}

      <aside className={`sidebar-container ${showMobileFilters ? 'open' : ''}`}>
        <SidebarFilter onClose={() => setShowMobileFilters(false)} />
      </aside>
      <section className="grid-container">
        
        {loading && (
          <div className="status-message">
            <div className="loader"></div>
            <p>Loading premium products...</p>
          </div>
        )}
        
        {error && (
          <div className="status-message error">
            <p>Oops! {error}</p>
          </div>
        )}

        {!loading && !error && currentProducts.length === 0 && (
          <div className="status-message">
            <p>No products match your selected filters.</p>
          </div>
        )}

        {!loading && !error && currentProducts.length > 0 && (
          <>
            <div className="product-grid">
              {currentProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            
            <Pagination 
              currentPage={validPage} 
              totalPages={totalPages} 
              onPageChange={handlePageChange} 
            />
          </>
        )}

      </section>
    </div>
  );
}

export default ProductListing;
