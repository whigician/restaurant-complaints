import type { ComponentProps, ReactNode } from 'react';
import css from './Button.module.css';

interface ButtonProps extends ComponentProps<'button'> {
  look?: 'primary' | 'paper' | 'quiet';
  size?: 'm' | 'l';
  icon?: ReactNode;
  iconAfter?: ReactNode;
}

export function Button({
  look = 'paper',
  size = 'm',
  icon,
  iconAfter,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={`${css.button} ${css[look]} ${css[size]} ${className}`} {...rest}>
      {icon && <i className={css.icon}>{icon}</i>}
      <span>{children}</span>
      {iconAfter && <i className={`${css.icon} ${css.after}`}>{iconAfter}</i>}
    </button>
  );
}
