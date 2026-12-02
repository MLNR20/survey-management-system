import { useState, type FormEvent } from 'react'
import { useFormValidator } from '../../hooks/useFormValidator.ts'
import { authErrorMessage, login, register, type Session } from '../../lib/auth'
import { loginSchema, registerSchema } from './auth-schemas.ts'

const LOGIN_FIELDS = ['email', 'password']
const REGISTER_FIELDS = ['firstName', 'lastName', ...LOGIN_FIELDS]

const inputClass =
  'w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 ' +
  'focus:border-indigo-500 focus:outline-2 focus:outline-indigo-500/30'

function Field({
  label,
  error,
  ...props
}: { label: string; error?: string } & React.ComponentProps<'input'>) {
  const errorId = `${props.name}-error`
  return (
    <label className="flex flex-col gap-1 text-left text-sm font-medium text-slate-700">
      {label}
      <input
        {...props}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${inputClass} ${error ? 'border-red-500' : 'border-slate-300'}`}
      />
      {error && (
        <span id={errorId} role="alert" className="text-xs font-normal text-red-600">
          {error}
        </span>
      )}
    </label>
  )
}

export function LoginPage({ onSignedIn }: { onSignedIn: (session: Session) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const { errors, validate, applyServerErrors, clearError, reset } = useFormValidator()
  const isRegister = mode === 'register'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const value = (name: string) => String(form.get(name) ?? '')
    setError(null)

    try {
      if (isRegister) {
        const data = validate(registerSchema, {
          firstName: value('firstName'),
          lastName: value('lastName'),
          email: value('email'),
          password: value('password'),
        })
        if (!data) return
        setBusy(true)
        onSignedIn(await register(data))
      } else {
        const data = validate(loginSchema, { email: value('email'), password: value('password') })
        if (!data) return
        setBusy(true)
        onSignedIn(await login(data.email, data.password))
      }
    } catch (err) {
      if (!applyServerErrors(err, isRegister ? REGISTER_FIELDS : LOGIN_FIELDS)) {
        setError(authErrorMessage(err))
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center p-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6"
      >
        <h1 className="!m-0 !text-2xl font-semibold !tracking-normal">
          {isRegister ? 'Create account' : 'Sign in'}
        </h1>

        {error && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-left text-sm text-red-700">
            {error}
          </p>
        )}

        {isRegister && (
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="First name"
              name="firstName"
              autoComplete="given-name"
              error={errors.firstName}
              onChange={() => clearError('firstName')}
            />
            <Field
              label="Last name"
              name="lastName"
              autoComplete="family-name"
              error={errors.lastName}
              onChange={() => clearError('lastName')}
            />
          </div>
        )}
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          error={errors.email}
          onChange={() => clearError('email')}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          error={errors.password}
          onChange={() => clearError('password')}
        />

        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
        </button>

        <button
          type="button"
          onClick={() => {
            setMode(isRegister ? 'login' : 'register')
            setError(null)
            reset()
          }}
          className="text-sm text-indigo-600 hover:underline"
        >
          {isRegister ? 'Already have an account? Sign in' : 'New here? Create an account'}
        </button>
      </form>
    </div>
  )
}
