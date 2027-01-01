'use client';

import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import styles from './About.module.css';

export default function About() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: '-80px' });

  return (
    <section id="about" className={styles.about} ref={ref}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.grid}>
          {/* Left: About section card */}
          <motion.div
            className={styles.card}
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <h2 className={styles.title}>Обо мне</h2>

            <p className={styles.text}>
              В программировании варюсь примерно 4 года. За это время сделал немало проектов, но половина из них давно утеряна. Основной стек — TypeScript (JavaScript), но сейчас изучаю C++ и подумываю о Rust. На данный момент решил уйти в спортивное программирование — ну а чё, модно же.
            </p>
            <p className={styles.text}>
              Из активных проектов: kamish-os (идея проекта взята у newfpv/YaJarvis), ну и всё. Если есть идеи — пишите, с радостью рассмотрю все.
            </p>

            <div className={styles.highlights}>
              <div className={styles.highlight}>
                <div>
                  <strong>Местоположение</strong>
                  <p>Россия / Хабаровский край</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Beanbag avatar */}
          <motion.div
            className={styles.avatarContainer}
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.1, ease: 'easeOut' }}
          >
            <div className={styles.avatarCard}>
              <Image
                src="/images/about-avatar.webp"
                alt="3D-аватар разработчика на пуфике с ноутбуком"
                fill
                className={styles.avatarImage}
                priority
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
