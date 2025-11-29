import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import './style.css'

type Project = {
  title: string
  description: string
  stack: string[]
  link: string
  highlight: string
}

type FormState = {
  name: string
  email: string
  message: string
  topic: string
}

const navLinks = [
  { id: 'hero', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]

const socialLinks = [
  { href: 'https://github.com/example', label: 'GitHub' },
  { href: 'https://www.linkedin.com', label: 'LinkedIn' },
  { href: 'https://x.com', label: 'X / Twitter' },
]

const projects: Project[] = [
  {
    title: 'Momentum Planner',
    description:
      'A day-to-day dashboard that blends calendar, tasks, and focus timers so teams can move with intent.',
    stack: ['React', 'TypeScript', 'Radix UI', 'Vite'],
    link: 'https://example.com/momentum',
    highlight: 'Productivity SaaS',
  },
  {
    title: 'Storyline Studio',
    description:
      'Story mapping app for content teams with collaborative editing, approvals, and shareable previews.',
    stack: ['React', 'Zustand', 'Framer Motion', 'Firebase'],
    link: 'https://example.com/storyline',
    highlight: 'Collaboration',
  },
  {
    title: 'Northwind Charts',
    description:
      'Interactive analytics deck with live data hooks, themable charts, and responsive canvas rendering.',
    stack: ['React', 'Recharts', 'CSS Modules', 'Netlify'],
    link: 'https://example.com/northwind',
    highlight: 'Data Viz',
  },
  {
    title: 'Atlas Portfolio',
    description:
      'A static-first portfolio starter with content-driven sections, smooth scroll, and keyboard-friendly nav.',
    stack: ['React', 'Vite', 'Accessibility', 'Responsive CSS'],
    link: 'https://example.com/atlas',
    highlight: 'Experience',
  },
]

const initialFormState = (): FormState => ({
  name: '',
  email: '',
  message: '',
  topic: 'Project inquiry',
})

export default function App() {
  const [headerHidden, setHeaderHidden] = useState(false)
  const [activeSection, setActiveSection] = useState('hero')
  const [formState, setFormState] = useState<FormState>(() => initialFormState())
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>(
    {},
  )
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const lastScrollY = useRef(0)

  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY
      const directionDown = current > lastScrollY.current
      const movedEnough = Math.abs(current - lastScrollY.current) > 6

      if (current < 12) {
        setHeaderHidden(false)
      } else if (movedEnough) {
        setHeaderHidden(directionDown)
      }

      lastScrollY.current = current
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      { rootMargin: '-20% 0px -45% 0px', threshold: 0.2 },
    )

    navLinks.forEach((link) => {
      const node = document.getElementById(link.id)
      if (node) observer.observe(node)
    })

    return () => observer.disconnect()
  }, [])

  const validateField = (field: keyof FormState, value: string) => {
    if (field === 'name' && !value.trim()) {
      return 'Name is required'
    }

    if (field === 'email') {
      if (!value.trim()) return 'Email is required'
      const emailPattern = /\S+@\S+\.\S+/
      if (!emailPattern.test(value)) return 'Enter a valid email'
    }

    if (field === 'message' && value.trim().length < 12) {
      return 'Share a bit more context (min 12 characters)'
    }

    return ''
  }

  const validateForm = () => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {}
    ;(Object.keys(formState) as (keyof FormState)[]).forEach((field) => {
      const error = validateField(field, formState[field])
      if (error) {
        nextErrors[field] = error
      }
    })
    return nextErrors
  }

  const handleChange =
    (field: keyof FormState) =>
    (
      event:
        | ChangeEvent<HTMLInputElement>
        | ChangeEvent<HTMLTextAreaElement>
        | ChangeEvent<HTMLSelectElement>,
    ) => {
      const value = event.target.value
      setFormState((prev) => ({ ...prev, [field]: value }))

      if (errors[field]) {
        setErrors((prev) => {
          const next = { ...prev }
          delete next[field]
          return next
        })
      }

      if (status === 'sent') {
        setStatus('idle')
      }
    }

  const handleBlur = (field: keyof FormState) => () => {
    const error = validateField(field, formState[field])
    setErrors((prev) => {
      const next = { ...prev }
      if (error) next[field] = error
      else delete next[field]
      return next
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateForm()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setStatus('sending')
    setTimeout(() => {
      setStatus('sent')
      setFormState(initialFormState())
    }, 700)
  }

  const headerClasses = useMemo(
    () => ['site-header', headerHidden ? 'is-hidden' : ''].join(' ').trim(),
    [headerHidden],
  )

  return (
    <>
      <header className={headerClasses}>
        <div className="header-inner">
          <div className="brand">
            <span className="logo-dot">AR</span>
            <div className="brand-label">
              <span className="eyebrow">Portfolio</span>
              <strong>Alex Rivers</strong>
            </div>
          </div>

          <nav className="nav">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={activeSection === link.id ? 'active' : ''}
                aria-current={activeSection === link.id ? 'page' : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="social">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="social-link"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </header>

      <main>
        <section id="hero" className="section hero">
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">Product-minded Frontend</p>
              <h1>Building calm, confident experiences for the web.</h1>
              <p className="lede">
                I am a React developer focused on accessible, well-crafted
                interfaces. From product strategy to polished UI, I translate
                problems into interfaces that feel effortless.
              </p>
              <div className="hero-actions">
                <a className="button primary" href="#contact">
                  Contact me
                </a>
                <a className="button ghost" href="#projects">
                  View projects
                </a>
              </div>
              <div className="metrics">
                <div>
                  <span className="metric-number">60+</span>
                  <span className="metric-label">UI flows shipped</span>
                </div>
                <div>
                  <span className="metric-number">8</span>
                  <span className="metric-label">Years in frontend</span>
                </div>
              </div>
            </div>

            <div className="hero-card">
              <div className="avatar">
                <img
                  src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=420&q=80"
                  alt="Portrait of Alex Rivers"
                />
              </div>
              <div className="hero-note">
                <p className="eyebrow">What drives me</p>
                <p>
                  Thoughtful design systems, crisp motion, and meaningful
                  collaboration between designers and engineers.
                </p>
              </div>
              <div className="hero-note highlight">
                <p className="eyebrow">Tooling I enjoy</p>
                <p>React, Vite, TypeScript, Framer Motion, and clean CSS.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="projects" className="section projects">
          <div className="section-header">
            <p className="eyebrow">Featured projects</p>
            <div>
              <h2>Work that pairs speed with intention.</h2>
              <p className="lede">
                Each project leans on a crisp UI layer, reusable patterns, and
                measurable outcomes.
              </p>
            </div>
          </div>

          <div className="project-grid">
            {projects.map((project) => (
              <article className="project-card" key={project.title}>
                <div className="card-top">
                  <span className="badge">{project.highlight}</span>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                </div>

                <div className="pill-row">
                  {project.stack.map((item) => (
                    <span className="pill" key={item}>
                      {item}
                    </span>
                  ))}
                </div>

                <a
                  href={project.link}
                  className="text-link"
                  target="_blank"
                  rel="noreferrer"
                >
                  View project
                </a>
              </article>
            ))}
          </div>
        </section>

        <section id="contact" className="section contact">
          <div className="section-header">
            <p className="eyebrow">Contact me</p>
            <div>
              <h2>Tell me about what you&apos;re building.</h2>
              <p className="lede">
                I reply within one business day. The form validates inputs so you
                get immediate feedback.
              </p>
            </div>
          </div>

          <div className="contact-grid">
            <div className="contact-card">
              <h3>Why people reach out</h3>
              <ul>
                <li>Frontend leadership for product teams.</li>
                <li>Interactive prototypes that align stakeholders.</li>
                <li>Modernization of legacy UI without downtime.</li>
              </ul>

              <div className="contact-meta">
                <span className="pill">Available for freelance</span>
                <span className="pill">Remote-first</span>
              </div>
            </div>

            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <label>
                <span>Name</span>
                <input
                  type="text"
                  name="name"
                  placeholder="Your full name"
                  value={formState.name}
                  onChange={handleChange('name')}
                  onBlur={handleBlur('name')}
                  aria-invalid={Boolean(errors.name)}
                  required
                />
                {errors.name && <small className="error">{errors.name}</small>}
              </label>

              <label>
                <span>Email</span>
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formState.email}
                  onChange={handleChange('email')}
                  onBlur={handleBlur('email')}
                  aria-invalid={Boolean(errors.email)}
                  required
                />
                {errors.email && (
                  <small className="error">{errors.email}</small>
                )}
              </label>

              <label>
                <span>Topic</span>
                <select
                  name="topic"
                  value={formState.topic}
                  onChange={handleChange('topic')}
                >
                  <option>Project inquiry</option>
                  <option>Collaboration</option>
                  <option>Speaking request</option>
                  <option>Say hello</option>
                </select>
              </label>

              <label>
                <span>Message</span>
                <textarea
                  name="message"
                  placeholder="Share a little context so I can help."
                  value={formState.message}
                  onChange={handleChange('message')}
                  onBlur={handleBlur('message')}
                  aria-invalid={Boolean(errors.message)}
                  required
                />
                {errors.message && (
                  <small className="error">{errors.message}</small>
                )}
              </label>

              <button type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending...' : 'Send message'}
              </button>

              {status === 'sent' && (
                <p className="success" role="status" aria-live="polite">
                  Message sent! I&apos;ll respond within one business day.
                </p>
              )}
            </form>
          </div>
        </section>
      </main>
    </>
  )
}
