/**
 * JLPT Card Component - BEM React Implementation
 * Parametric card component for exercises, results, and content display
 */

import React from 'react';
import PropTypes from 'prop-types';
import JlptButton from './JlptButton';

const JlptCard = ({
  children,
  title,
  subtitle,
  level = null,
  type = null,
  variant = 'default',
  size = 'medium',
  exercise = null,
  selected = false,
  correct = null,
  loading = false,
  disabled = false,
  onClick,
  className = '',
  headerCentered = false,
  footerCentered = false,
  showProgress = false,
  progressValue = 0,
  actions = null,
  ...props
}) => {
  // Build BEM class names
  const baseClass = 'jlptCard';
  const classes = [baseClass];

  // Add variant classes
  if (variant !== 'default') classes.push(`${baseClass}--${variant}`);
  if (size !== 'medium') classes.push(`${baseClass}--${size}`);
  if (level) classes.push(`${baseClass}--${level.toLowerCase()}`);
  if (selected) classes.push(`${baseClass}--selected`);
  if (correct === true) classes.push(`${baseClass}--correct`);
  if (correct === false) classes.push(`${baseClass}--incorrect`);
  if (loading) classes.push(`${baseClass}--loading`);
  if (disabled) classes.push(`${baseClass}--disabled`);
  if (onClick) classes.push(`${baseClass}--exercise`);
  if (className) classes.push(className);

  const handleClick = (e) => {
    if (!disabled && !loading && onClick) {
      onClick(e);
    }
  };

  const renderLevelBadge = () => {
    if (!level) return null;
    return (
      <span className={`${baseClass}__levelBadge`}>
        {level}
      </span>
    );
  };

  const renderTypeBadge = () => {
    if (!type) return null;
    return (
      <span className={`${baseClass}__typeBadge`}>
        {type}
      </span>
    );
  };

  const renderDifficultyStars = (difficulty = 1) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className={`${baseClass}__difficultyStars__star ${
            i <= difficulty 
              ? `${baseClass}__difficultyStars__star--filled` 
              : `${baseClass}__difficultyStars__star--empty`
          }`}
          aria-hidden="true"
        >
          ★
        </span>
      );
    }
    return (
      <div className={`${baseClass}__difficultyStars`} aria-label={`Difficulty: ${difficulty} out of 5 stars`}>
        {stars}
      </div>
    );
  };

  const renderExerciseOptions = () => {
    if (!exercise || !exercise.options) return null;

    return (
      <ul className={`${baseClass}__options`}>
        {exercise.options.map((option, index) => (
          <li
            key={index}
            className={`${baseClass}__options__option`}
            onClick={(e) => {
              e.stopPropagation();
              if (exercise.onOptionSelect) {
                exercise.onOptionSelect(option, index);
              }
            }}
          >
            <span className={`${baseClass}__japanese`}>
              {option}
            </span>
          </li>
        ))}
      </ul>
    );
  };

  const renderProgressBar = () => {
    if (!showProgress) return null;

    const progressClasses = [`${baseClass}__progressBar__fill`];
    if (correct === true) progressClasses.push(`${baseClass}__progressBar__fill--success`);
    if (correct === false) progressClasses.push(`${baseClass}__progressBar__fill--error`);

    return (
      <div className={`${baseClass}__progressBar`} role="progressbar" aria-valuenow={progressValue} aria-valuemin="0" aria-valuemax="100">
        <div 
          className={progressClasses.join(' ')}
          style={{ width: `${progressValue}%` }}
        />
      </div>
    );
  };

  const renderHeader = () => {
    if (!title && !level && !type) return null;

    const headerClasses = [`${baseClass}__header`];
    if (headerCentered) headerClasses.push(`${baseClass}__header--centered`);

    return (
      <header className={headerClasses.join(' ')}>
        <div>
          {title && (
            <h3 className={`${baseClass}__title`}>
              {title}
            </h3>
          )}
          {subtitle && (
            <p className={`${baseClass}__subtitle`}>
              {subtitle}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {renderLevelBadge()}
          {renderTypeBadge()}
          {exercise && exercise.difficulty && renderDifficultyStars(exercise.difficulty)}
        </div>
      </header>
    );
  };

  const renderFooter = () => {
    if (!actions && !showProgress) return null;

    const footerClasses = [`${baseClass}__footer`];
    if (footerCentered) footerClasses.push(`${baseClass}__footer--centered`);

    return (
      <footer className={footerClasses.join(' ')}>
        {showProgress && renderProgressBar()}
        {actions && (
          <div className={`${baseClass}__actions`}>
            {actions}
          </div>
        )}
      </footer>
    );
  };

  return (
    <article
      className={classes.join(' ')}
      onClick={handleClick}
      role={onClick ? 'button' : 'article'}
      tabIndex={onClick && !disabled ? 0 : undefined}
      aria-disabled={disabled}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleClick(e);
        }
      }}
      {...props}
    >
      {renderHeader()}
      
      <div className={`${baseClass}__body`}>
        {exercise && exercise.question && (
          <div className={`${baseClass}__content`}>
            <p className={`${baseClass}__japanese`}>
              {exercise.question}
            </p>
          </div>
        )}
        
        {exercise && renderExerciseOptions()}
        
        {children && (
          <div className={`${baseClass}__content`}>
            {children}
          </div>
        )}
        
        {exercise && exercise.explanation && correct !== null && (
          <div className={`${baseClass}__content`}>
            <p><strong>Explanation:</strong> {exercise.explanation}</p>
          </div>
        )}
      </div>

      {renderFooter()}
    </article>
  );
};

JlptCard.propTypes = {
  children: PropTypes.node,
  title: PropTypes.string,
  subtitle: PropTypes.string,
  level: PropTypes.oneOf(['N5', 'N4', 'N3', 'N2', 'N1']),
  type: PropTypes.oneOf(['vocabulary', 'grammar', 'reading', 'listening', 'kanji']),
  variant: PropTypes.oneOf(['default', 'exercise', 'result']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  exercise: PropTypes.shape({
    id: PropTypes.string,
    question: PropTypes.string,
    options: PropTypes.arrayOf(PropTypes.string),
    correctAnswer: PropTypes.string,
    explanation: PropTypes.string,
    difficulty: PropTypes.number,
    onOptionSelect: PropTypes.func
  }),
  selected: PropTypes.bool,
  correct: PropTypes.bool,
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  onClick: PropTypes.func,
  className: PropTypes.string,
  headerCentered: PropTypes.bool,
  footerCentered: PropTypes.bool,
  showProgress: PropTypes.bool,
  progressValue: PropTypes.number,
  actions: PropTypes.node
};

export default JlptCard;
