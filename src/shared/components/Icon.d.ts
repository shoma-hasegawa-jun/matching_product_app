import { HTMLAttributes } from 'react';

export interface IconProps extends HTMLAttributes<HTMLSpanElement> {
  name: string;
}

export declare const Icon: React.FC<IconProps>; 