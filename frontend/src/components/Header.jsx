/* INFO: This file is the authenticated site header for the React app.
It renders the burger placeholder, centered brand link, and account menu.
It is called from the Layout.jsx file.
*/

import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signOut } from '../api/auth'

export default function Header() {
  const navigate = useNavigate()
  const menuRef = useRef(null)
  const openedByHover = useRef(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined
    }

    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen])

  const handleSignOut = async () => {
    setIsMenuOpen(false)
    navigate('/', { replace: true })
    await signOut()
  }

  return (
    <header className='site-header'>
      <div className='header-left'>
        <button
          type='button'
          className='icon-button burger-button'
          aria-label='Open navigation'
        >
          <span className='burger-icon' aria-hidden='true'>
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>

      <Link className='brand' to='/'>Human Manual</Link>

      <div className='header-right'>
        <div
          className={`account-menu${isMenuOpen ? ' is-open' : ''}`}
          ref={menuRef}
          onMouseEnter={() => {
            openedByHover.current = true
            setIsMenuOpen(true)
          }}
          onMouseLeave={() => {
            openedByHover.current = false
            setIsMenuOpen(false)
          }}
          onFocus={() => setIsMenuOpen(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setIsMenuOpen(false)
            }
          }}
        >
          <button
            type='button'
            className='icon-button account-circle'
            aria-label='Account menu'
            aria-haspopup='menu'
            aria-expanded={isMenuOpen}
            onClick={() => {
              if (openedByHover.current) {
                setIsMenuOpen(true)
                return
              }
              setIsMenuOpen((open) => !open)
            }}
          >
            <svg viewBox='0 0 24 24' aria-hidden='true'>
              <circle cx='12' cy='8' r='3.25' />
              <path d='M5.5 18.25c.9-3.1 3.3-4.75 6.5-4.75s5.6 1.65 6.5 4.75' />
            </svg>
          </button>

          <div className='account-dropdown' role='menu'>
            <Link
              role='menuitem'
              to='/profile'
              onClick={() => setIsMenuOpen(false)}
            >
              Profile
            </Link>
            <button type='button' role='menuitem'>
              Settings
            </button>
            <button type='button' role='menuitem' onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
