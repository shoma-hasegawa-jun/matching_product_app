import React from 'react';
import { cn } from '@/shared/utils/cn';

export interface IconProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: string;
}

export const Icon: React.FC<IconProps> = ({ name, className, ...props }) => {
  return (
    <span
      className={cn('material-icons', className)}
      {...props}
    >
      {name}
    </span>
  );
}; 