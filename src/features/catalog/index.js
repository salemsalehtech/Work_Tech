export {
  catalogApi,
  useGetProductQuery,
  useGetProductsByIdsQuery,
  useGetProductsQuery,
  useGetReviewsQuery,
} from './api/catalogApi';
export { default as CategoryNav } from './components/CategoryNav';
export { default as ProductCard } from './components/ProductCard';
export { default as ProductFilters } from './components/ProductFilters';
export { default as ProductGallery } from './components/ProductGallery';
export { default as ProductListing } from './components/ProductListing';
export { default as ProductOptions } from './components/ProductOptions';
export { default as ProductSpecsTabs } from './components/ProductSpecsTabs';
export { ProductReviews } from './components/ProductReviews';
export { SimilarLaptops } from './components/SimilarLaptops';
export { findCategory } from './model/categories';
export { useProductCardActions } from './hooks/useProductCardActions';
export { PRODUCT_TAGS, getProductTag } from './model/productTags';
export { formatProductSpecs } from './model/formatSpecs';
export { summarizeReviews, sortReviews } from './model/reviewsSummary';
export { getSimilarProducts } from './model/similarProducts';
