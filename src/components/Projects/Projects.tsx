'use client';

import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import { FiArrowRight, FiStar, FiDownload } from 'react-icons/fi';
import styles from './Projects.module.css';

// Project data interface
interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
  image: string;
  isNpm?: boolean;
  npmPackage?: string;
  github?: string;
  link?: string;
}

interface ProjectStats {
  stars?: number | string;
  downloads?: number | string;
}

interface CachedStats {
  timestamp: number;
  data: Record<string, ProjectStats>;
}

const STATS_CACHE_KEY = 'portfolio_project_stats_v1';
const STATS_CACHE_TTL_MS = 30 * 60 * 1000;

function getGithubRepo(project: Project): string {
  if (project.github) {
    const match = project.github.match(/github\.com\/([^/]+\/[^/]+)/);
    if (match) return match[1].replace(/\.git$/, '');
  }
  return project.id;
}

// Portfolio projects list
const projectsData: Project[] = [
  {
    id: 'kash-ts/alerts-SDK',
    title: 'DonationAlerts SDK',
    category: 'NPM Library',
    description:
      'Библиотека для интеграции с DonationAlerts API. Она предоставляет полный набор инструментов для авторизации, управления пользовательскими токенами, получения данных учетной записи и обработки других взаимодействий.',
    tags: ['TypeScript', 'NPM'],
    image: '/images/project/donationalerts-sdk.webp',
    isNpm: true,
    npmPackage: 'donationalerts-sdk',
    github: 'https://github.com/kash-ts/donationalerts-sdk',
  },
];

// Fade up animation variants for project cards
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' as const, delay: i * 0.1 },
  }),
};

export default function Projects() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: '-80px' });
  const [statsMap, setStatsMap] = useState<Record<string, ProjectStats>>({});
  const [isExpanded, setIsExpanded] = useState(false);

  // Check URL hash for #works-full on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#works-full') {
      setIsExpanded(true);
    }
  }, []);

  useEffect(() => {
    const fetchAllProjectStats = async () => {
      try {
        const cachedRaw = localStorage.getItem(STATS_CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as CachedStats;
          if (Date.now() - cached.timestamp < STATS_CACHE_TTL_MS && cached.data) {
            setStatsMap(cached.data);
            return;
          }
        }
      } catch {
        // Ignore invalid cache
      }

      const newStatsMap: Record<string, ProjectStats> = {};

      await Promise.all(
        projectsData.map(async (project) => {
          const stats: ProjectStats = {};
          const repo = getGithubRepo(project);

          // Fetch GitHub stars directly from public GitHub API
          try {
            const ghRes = await fetch(`https://api.github.com/repos/${repo}`);
            if (ghRes.ok) {
              const ghData = await ghRes.json();
              stats.stars = typeof ghData.stargazers_count === 'number' ? ghData.stargazers_count : '???';
            } else {
              stats.stars = '???';
            }
          } catch (err) {
            console.error(`Failed to fetch GitHub stars for ${repo}:`, err);
            stats.stars = '???';
          }

          // Fetch npm downloads directly from public npm API
          if (project.isNpm && project.npmPackage) {
            try {
              const npmRes = await fetch(
                `https://api.npmjs.org/downloads/point/last-month/${encodeURIComponent(project.npmPackage)}`
              );
              if (npmRes.ok) {
                const npmData = await npmRes.json();
                stats.downloads = typeof npmData.downloads === 'number' ? npmData.downloads : 0;
              } else if (npmRes.status === 404) {
                stats.downloads = 0;
              } else {
                stats.downloads = '???';
              }
            } catch (err) {
              console.error(`Failed to fetch npm downloads for ${project.npmPackage}:`, err);
              stats.downloads = '???';
            }
          }

          newStatsMap[project.id] = stats;
        })
      );

      setStatsMap(newStatsMap);

      try {
        const cacheEntry: CachedStats = { timestamp: Date.now(), data: newStatsMap };
        localStorage.setItem(STATS_CACHE_KEY, JSON.stringify(cacheEntry));
      } catch {
        // Ignore storage quota errors
      }
    };

    fetchAllProjectStats();
  }, []);

  // Display only 4 projects initially unless expanded or project count <= 4
  const visibleProjects =
    isExpanded || projectsData.length <= 4 ? projectsData : projectsData.slice(0, 4);

  return (
    <section id="works" className={styles.section} ref={ref}>
      <div className={`container ${styles.inner}`}>

        {/* Section header */}
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          <h2 className={styles.title}>Мои проекты</h2>
        </motion.div>

        {/* Project cards grid */}
        <div className={styles.grid}>
          {visibleProjects.map((project, idx) => {
            const stats = statsMap[project.id];
            const starValue = stats?.stars !== undefined ? stats.stars : '???';
            const downloadValue = stats?.downloads !== undefined ? stats.downloads : '???';

            return (
              <motion.article
                key={project.id}
                className={styles.card}
                initial="hidden"
                animate={isInView ? 'show' : 'hidden'}
                custom={idx}
                variants={fadeUp}
              >
                {/* Banner Image Container */}
                <div className={styles.imageContainer}>
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    className={styles.projectImage}
                  />
                </div>

                {/* Card Content */}
                <div className={styles.cardContent}>
                  {/* Top Stats Row: Downloads on LEFT, Stars on RIGHT */}
                  <div className={styles.statsRow}>
                    <div>
                      {project.isNpm && (
                        <span className={styles.downloadStat} title="Количество установок">
                          <FiDownload size={14} className={styles.downloadIcon} />
                          <span>{downloadValue}</span>
                        </span>
                      )}
                    </div>

                    <span className={styles.starStat} title="Звёзды GitHub">
                      <span>{starValue}</span>
                      <FiStar size={14} className={styles.starIcon} />
                    </span>
                  </div>

                  <h3 className={styles.projectTitle}>{project.title}</h3>
                  <p className={styles.projectDesc}>{project.description}</p>

                  <a
                    href={project.github || project.link || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.viewDetailsBtn}
                  >
                    Подробнее <FiArrowRight className={styles.btnArrow} size={16} />
                  </a>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* View all projects text link (renders only if projects count > 4 and not expanded) */}
        {projectsData.length > 4 && !isExpanded && (
          <motion.div
            className={styles.actionContainer}
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? 'show' : 'hidden'}
            custom={0.4}
            variants={fadeUp}
          >
            <a
              href="#works-full"
              className={styles.viewAllLink}
              onClick={() => setIsExpanded(true)}
            >
              Посмотреть все проекты &rarr;
            </a>
          </motion.div>
        )}

      </div>
    </section>
  );
}
