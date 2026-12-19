import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, PackageX } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton, EmptyState, ErrorState } from '../components/StateFeedback';

export default function ProductListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'newest';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const featured = searchParams.get('featured') || '';
  const newArrival = searchParams.get('newArrival') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);

  const [localSearch, setLocalSearch] = useState(search);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category && category !== 'all') params.set('category', category);
      if (sort) params.set('sort', sort);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (featured) params.set('featured', featured);
      if (newArrival) params.set('newArrival', newArrival);
      params.set('page', page);
      params.set('limit', 12);

      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.products || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, category, sort, minPrice, maxPrice, featured, newArrival, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    next.set('page', '1');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setLocalSearch('');
    setSearchParams({});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', localSearch.trim());
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F3D2E]">
            {featured === 'true'
              ? 'Featured Deals'
              : newArrival === 'true'
              ? 'New Arrivals'
              : 'Shop All Products'}
          </h1>
          <p className="text-sm text-[#64748B]">
            {loading ? 'Loading catalog...' : `${total} product${total === 1 ? '' : 's'} found`}
          </p>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-3">
          <label htmlFor="sort-select" className="text-sm text-[#64748B] font-medium">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="bg-white border border-[#DCE6DF] rounded-lg px-3 py-2 text-sm text-[#1F2937] focus:outline-none focus:border-[#15803D]"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filter Sidebar */}
        <aside className="bg-white rounded-2xl border border-[#DCE6DF] p-5 h-fit space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0F3D2E] flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </h2>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-[#15803D] hover:underline"
            >
              Clear All
            </button>
          </div>

          {/* Search inside filter */}
          <form onSubmit={handleSearchSubmit} className="space-y-2">
            <label className="block text-xs font-semibold text-[#64748B] uppercase">
              Search
            </label>
            <div className="flex items-center border border-[#DCE6DF] rounded-lg overflow-hidden">
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Keyword..."
                className="flex-1 px-3 py-2 text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-[#0F3D2E] text-white"
                aria-label="Filter by search"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Categories */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#64748B] uppercase">
              Category
            </label>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => updateParam('category', 'all')}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                  category === 'all'
                    ? 'bg-[#0F3D2E] text-white font-medium'
                    : 'text-[#1F2937] hover:bg-slate-50'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => updateParam('category', cat.slug)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                    category === cat.slug
                      ? 'bg-[#0F3D2E] text-white font-medium'
                      : 'text-[#1F2937] hover:bg-slate-50'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#64748B] uppercase">
              Price Range (₹)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                placeholder="Min ₹"
                value={minPrice}
                onChange={(e) => updateParam('minPrice', e.target.value)}
                className="w-full border border-[#DCE6DF] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#15803D]"
              />
              <input
                type="number"
                min="0"
                placeholder="Max ₹"
                value={maxPrice}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
                className="w-full border border-[#DCE6DF] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#15803D]"
              />
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchProducts} />
          ) : products.length === 0 ? (
            <EmptyState
              icon={PackageX}
              title="No products match your filters"
              description="Try clearing your search or adjusting the category and price filters."
              action={
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition"
                >
                  Clear Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const p = idx + 1;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          const next = new URLSearchParams(searchParams);
                          next.set('page', String(p));
                          setSearchParams(next);
                        }}
                        className={`w-10 h-10 rounded-lg text-sm font-semibold transition ${
                          page === p
                            ? 'bg-[#15803D] text-white'
                            : 'bg-white border border-[#DCE6DF] text-[#1F2937] hover:bg-slate-50'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
