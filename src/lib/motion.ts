import type { Transition, Variants } from 'framer-motion';

export const spring: Transition = { type: 'spring', stiffness: 300, damping: 30 };
export const easeOut: Transition = { duration: 0.25, ease: 'easeOut' };
export const easeInOut: Transition = { duration: 0.3, ease: 'easeInOut' };

export const rise: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: easeOut },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.2 } },
};

export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 300 },
  show: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 300, damping: 30 } },
};

export const slideInBottom: Variants = {
  hidden: { opacity: 0, y: 100 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 30 } },
};

export const pulse: Variants = {
  initial: { scale: 1 },
  pulse: { scale: 1.08, transition: { duration: 0.45, ease: 'easeInOut' } },
};

export const counterSlide: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' } },
};

export const glow: Variants = {
  hidden: { boxShadow: '0 0 0 transparent' },
  show: { 
    boxShadow: '0 0 20px rgba(34, 197, 94, 0.5)',
    transition: { duration: 0.6, ease: 'easeOut' }
  },
};