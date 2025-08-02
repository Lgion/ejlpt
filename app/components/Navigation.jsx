'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useUser, useClerk } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useLanguage } from './LanguageProvider';
import LanguageSelector from './LanguageSelector';
import JlptButton from './JlptButton';

export default function Navigation() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const { t } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  const closeMenus = () => {
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  };

  const navigationItems = [
    { href: '/', label: t('navigation.home'), icon: '🏠' },
    { href: '/practice', label: t('navigation.practice'), icon: '📚' },
    { href: '/exam/N5', label: t('navigation.exam'), icon: '📝' },
    ...(user?.publicMetadata?.isAdmin ? [{ href: '/admin', label: t('navigation.admin'), icon: '⚙️' }] : [])
  ];

  if (!isLoaded) {
    return (
      <nav className="navigation navigation--loading">
        <div className="navigation__container">
          <div className="navigation__logo">
            <span className="navigation__logoText">EJLPT</span>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="navigation" role="navigation" aria-label="Navigation principale">
      <div className="navigation__container">
        {/* Logo */}
        <div className="navigation__logo">
          <a href="/" className="navigation__logoLink" onClick={closeMenus}>
            <span className="navigation__logoIcon">🇯🇵</span>
            <span className="navigation__logoText">EJLPT</span>
          </a>
        </div>

        {/* Desktop Navigation */}
        <div className="navigation__desktop">
          <ul className="navigation__list" role="menubar">
            {navigationItems.map((item) => (
              <li key={item.href} className="navigation__item" role="none">
                <a
                  href={item.href}
                  className="navigation__link"
                  role="menuitem"
                  onClick={closeMenus}
                >
                  <span className="navigation__linkIcon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="navigation__linkText">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* User Menu */}
        <div className="navigation__userSection">
          {user ? (
            <div className="navigation__userMenu">
              <button
                className="navigation__userButton"
                onClick={toggleUserMenu}
                aria-expanded={isUserMenuOpen}
                aria-haspopup="true"
                aria-label="Menu utilisateur"
              >
                <img
                  src={user.imageUrl}
                  alt={`Photo de profil de ${user.firstName || user.emailAddresses[0].emailAddress}`}
                  className="navigation__userAvatar"
                />
                <span className="navigation__userName">
                  {user.firstName || user.emailAddresses[0].emailAddress.split('@')[0]}
                </span>
                <span className="navigation__userChevron" aria-hidden="true">
                  {isUserMenuOpen ? '▲' : '▼'}
                </span>
              </button>

              {isUserMenuOpen && (
                <div className="navigation__userDropdown" role="menu">
                  <div className="navigation__userInfo">
                    <div className="navigation__userInfoName">
                      {user.firstName} {user.lastName}
                    </div>
                    <div className="navigation__userInfoEmail">
                      {user.emailAddresses[0].emailAddress}
                    </div>
                    {user.publicMetadata?.isAdmin && (
                      <div className="navigation__userInfoRole">
                        {t('navigation.admin')}
                      </div>
                    )}
                  </div>
                  
                  <div className="navigation__userActions">
                    <div className="navigation__userAction navigation__userAction--language">
                      <span className="navigation__userActionIcon">🌍</span>
                      <LanguageSelector className="navigation__userLanguageSelector" />
                    </div>
                    <a
                      href="/profile"
                      className="navigation__userAction"
                      role="menuitem"
                      onClick={closeMenus}
                    >
                      <span className="navigation__userActionIcon">👤</span>
                      {t('navigation.profile')}
                    </a>
                    <a
                      href="/settings"
                      className="navigation__userAction"
                      role="menuitem"
                      onClick={closeMenus}
                    >
                      <span className="navigation__userActionIcon">⚙️</span>
                      {t('navigation.settings')}
                    </a>
                    <button
                      className="navigation__userAction navigation__userAction--signout"
                      onClick={handleSignOut}
                      role="menuitem"
                    >
                      <span className="navigation__userActionIcon">🚺</span>
                      {t('navigation.signOut')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="navigation__authButtons">
              <LanguageSelector className="navigation__languageSelector" />
              <JlptButton
                variant="outline"
                size="small"
                href="/sign-in"
                className="navigation__authButton"
              >
                {t('navigation.signIn')}
              </JlptButton>
              <JlptButton
                variant="primary"
                size="small"
                href="/sign-up"
                className="navigation__authButton"
              >
                {t('navigation.signUp')}
              </JlptButton>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="navigation__mobileToggle"
          onClick={toggleMenu}
          aria-expanded={isMenuOpen}
          aria-label={t('navigation.openMenu')}
        >
          <span className="navigation__mobileToggleIcon">
            {isMenuOpen ? '✕' : '☰'}
          </span>
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="navigation__mobile" role="menu">
          <ul className="navigation__mobileList">
            {navigationItems.map((item) => (
              <li key={item.href} className="navigation__mobileItem" role="none">
                <a
                  href={item.href}
                  className="navigation__mobileLink"
                  role="menuitem"
                  onClick={closeMenus}
                >
                  <span className="navigation__mobileLinkIcon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="navigation__mobileLinkText">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>

          {!user && (
            <div className="navigation__mobileAuth">
              <JlptButton
                variant="outline"
                size="medium"
                href="/sign-in"
                className="navigation__mobileAuthButton"
                onClick={closeMenus}
              >
                Connexion
              </JlptButton>
              <JlptButton
                variant="primary"
                size="medium"
                href="/sign-up"
                className="navigation__mobileAuthButton"
                onClick={closeMenus}
              >
                Inscription
              </JlptButton>
            </div>
          )}
        </div>
      )}

      {/* Overlay for mobile menu */}
      {(isMenuOpen || isUserMenuOpen) && (
        <div
          className="navigation__overlay"
          onClick={closeMenus}
          aria-hidden="true"
        />
      )}
    </nav>
  );
}
