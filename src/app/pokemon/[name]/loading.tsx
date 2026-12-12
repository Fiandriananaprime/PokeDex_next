import styles from "./detail.module.css";

export default function Loading() {
  return (
    <main className={styles.loadingPage}>
      <span className={styles.loadingBall} aria-hidden="true" />
      <p role="status">Opening the Pokédex entry…</p>
    </main>
  );
}
