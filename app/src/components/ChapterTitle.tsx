'use client';
import { motion, useReducedMotion } from 'framer-motion';
import './chapters.css';

export function ChapterTitle({
  first,
  second,
  as: Heading = 'h2',
}: {
  first: string;
  second: string;
  as?: 'h1' | 'h2';
}) {
  const reduced = useReducedMotion();
  return (
    <Heading className="chapter-title">
      {[first, second].map((line, i) => (
        <motion.span
          key={line}
          initial={reduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.span
            variants={{
              hidden: { y: '106%', rotate: 3 },
              visible: { y: 0, rotate: 0 },
            }}
            transition={{
              ease: [0.17, 0.85, 0.18, 1],
              duration: 0.87,
              delay: 0.09 * i,
            }}
          >
            {i ? <em>{line}</em> : line}
          </motion.span>{' '}
        </motion.span>
      ))}
    </Heading>
  );
}
