import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Badge,
  Button,
  DataState,
  EmptyState,
  Rating,
  Select,
  Skeleton,
} from '@shared/components/ui';

import { useGetReviewsQuery } from '../../api/catalogApi';
import { sortReviews, summarizeReviews } from '../../model/reviewsSummary';

import styles from './ProductReviews.module.css';

const INITIAL_VISIBLE = 3;
const REVIEW_SORT_KEYS = ['newest', 'rating', 'helpful'];

export function ProductReviews({ productId }) {
  const { t } = useTranslation('catalog');
  const [sortBy, setSortBy] = useState('newest');
  const [helpfulIds, setHelpfulIds] = useState(() => new Set());
  const [showAll, setShowAll] = useState(false);

  const reviewsResult = useGetReviewsQuery(productId);

  const sortOptions = REVIEW_SORT_KEYS.map((key) => ({
    value: key,
    label: t(`reviews.sort.${key}`),
  }));

  const handleHelpful = (reviewId) => {
    setHelpfulIds((prev) => {
      if (prev.has(reviewId)) return prev;
      const next = new Set(prev);
      next.add(reviewId);
      return next;
    });
  };

  return (
    <section id="customer-reviews" className={styles.section}>
      <h2 className={styles.sectionTitle}>{t('reviews.title')}</h2>

      <DataState
        result={reviewsResult}
        loading={<Skeleton height={240} />}
        empty={
          <EmptyState
            title={t('productDetails.reviewsEmptyTitle')}
            text={t('productDetails.reviewsEmptyText')}
          />
        }
      >
        {(reviews) => {
          const summary = summarizeReviews(reviews);
          const sorted = sortReviews(reviews, sortBy, helpfulIds);
          const visibleReviews = showAll ? sorted : sorted.slice(0, INITIAL_VISIBLE);

          return (
            <div className={styles.layout}>
              <aside className={styles.summary}>
                <div className={styles.scoreRow}>
                  <span className={styles.bigScore}>{summary.average.toFixed(1)}</span>
                  <span className={styles.scoreMeta}>
                    {t('reviews.outOfFive', { count: summary.total })}
                  </span>
                </div>

                <Rating value={summary.average} hideValue size={18} />

                <ul className={styles.bars}>
                  {summary.distribution.map(({ stars, count, percent }) => (
                    <li key={stars} className={styles.barRow}>
                      <span className={styles.starLabel}>{t('reviews.starLabel', { stars })}</span>
                      <div className={styles.track} aria-hidden="true">
                        <div className={styles.fill} style={{ width: `${percent}%` }} />
                      </div>
                      <span className={styles.barCount}>{count}</span>
                    </li>
                  ))}
                </ul>

                <p className={styles.recommendNote}>
                  {t('reviews.recommendNote', { percent: summary.recommendPercent })}
                </p>
              </aside>

              <div className={styles.feed}>
                <div className={styles.toolbar}>
                  <p className={styles.showing}>
                    {t('products.showingCount', {
                      shown: visibleReviews.length,
                      total: summary.total,
                    })}
                  </p>

                  <Select
                    aria-label={t('reviews.sort.label')}
                    options={sortOptions}
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  />
                </div>

                <ul className={styles.list}>
                  {visibleReviews.map((review) => {
                    const voted = helpfulIds.has(review.id);
                    const helpfulCount = (review.helpful ?? 0) + (voted ? 1 : 0);

                    return (
                      <li key={review.id} className={styles.card}>
                        <div className={styles.cardTop}>
                          <div className={styles.titleGroup}>
                            <Rating value={review.rating} hideValue size={14} />
                            <h3 className={styles.reviewTitle}>{review.title}</h3>
                          </div>
                          <time className={styles.date} dateTime={review.date}>
                            {review.date}
                          </time>
                        </div>

                        <p className={styles.body}>{review.body}</p>

                        <div className={styles.cardBottom}>
                          <div className={styles.authorMeta}>
                            <span className={styles.author}>
                              {review.userName} · {review.city}
                            </span>
                            {review.verified && (
                              <Badge tone="success">{t('reviews.verified')}</Badge>
                            )}
                            {review.config && (
                              <span className={styles.config}>
                                <bdi>{review.config}</bdi>
                              </span>
                            )}
                          </div>

                          <Button
                            variant="secondary"
                            size="sm"
                            aria-pressed={voted}
                            onClick={() => handleHelpful(review.id)}
                          >
                            {t('reviews.helpful', { count: helpfulCount })}
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {!showAll && summary.total > INITIAL_VISIBLE && (
                  <Button variant="secondary" onClick={() => setShowAll(true)}>
                    {t('reviews.showAll', { count: summary.total })}
                  </Button>
                )}
              </div>
            </div>
          );
        }}
      </DataState>
    </section>
  );
}

export default ProductReviews;
