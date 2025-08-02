/**
 * JLPT Button Component - BEM React Implementation
 * Parametric button component supporting all JLPT levels and variants
 */

import React from 'react';
import PropTypes from 'prop-types';

const JlptButton = ({
  children,
  variant = 'primary',
  size = 'medium',
  level = null,
  disabled = false,
  loading = false,
  fullWidth = false,
  icon = null,
  iconPosition = 'left',
  onClick,
  type = 'button',
  className = '',
  ariaLabel,
  ...props
}) => {
  // Build BEM class names
  const baseClass = 'jlptButton';
  const classes = [baseClass];

  // Add variant classes
  if (variant) classes.push(`${baseClass}--${variant}`);
  if (size !== 'medium') classes.push(`${baseClass}--${size}`);
  if (level) classes.push(`${baseClass}--${level.toLowerCase()}`);
  if (fullWidth) classes.push(`${baseClass}--fullWidth`);
  if (icon && !children) classes.push(`${baseClass}--icon`);
  if (loading) classes.push(`${baseClass}--loading`);
  if (className) classes.push(className);

  const handleClick = (e) => {
    if (!disabled && !loading && onClick) {
      onClick(e);
    }
  };

  const renderIcon = () => {
    if (!icon) return null;
    
    const iconClasses = [`${baseClass}__icon`];
    if (iconPosition === 'right') iconClasses.push(`${baseClass}__icon--right`);
    if (!children) iconClasses.push(`${baseClass}__icon--only`);

    return (
      <span className={iconClasses.join(' ')} aria-hidden="true">
        {typeof icon === 'string' ? <i className={icon} /> : icon}
      </span>
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <>
          <span className={`${baseClass}__spinner`} aria-hidden="true" />
          {children && <span className={`${baseClass}__text`}>{children}</span>}
        </>
      );
    }

    return (
      <>
        {icon && iconPosition === 'left' && renderIcon()}
        {children && (
          <span className={`${baseClass}__text`}>
            {children}
          </span>
        )}
        {icon && iconPosition === 'right' && renderIcon()}
      </>
    );
  };

  return (
    <button
      type={type}
      className={classes.join(' ')}
      disabled={disabled || loading}
      onClick={handleClick}
      aria-label={ariaLabel || (typeof children === 'string' ? children : undefined)}
      aria-disabled={disabled || loading}
      {...props}
    >
      {renderContent()}
    </button>
  );
};

JlptButton.propTypes = {
  children: PropTypes.node,
  variant: PropTypes.oneOf([
    'primary', 
    'secondary', 
    'outline', 
    'ghost', 
    'n5', 
    'n4', 
    'n3', 
    'n2', 
    'n1'
  ]),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  level: PropTypes.oneOf(['N5', 'N4', 'N3', 'N2', 'N1']),
  disabled: PropTypes.bool,
  loading: PropTypes.bool,
  fullWidth: PropTypes.bool,
  icon: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
  iconPosition: PropTypes.oneOf(['left', 'right']),
  onClick: PropTypes.func,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  className: PropTypes.string,
  ariaLabel: PropTypes.string
};

export default JlptButton;
