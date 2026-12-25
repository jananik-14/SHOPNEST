import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '../utils/fallbackData';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    api
      .get('/product-categories/')
      .then((res) => setCategories(res.data))
      .catch(() => setCategories(FALLBACK_CATEGORIES));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.append('search', search.trim());
    if (selectedCategory) params.append('category', selectedCategory);
    if (minPrice) params.append('min_price', minPrice);
    if (maxPrice) params.append('max_price', maxPrice);
    if (sort) params.append('sort', sort);

    api
      .get(`/products/?${params.toString()}`)
      .then((res) => {
        if (active) setProducts(res.data);
      })
      .catch(() => {
        if (!active) return;
        let fallback = [...FALLBACK_PRODUCTS];
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          fallback = fallback.filter((p) => p.name.toLowerCase().includes(q) || p.category_name.toLowerCase().includes(q));
        }
        if (selectedCategory) {
          fallback = fallback.filter((p) => String(p.category) === String(selectedCategory));
        }
        setProducts(fallback);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, selectedCategory, minPrice, maxPrice, sort]);

  const handleCategorySelect = (val) => {
    setSelectedCategory(val);
    if (val) {
      setSearchParams({ category: val });
    } else {
      setSearchParams({});
    }
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setSearchParams({});
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">Explore Products</h1>
            <p className="section-subtitle">
              Discover quality products at the best prices.
            </p>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="card" style={{ padding: 18, marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
            <SearchBar value={search} onChange={setSearch} placeholder="Search products by name or keyword..." />

            <input
              type="number"
              className="form-control"
              placeholder="Min ₹"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              style={{ width: 110 }}
              min="0"
            />
            <input
              type="number"
              className="form-control"
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              style={{ width: 110 }}
              min="0"
            />

            <select
              className="form-control"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              style={{ width: 185 }}
              aria-label="Sort products"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>

            <button type="button" onClick={resetFilters} className="btn btn-outline btn-sm">
              Reset
            </button>
          </div>

          <CategoryFilter
            categories={categories}
            selected={selectedCategory}
            onSelect={handleCategorySelect}
            allLabel="All Categories"
          />
        </div>

        {loading ? (
          <LoadingSpinner text="Loading products..." />
        ) : products.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <h3 style={{ marginBottom: 8 }}>No products matched your filters</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Try adjusting your search query, price range, or category selection.
            </p>
            <button onClick={resetFilters} className="btn btn-primary">
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid-products">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
