import {
    useEffect,
    useState,
  } from 'react'
  
  import {
    Navigate,
    useNavigate,
  } from 'react-router-dom'
  
  import { supabase } from '../../lib/supabase'
  
  export default function MfaChallenge({
    session,
  }) {
    const navigate = useNavigate()
  
    const [factor, setFactor] = useState(null)
    const [code, setCode] = useState('')
    const [loading, setLoading] = useState(true)
    const [verifying, setVerifying] = useState(false)
    const [error, setError] = useState('')
  
    useEffect(() => {
      if (session?.user?.id) {
        loadFactor()
      }
    }, [session?.user?.id])
  
    async function loadFactor() {
      setLoading(true)
      setError('')
  
      const [factorsResult, aalResult] = await Promise.all([
        supabase.auth.mfa.listFactors(),
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      ])
  
      if (aalResult.error) {
        console.error(aalResult.error)
      }
  
      if (aalResult.data?.currentLevel === 'aal2') {
        navigate('/home', { replace: true })
        return
      }
  
      if (factorsResult.error) {
        console.error(factorsResult.error)
        setError('Could not load your two-factor authentication method.')
        setLoading(false)
        return
      }
  
      const verified = [
        ...(factorsResult.data?.totp || []),
        ...(factorsResult.data?.phone || []),
      ].filter((item) => item.status === 'verified')
  
      if (verified.length === 0) {
        navigate('/home', { replace: true })
        return
      }
  
      setFactor(verified[0])
      setLoading(false)
    }
  
    async function verify() {
      if (!factor || code.trim().length < 6) {
        setError('Enter your 6-digit authentication code.')
        return
      }
  
      setVerifying(true)
      setError('')
  
      const { data: challengeData, error: challengeError } =
        await supabase.auth.mfa.challenge({
          factorId: factor.id,
        })
  
      if (challengeError) {
        console.error(challengeError)
        setVerifying(false)
        setError(challengeError.message || 'Could not start 2FA verification.')
        return
      }
  
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: factor.id,
        challengeId: challengeData.id,
        code: code.trim(),
      })
  
      setVerifying(false)
  
      if (verifyError) {
        console.error(verifyError)
        setError(verifyError.message || 'That authentication code was not accepted.')
        return
      }
  
      navigate('/home', { replace: true })
    }
  
    if (!session) {
      return <Navigate to="/login" replace />
    }
  
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ maxWidth: '430px' }}>
          <div className="brand-mark">S</div>
  
          <p className="eyebrow">SHOTDNA SECURITY</p>
          <h1>Two-Factor Authentication</h1>
  
          <p className="page-subtitle">
            Enter the current code from your authenticator app to finish signing in.
          </p>
  
          {error && (
            <div className="preferences-message error">{error}</div>
          )}
  
          {loading ? (
            <p>Loading security check...</p>
          ) : (
            <>
              <label
                style={{
                  display: 'grid',
                  gap: '7px',
                  marginTop: '16px',
                }}
              >
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    letterSpacing: '0.07em',
                    color: 'var(--text-secondary)',
                  }}
                >
                  AUTHENTICATOR CODE
                </span>
  
                <input
                  value={code}
                  onChange={(event) =>
                    setCode(
                      event.target.value
                        .replace(/\D/g, '')
                        .slice(0, 6),
                    )
                  }
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="123456"
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      verify()
                    }
                  }}
                />
              </label>
  
              <button
                type="button"
                className="primary-button"
                onClick={verify}
                disabled={verifying}
                style={{
                  width: '100%',
                  marginTop: '14px',
                }}
              >
                {verifying ? 'VERIFYING...' : 'VERIFY & CONTINUE'}
              </button>
            </>
          )}
        </div>
      </div>
    )
  }
  