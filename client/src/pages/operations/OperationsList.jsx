import { Link } from 'react-router-dom';
import styles from './OperationsList.module.css';

const OPS = [
  { to: '/operations/entonnage', label: 'Entonnage', desc: 'Remplir un ou plusieurs fûts depuis un produit en vrac.' },
  { to: '/operations/transfert', label: 'Transfert', desc: 'Prélever un volume dans un fût et le verser dans un autre.' },
  { to: '/operations/deplacement', label: 'Déplacement', desc: 'Changer l\'emplacement d\'un ou plusieurs fûts.' },
  { to: '/operations/assemblage', label: 'Assemblage', desc: 'Prélever dans des fûts pour créer une cuvée (sortie de stock).' },
  { to: '/operations/inventaire', label: 'Inventaire CSV', desc: 'Importer un fichier CSV pour recaler les volumes et degrés.' },
];

export default function OperationsList() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Opérations</h1>
      <p className={styles.subtitle}>Toutes les opérations sont immuables — une correction se fait par une opération inverse.</p>
      <div className={styles.grid}>
        {OPS.map(op => (
          <Link key={op.to} to={op.to} className={styles.opCard}>
            <span className={styles.opLabel}>{op.label}</span>
            <span className={styles.opDesc}>{op.desc}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
