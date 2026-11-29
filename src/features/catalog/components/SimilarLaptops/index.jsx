import { useTranslation } from 'react-i18next';

import { useGetProductsQuery } from '../../api/catalogApi';
import { useProductCardActions } from '../../hooks/useProductCardActions';
import { getSimilarProducts } from '../../model/similarProducts';
import ProductCard from '../ProductCard';

import styles from './SimilarLaptops.module.css';

export function SimilarLaptops({ currentProduct }) {
  const { t } = useTranslation('catalog');
  const { data } = useGetProductsQuery({});
  const cardProps = useProductCardActions();

  const similar = getSimilarProducts(currentProduct, data?.items ?? [], 4);

  if (similar.length === 0) return null;

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{t('similar.title')}</h2>

      <div className={styles.grid}>
        {similar.map((product) => (
          <ProductCard key={product.id} product={product} {...cardProps(product)} />
        ))}
      </div>
    </section>
  );
}

export default SimilarLaptops;
