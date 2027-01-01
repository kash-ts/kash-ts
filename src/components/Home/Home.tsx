import Image from 'next/image';
import { motion } from 'framer-motion';
import styles from './Home.module.css';

// Fade up animation variants
const fadeUp = {
  hidden: { opacity: 0, y: 15 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' as const, delay },
  }),
};

export default function Home() {
  return (
    <section id="home" className={styles.home}>
      {/* Hero section content */}
      <div className={`container ${styles.inner}`}>
        {/* Text content */}
        <div className={styles.content}>
          <motion.h1
            className={styles.title}
            initial="hidden"
            animate="show"
            custom={0.1}
            variants={fadeUp}
          >
            Привет, я <span className={styles.titleAccent}>Михаил</span>
          </motion.h1>

          <motion.p
            className={styles.description}
            initial="hidden"
            animate="show"
            custom={0.2}
            variants={fadeUp}
          >
            Разработчик npm-библиотек, сайтов и чат-ботов. С недавних пор начал изучать cpp и спортивное программирование. Цель по жизни получить диплом ВсОШ или перечня + БВИ
          </motion.p>

          <motion.div
            className={styles.actions}
            initial="hidden"
            animate="show"
            custom={0.3}
            variants={fadeUp}
          >
            <a href="#works" className={styles.btnPrimary}>
              Глянуть мои проекты
            </a>
          </motion.div>
        </div>

        {/* Centered avatar below text */}
        <motion.div
          className={styles.avatarBg}
          initial="hidden"
          animate="show"
          custom={0.35}
          variants={fadeUp}
        >
          <Image
            src="/images/hero-avatar.webp"
            alt="Михаил — AI Аватар"
            fill
            priority
            className={styles.avatarImage}
          />
        </motion.div>
      </div>
    </section>
  );
}
