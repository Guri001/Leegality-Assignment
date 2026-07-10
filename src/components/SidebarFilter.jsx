import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import '../styles/SidebarFilter.css';

function SidebarFilter({ onClose }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [dynamicBrands, setDynamicBrands] = useState([]);
  const [filterError, setFilterError] = useState(null);
  
  const [localCategory, setLocalCategory] = useState(searchParams.get('category') || '');
  const [localBrands, setLocalBrands] = useState(searchParams.get('brand') ? searchParams.get('brand').split(',') : []);
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');

  useEffect(() => {
    setLocalCategory(searchParams.get('category') || '');
    setLocalBrands(searchParams.get('brand') ? searchParams.get('brand').split(',') : []);
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
  }, [searchParams]);

  useEffect(() => {
    fetch('https://dummyjson.com/products/categories')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load categories');
        return res.json();
      })
      .then(data => setCategories(data))
      .catch(err => {
        console.error(err);
        setFilterError('Some filters could not be loaded.');
      });
  }, []);

  useEffect(() => {
    let url = 'https://dummyjson.com/products?limit=0';
    if (localCategory) {
      url = `https://dummyjson.com/products/category/${localCategory}?limit=0`;
    }
    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error('Failed to load brands');
        return res.json();
      })
      .then(data => {
        const uniqueBrands = new Set();
        if (data.products) {
          data.products.forEach(p => {
            if (p.brand) uniqueBrands.add(p.brand);
          });
        }
        setDynamicBrands(Array.from(uniqueBrands).sort());
      })
      .catch(err => {
        console.error(err);
        setFilterError(prev => prev || 'Brands could not be loaded.');
      });
  }, [localCategory]);

  const handleCategoryChange = (e) => {
    setLocalCategory(e.target.value);
    setLocalBrands([]);
  };

  const handleBrandChange = (brand, isChecked) => {
    let newBrands = [...localBrands];
    if (isChecked) {
      newBrands.push(brand);
    } else {
      newBrands = newBrands.filter(b => b !== brand);
    }
    setLocalBrands(newBrands);
  };

  const handleApplyFilters = () => {
    const newParams = new URLSearchParams();
    if (localCategory) newParams.set('category', localCategory);
    if (minPrice) newParams.set('minPrice', minPrice);
    if (maxPrice) newParams.set('maxPrice', maxPrice);
    if (localBrands.length > 0) newParams.set('brand', localBrands.join(','));
    
    if(newParams.toString() !== searchParams.toString()) {
        newParams.set('page', '1');
    } else {
        const currentPage = searchParams.get('page');
        if (currentPage) newParams.set('page', currentPage);
    }

    setSearchParams(newParams);
    if (onClose) onClose();
  };

  const handleClearFilters = () => {
    setLocalCategory('');
    setLocalBrands([]);
    setMinPrice('');
    setMaxPrice('');
    setSearchParams(new URLSearchParams());
  };

  const hasActiveFilters = localCategory !== '' || minPrice !== '' || maxPrice !== '' || localBrands.length > 0;

  return (
    <div className="sidebar-filter">
      <div className="sidebar-filter-content">
        <div className="sidebar-header">
          <h3 style={{ margin: 0 }}>Filters</h3>
          <button className="close-drawer-btn" onClick={() => { if(onClose) onClose(); }} aria-label="Close filters">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {filterError && (
          <div style={{ color: 'var(--text-secondary)', padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem', backgroundColor: 'var(--bg-secondary)' }}>
            ⚠️ {filterError}
          </div>
        )}
        
        <div className="filter-section">
          <h4>Category</h4>
          <div className="radio-group">
            <label>
              <input 
                type="radio" 
                name="category" 
                value="" 
                checked={localCategory === ''} 
                onChange={handleCategoryChange} 
              />
              All Categories
            </label>
            {categories.map((cat, idx) => {
              const catSlug = typeof cat === 'object' ? cat.slug : cat;
              const catName = typeof cat === 'object' ? cat.name : cat;
              return (
                <label key={idx}>
                  <input 
                    type="radio" 
                    name="category" 
                    value={catSlug} 
                    checked={localCategory === catSlug} 
                    onChange={handleCategoryChange} 
                  />
                  {catName}
                </label>
              );
            })}
          </div>
        </div>

        <div className="filter-section">
          <h4>Price Range</h4>
          <div className="price-inputs">
            <input 
              type="number" 
              placeholder="Min" 
              value={minPrice} 
              onChange={(e) => setMinPrice(e.target.value)} 
            />
            <input 
              type="number" 
              placeholder="Max" 
              value={maxPrice} 
              onChange={(e) => setMaxPrice(e.target.value)} 
            />
          </div>
        </div>

        {dynamicBrands.length > 0 && (
          <div className="filter-section">
            <h4>Brands</h4>
            <div className="checkbox-group">
              {dynamicBrands.map(brand => (
                <label key={brand}>
                  <input 
                    type="checkbox" 
                    checked={localBrands.includes(brand)}
                    onChange={(e) => handleBrandChange(brand, e.target.checked)}
                  /> 
                  {brand}
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="sidebar-footer">
        {hasActiveFilters && (
          <button 
            className="clear-btn-outline" 
            onClick={handleClearFilters}
          >
            Clear All
          </button>
        )}
        <button 
          className="btn-primary apply-btn" 
          onClick={handleApplyFilters}
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
}

export default SidebarFilter;
