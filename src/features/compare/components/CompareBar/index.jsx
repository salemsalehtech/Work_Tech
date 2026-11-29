import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';

import { useGetProductsByIdsQuery } from '@features/catalog';
import { Button, Container, IconButton } from '@shared/components/ui';
import { MAX_COMPARE_ITEMS, PATHS } from '@shared/constants';

import { clearCompare, removeFromCompare, selectCompareIds } from '../../compareSlice';

import styles from './CompareBar.module.css';

function CompareBar() {
  const { t } = useTranslation('catalog');
  const dispatch = useDispatch();
  const ids = useSelector(selectCompareIds);

  const { data: products = [] } = useGetProductsByIdsQuery(ids, {
    skip: ids.length === 0,
  });

  if (ids.length === 0) return null;

  const productMap = new Map(products.map((item) => [item.id, item]));
  const selected = ids.map((id) => productMap.get(id) ?? { id, name: id });
  const canCompare = ids.length >= 2;

  return (
    <aside
      className={styles.bar}
      aria-label={t('compareBar.ariaLabel', { count: ids.length, max: MAX_COMPARE_ITEMS })}
    >
      <Container className={styles.inner}>
        <div className={styles.itemsGroup}>
          <span className={styles.counter}>
            {t('compareBar.label')} <strong className={styles.counterValue}>{ids.length}</strong> /{' '}
            {MAX_COMPARE_ITEMS}
          </span>

          <div className={styles.chips}>
            {selected.map((product) => (
              <div key={product.id} className={styles.chip}>
                <span className={styles.name}>
                  <bdi>{product.name}</bdi>
                </span>
                <IconButton
                  icon="close"
                  size="sm"
                  className={styles.removeBtn}
                  label={t('compareBar.removeItem', { name: product.name })}
                  onClick={() => dispatch(removeFromCompare(product.id))}
                />
              </div>
            ))}
          </div>
        </div>

        <div className={styles.actions}>
          <Button
            variant="outline"
            size="sm"
            className={styles.clearBtn}
            onClick={() => dispatch(clearCompare())}
          >
            {t('compareBar.clear')}
          </Button>

          {canCompare ? (
            <Button to={PATHS.COMPARE} size="sm" className={styles.compareBtn}>
              {t('compareBar.compareNow')}
            </Button>
          ) : (
            <Button size="sm" className={styles.compareBtn} disabled>
              {t('compareBar.compareNow')}
            </Button>
          )}
        </div>
      </Container>
    </aside>
  );
}

export default CompareBar;
