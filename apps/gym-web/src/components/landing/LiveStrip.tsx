import styles from './LiveStrip.module.css';

const FACTS = [
  { value: '24/7', label: 'Member access' },
  { value: '40+', label: 'Classes / week' },
  { value: '12', label: 'Certified trainers' },
  { value: '1500m²', label: 'Training floor' },
];

export function LiveStrip() {
  return (
    <section className={styles.root}>
      <div className={`${styles.inner} grid grid-cols-2 md:grid-cols-4 gap-6`}>
        {FACTS.map((fact) => (
          <div key={fact.label} className={styles.cell}>
            <span className={styles.value}>{fact.value}</span>
            <span className={styles.label}>{fact.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
