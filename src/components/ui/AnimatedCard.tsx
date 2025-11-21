'use client';

import { ReactNode } from 'react';

interface AnimatedCardProps {
  children: ReactNode;
  className?: string;
  animation?: 'slide' | 'fade' | 'scale' | 'pulse';
  delay?: number;
}

export default function AnimatedCard({ 
  children, 
  className = '', 
  animation = 'fade',
  delay = 0 
}: AnimatedCardProps) {
  const animationClasses = {
    slide: 'animate-slideDown',
    fade: 'animate-fadeInUp',
    scale: 'animate-scaleIn',
    pulse: 'animate-pulse',
  };

  return (
    <div 
      className={`${animationClasses[animation]} ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

