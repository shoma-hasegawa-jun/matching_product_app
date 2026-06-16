import React from 'react';
import { cn } from '@/shared/utils/cn';

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
}

const Progress: React.FC<ProgressProps> = ({
  className,
  value,
  max = 100,
  ...props
}) => {
  const percentage = (value / max) * 100;

  return (
    <div
      className={cn('relative h-2 w-full overflow-hidden rounded-full bg-secondary', className)}
      {...props}
    >
      <div
        className="h-full w-full flex-1 bg-primary transition-all"
        style={{ transform: `translateX(-${100 - percentage}%)` }}
      />
    </div>
  );
};

export { Progress }; 