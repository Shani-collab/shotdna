import {
    useEffect,
    useRef,
    useState,
  } from 'react'
  
  import {
    useSearchParams,
  } from 'react-router-dom'
  
  import {
    Camera,
    CheckCircle2,
    CreditCard,
    ImagePlus,
    KeyRound,
    Mail,
    Phone,
    ShieldCheck,
    SlidersHorizontal,
    UserRound,
  } from 'lucide-react'
  
  import { supabase } from '../../lib/supabase'
  import Preferences from './Preferences'
  import Plans from '../plans/Plans'
  
  const SECTIONS = [
    {
      id: 'profile',
      label: 'Profile Info',
      description: 'Photo, username, email, phone, password and account security.',
      icon: UserRound,
    },
    {
      id: 'preferences',
      label: 'Preferences',
      description: 'Edit your Player DNA, training setup, goals and personalization.',
      icon: SlidersHorizontal,
    },
    {
      id: 'plans',
      label: 'Plans & Subscriptions',
      description: 'View Rookie, Pro and Legendary plans and manage your membership.',
      icon: CreditCard,
    },
  ]
  
  export default function ProfileHub({
    session,
    profile,
    onProfileUpdated,
  }) {
    const [searchParams, setSearchParams] = useSearchParams()
  
    const requestedSection = searchParams.get('tab')
    const activeSection = SECTIONS.some(
      (section) => section.id === requestedSection,
    )
      ? requestedSection
      : 'profile'
  
    function setSection(section) {
      setSearchParams(
        section === 'profile'
          ? {}
          : { tab: section },
        {
          replace: true,
        },
      )
  
      window.requestAnimationFrame(() => {
        const content = document.getElementById('profile-section-content')
  
        if (content) {
          content.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          })
        }
      })
    }
  
    return (
      <div className="page">
        <section
          style={{
            marginBottom: '20px',
          }}
        >
          <p className="eyebrow">SHOTDNA ACCOUNT</p>
          <h1 style={{ marginBottom: '8px' }}>Profile</h1>
          <p className="page-subtitle" style={{ maxWidth: '720px' }}>
            Manage your account, Player DNA preferences, security and SHOTDNA membership.
          </p>
        </section>
  
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '14px',
            marginBottom: '22px',
          }}
        >
          {SECTIONS.map((section) => {
            const Icon = section.icon
            const selected = activeSection === section.id
  
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setSection(section.id)}
                aria-pressed={selected}
                style={{
                  width: '100%',
                  minHeight: '154px',
                  padding: '20px',
                  borderRadius: '18px',
                  border: selected
                    ? '1px solid var(--accent)'
                    : '1px solid var(--border)',
                  background: selected
                    ? 'var(--accent-soft)'
                    : 'var(--surface)',
                  color: 'var(--text-primary)',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '18px',
                  boxShadow: selected
                    ? '0 0 0 1px var(--accent-border)'
                    : 'none',
                  transition:
                    'transform 160ms ease, border-color 160ms ease, background 160ms ease',
                }}
              >
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    display: 'grid',
                    placeItems: 'center',
                    background: selected
                      ? 'var(--accent)'
                      : 'var(--accent-soft)',
                    color: selected
                      ? 'var(--button-text, #fff)'
                      : 'var(--accent)',
                  }}
                >
                  <Icon size={20} />
                </div>
  
                <div>
                  <div
                    style={{
                      fontSize: '16px',
                      fontWeight: 900,
                      letterSpacing: '-0.01em',
                      marginBottom: '6px',
                    }}
                  >
                    {section.label}
                  </div>
  
                  <div
                    style={{
                      color: 'var(--text-secondary)',
                      fontSize: '11px',
                      lineHeight: 1.55,
                    }}
                  >
                    {section.description}
                  </div>
                </div>
              </button>
            )
          })}
        </section>
  
        <div
          id="profile-section-content"
          style={{
            scrollMarginTop: '24px',
          }}
        >
          {activeSection === 'profile' && (
            <AccountProfile
              session={session}
              profile={profile}
              onProfileUpdated={onProfileUpdated}
            />
          )}
  
          {activeSection === 'preferences' && (
            <>
              <OptimizationResetPanel
                session={session}
                profile={profile}
                onProfileUpdated={onProfileUpdated}
              />
  
              <Preferences
                session={session}
                onProfileUpdated={onProfileUpdated}
              />
            </>
          )}
  
          {activeSection === 'plans' && (
            <Plans
              session={session}
              embedded
            />
          )}
        </div>
      </div>
    )
  }
  
  function OptimizationResetPanel({
    session,
    profile,
    onProfileUpdated,
  }) {
    const [snapshot, setSnapshot] = useState(null)
    const [access, setAccess] = useState(null)
    const [now, setNow] = useState(Date.now())
    const [restoring, setRestoring] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')
  
    useEffect(() => {
      if (session?.user?.id) {
        loadReset()
      }
    }, [
      session?.user?.id,
      profile?.personalization_data?.last_reoptimized_at,
    ])
  
    useEffect(() => {
      if (!snapshot) return undefined
  
      const interval = window.setInterval(() => {
        setNow(Date.now())
      }, 1000)
  
      return () => window.clearInterval(interval)
    }, [snapshot?.id])
  
    async function loadReset() {
      const [snapshotResult, accessResult] = await Promise.all([
        supabase
          .from('optimization_snapshots')
          .select(
            'id, created_at, free_revert_until, optimization_snapshot, restored_at',
          )
          .eq('user_id', session.user.id)
          .is('restored_at', null)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
  
        supabase.rpc('get_my_shotdna_access'),
      ])
  
      if (snapshotResult.error) {
        console.error(snapshotResult.error)
        setError('Could not load your optimization reset point.')
      }
  
      if (accessResult.error) {
        console.error(accessResult.error)
      }
  
      setSnapshot(snapshotResult.data || null)
      setAccess(accessResult.data || null)
      setNow(Date.now())
    }
  
    async function restore() {
      if (!snapshot) return
  
      const freeUntil = new Date(snapshot.free_revert_until).getTime()
      const free = Number.isFinite(freeUntil) && now <= freeUntil
  
      if (!free) {
        const confirmed = window.confirm(
          'Your free reset window has expired. Restoring this exact previous optimization now uses 1 re-optimization credit. Continue?',
        )
  
        if (!confirmed) return
      }
  
      setRestoring(true)
      setMessage('')
      setError('')
  
      const { data, error: restoreError } = await supabase.functions.invoke(
        'restore-optimization',
        {
          body: {
            snapshot_id: snapshot.id,
          },
        },
      )
  
      if (restoreError) {
        console.error(restoreError)
        setRestoring(false)
        setError(await getFunctionErrorMessage(restoreError))
        return
      }
  
      if (!data?.success) {
        setRestoring(false)
        setError(data?.error || 'Could not reset your optimization.')
        return
      }
  
      if (onProfileUpdated) {
        await onProfileUpdated()
      }
  
      await loadReset()
      setRestoring(false)
      setMessage(
        data.free_restore
          ? 'Previous optimization restored for free.'
          : 'Previous optimization restored exactly. 1 re-optimization credit was used.',
      )
    }
  
    if (!snapshot && !message && !error) {
      return null
    }
  
    const freeUntil = snapshot
      ? new Date(snapshot.free_revert_until).getTime()
      : 0
  
    const free = snapshot && Number.isFinite(freeUntil) && now <= freeUntil
    const remaining = free ? Math.max(freeUntil - now, 0) : 0
  
    return (
      <div style={{ marginBottom: '18px' }}>
        {message && (
          <div className="preferences-message success">{message}</div>
        )}
  
        {error && (
          <div className="preferences-message error">{error}</div>
        )}
  
        {snapshot && (
          <section
            className="card"
            style={{
              padding: '16px',
              border: '1px solid var(--accent-border)',
            }}
          >
            <p className="eyebrow">RESET OPTIMIZATION</p>
  
            <h2 style={{ margin: '5px 0 8px', fontSize: '18px' }}>
              {snapshot.optimization_snapshot?.development_archetype ||
                'Previous Player DNA'}
            </h2>
  
            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: '11px',
                lineHeight: 1.55,
              }}
            >
              {free
                ? `Free reset available for ${formatResetCountdown(remaining)}.`
                : 'The free reset window has expired. You can still restore this exact optimization using 1 re-optimization credit.'}
            </p>
  
            <p
              style={{
                color: 'var(--text-muted)',
                fontSize: '9px',
                marginBottom: '12px',
              }}
            >
              {String(access?.effective_tier || 'rookie').toUpperCase()} reset protection
            </p>
  
            <button
              type="button"
              className={free ? 'secondary-button' : 'primary-button'}
              onClick={restore}
              disabled={restoring}
            >
              {restoring
                ? 'RESTORING...'
                : free
                  ? 'RESET OPTIMIZATION — FREE'
                  : 'RESET OPTIMIZATION — USES 1 RE-OPTIMIZATION'}
            </button>
          </section>
        )}
      </div>
    )
  }
  
  function AccountProfile({
    session,
    profile,
    onProfileUpdated,
  }) {
    const videoRef = useRef(null)
    const cameraStreamRef = useRef(null)
    const fileInputRef = useRef(null)
  
    const [displayName, setDisplayName] = useState(profile?.display_name || '')
    const [username, setUsername] = useState(profile?.username || '')
    const [email, setEmail] = useState(session?.user?.email || '')
    const [phone, setPhone] = useState(session?.user?.phone || '')
    const [pendingPhone, setPendingPhone] = useState('')
    const [phoneOtp, setPhoneOtp] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
  
    const [savingIdentity, setSavingIdentity] = useState(false)
    const [savingEmail, setSavingEmail] = useState(false)
    const [savingPhone, setSavingPhone] = useState(false)
    const [savingPassword, setSavingPassword] = useState(false)
    const [uploadingAvatar, setUploadingAvatar] = useState(false)
    const [cameraOpen, setCameraOpen] = useState(false)
  
    const [mfaFactors, setMfaFactors] = useState([])
    const [mfaLoading, setMfaLoading] = useState(true)
    const [mfaEnrollment, setMfaEnrollment] = useState(null)
    const [mfaCode, setMfaCode] = useState('')
    const [mfaBusy, setMfaBusy] = useState(false)
    const [deletingAccount, setDeletingAccount] = useState(false)
    const [disableFactor, setDisableFactor] = useState(null)
    const [disableChallengeId, setDisableChallengeId] = useState('')
    const [disableCode, setDisableCode] = useState('')
  
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')
  
    const avatar = profile?.avatar_url || ''
    const initials = getInitials(
      profile?.display_name || profile?.username || session?.user?.email || 'S',
    )
  
    useEffect(() => {
      setDisplayName(profile?.display_name || '')
      setUsername(profile?.username || '')
    }, [profile?.display_name, profile?.username])
  
    useEffect(() => {
      setEmail(session?.user?.email || '')
      setPhone(session?.user?.phone || '')
    }, [session?.user?.email, session?.user?.phone])
  
    useEffect(() => {
      loadMfaFactors()
  
      return () => {
        stopCamera()
      }
    }, [session?.user?.id])
  
    function clearFeedback() {
      setMessage('')
      setError('')
    }
  
    async function saveIdentity() {
      clearFeedback()
  
      const cleanUsername = username.trim()
      const cleanDisplayName = displayName.trim()
  
      if (cleanUsername.length < 3) {
        setError('Username must be at least 3 characters.')
        return
      }
  
      setSavingIdentity(true)
  
      const { error: saveError } = await supabase
        .from('profiles')
        .update({
          username: cleanUsername,
          display_name: cleanDisplayName || cleanUsername,
        })
        .eq('id', session.user.id)
  
      setSavingIdentity(false)
  
      if (saveError) {
        console.error(saveError)
        setError(
          saveError.code === '23505'
            ? 'That username is already taken.'
            : 'Could not update your profile.',
        )
        return
      }
  
      if (onProfileUpdated) {
        await onProfileUpdated()
      }
  
      setMessage('Profile name updated.')
    }
  
    async function changeEmail() {
      clearFeedback()
  
      const cleanEmail = email.trim()
      if (!cleanEmail) {
        setError('Enter an email address.')
        return
      }
  
      setSavingEmail(true)
  
      const { error: updateError } = await supabase.auth.updateUser({
        email: cleanEmail,
      })
  
      setSavingEmail(false)
  
      if (updateError) {
        console.error(updateError)
        setError(updateError.message || 'Could not update your email.')
        return
      }
  
      setMessage(
        'Email change requested. Check the confirmation email(s) Supabase sends before the new address becomes active.',
      )
    }
  
    async function changePhone() {
      clearFeedback()
  
      const cleanPhone = phone.trim()
      if (!cleanPhone) {
        setError('Enter a phone number including the country code, for example +1...')
        return
      }
  
      setSavingPhone(true)
  
      const { error: updateError } = await supabase.auth.updateUser({
        phone: cleanPhone,
      })
  
      setSavingPhone(false)
  
      if (updateError) {
        console.error(updateError)
        setError(
          updateError.message ||
            'Could not update your phone number. SMS must also be configured in Supabase for phone verification.',
        )
        return
      }
  
      setPendingPhone(cleanPhone)
      setPhoneOtp('')
      setMessage(
        'SHOTDNA sent a verification code to the new phone number. Enter it below to finish the change.',
      )
    }
  
    async function verifyPhoneChange() {
      clearFeedback()
  
      if (!pendingPhone || phoneOtp.trim().length < 6) {
        setError('Enter the 6-digit code sent to your new phone number.')
        return
      }
  
      setSavingPhone(true)
  
      const { error: verifyError } = await supabase.auth.verifyOtp({
        phone: pendingPhone,
        token: phoneOtp.trim(),
        type: 'phone_change',
      })
  
      setSavingPhone(false)
  
      if (verifyError) {
        console.error(verifyError)
        setError(verifyError.message || 'That phone verification code was not accepted.')
        return
      }
  
      setPendingPhone('')
      setPhoneOtp('')
      setMessage('Phone number verified and updated.')
    }
  
    async function resendPhoneChangeCode() {
      clearFeedback()
  
      if (!pendingPhone) return
  
      const { error: resendError } = await supabase.auth.resend({
        type: 'phone_change',
        phone: pendingPhone,
      })
  
      if (resendError) {
        console.error(resendError)
        setError(resendError.message || 'Could not resend the phone verification code.')
        return
      }
  
      setMessage('A new phone verification code was sent.')
    }
  
    async function changePassword() {
      clearFeedback()
  
      if (newPassword.length < 8) {
        setError('Use a password with at least 8 characters.')
        return
      }
  
      if (newPassword !== confirmPassword) {
        setError('The new passwords do not match.')
        return
      }
  
      setSavingPassword(true)
  
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      })
  
      setSavingPassword(false)
  
      if (updateError) {
        console.error(updateError)
        setError(updateError.message || 'Could not change your password.')
        return
      }
  
      setNewPassword('')
      setConfirmPassword('')
      setMessage('Password updated.')
    }
  
    async function handlePickedAvatar(event) {
      const file = event.target.files?.[0]
      event.target.value = ''
  
      if (!file) return
  
      if (!file.type.startsWith('image/')) {
        setError('Choose an image file.')
        return
      }
  
      if (file.size > 5 * 1024 * 1024) {
        setError('Profile photos must be 5 MB or smaller.')
        return
      }
  
      try {
        const jpegBlob = await imageFileToSquareJpeg(file)
        await uploadAvatarBlob(jpegBlob)
      } catch (imageError) {
        console.error(imageError)
        setError('Could not process that image.')
      }
    }
  
    async function uploadAvatarBlob(blob) {
      clearFeedback()
      setUploadingAvatar(true)
  
      const path = `${session.user.id}/avatar.jpg`
  
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, blob, {
          contentType: 'image/jpeg',
          cacheControl: '3600',
          upsert: true,
        })
  
      if (uploadError) {
        console.error(uploadError)
        setUploadingAvatar(false)
        setError('Could not upload your profile photo.')
        return
      }
  
      const { data: publicData } = supabase.storage
        .from('avatars')
        .getPublicUrl(path)
  
      const publicUrl = `${publicData.publicUrl}?v=${Date.now()}`
  
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          avatar_url: publicUrl,
        })
        .eq('id', session.user.id)
  
      setUploadingAvatar(false)
  
      if (profileError) {
        console.error(profileError)
        setError('Photo uploaded, but SHOTDNA could not save it to your profile.')
        return
      }
  
      if (onProfileUpdated) {
        await onProfileUpdated()
      }
  
      setMessage('Profile photo updated.')
    }
  
    async function startCamera() {
      clearFeedback()
  
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Camera capture is not supported in this browser.')
        return
      }
  
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
          },
          audio: false,
        })
  
        cameraStreamRef.current = stream
        setCameraOpen(true)
  
        window.setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream
            videoRef.current.play().catch(() => {})
          }
        }, 0)
      } catch (cameraError) {
        console.error(cameraError)
        setError('Camera permission was denied or the camera is unavailable.')
      }
    }
  
    function stopCamera() {
      const stream = cameraStreamRef.current
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
        cameraStreamRef.current = null
      }
  
      setCameraOpen(false)
    }
  
    async function captureCameraPhoto() {
      if (!videoRef.current) return
  
      try {
        const blob = await videoToSquareJpeg(videoRef.current)
        stopCamera()
        await uploadAvatarBlob(blob)
      } catch (captureError) {
        console.error(captureError)
        setError('Could not capture that photo.')
      }
    }
  
    async function loadMfaFactors() {
      setMfaLoading(true)
  
      const { data, error: factorsError } = await supabase.auth.mfa.listFactors()
  
      if (factorsError) {
        console.error(factorsError)
        setError('Could not load two-factor authentication status.')
        setMfaLoading(false)
        return
      }
  
      const verified = [
        ...(data?.totp || []),
        ...(data?.phone || []),
      ].filter((factor) => factor.status === 'verified')
  
      setMfaFactors(verified)
      setMfaLoading(false)
    }
  
    async function beginTotpEnrollment() {
      clearFeedback()
      setMfaBusy(true)
  
      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'SHOTDNA Authenticator',
      })
  
      setMfaBusy(false)
  
      if (enrollError) {
        console.error(enrollError)
        setError(enrollError.message || 'Could not start 2FA setup.')
        return
      }
  
      setMfaEnrollment({
        factorId: data.id,
        qrCode: normalizeQrCode(data.totp?.qr_code || ''),
        secret: data.totp?.secret || '',
      })
      setMfaCode('')
    }
  
    async function verifyTotpEnrollment() {
      if (!mfaEnrollment?.factorId || mfaCode.trim().length < 6) {
        setError('Enter the 6-digit code from your authenticator app.')
        return
      }
  
      clearFeedback()
      setMfaBusy(true)
  
      const { data: challengeData, error: challengeError } =
        await supabase.auth.mfa.challenge({
          factorId: mfaEnrollment.factorId,
        })
  
      if (challengeError) {
        console.error(challengeError)
        setMfaBusy(false)
        setError(challengeError.message || 'Could not create the 2FA challenge.')
        return
      }
  
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: mfaEnrollment.factorId,
        challengeId: challengeData.id,
        code: mfaCode.trim(),
      })
  
      setMfaBusy(false)
  
      if (verifyError) {
        console.error(verifyError)
        setError(verifyError.message || 'That authenticator code was not accepted.')
        return
      }
  
      setMfaEnrollment(null)
      setMfaCode('')
      await loadMfaFactors()
      setMessage('Two-factor authentication is now enabled.')
    }
  
    async function beginDisableMfa(factor) {
      clearFeedback()
      setMfaBusy(true)
  
      const { data, error: challengeError } = await supabase.auth.mfa.challenge({
        factorId: factor.id,
      })
  
      setMfaBusy(false)
  
      if (challengeError) {
        console.error(challengeError)
        setError(challengeError.message || 'Could not start 2FA verification.')
        return
      }
  
      setDisableFactor(factor)
      setDisableChallengeId(data.id)
      setDisableCode('')
    }
  
    async function confirmDisableMfa() {
      if (!disableFactor || !disableChallengeId || disableCode.trim().length < 6) {
        setError('Enter your current authenticator code.')
        return
      }
  
      clearFeedback()
      setMfaBusy(true)
  
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: disableFactor.id,
        challengeId: disableChallengeId,
        code: disableCode.trim(),
      })
  
      if (verifyError) {
        console.error(verifyError)
        setMfaBusy(false)
        setError(verifyError.message || 'That authenticator code was not accepted.')
        return
      }
  
      const { error: unenrollError } = await supabase.auth.mfa.unenroll({
        factorId: disableFactor.id,
      })
  
      setMfaBusy(false)
  
      if (unenrollError) {
        console.error(unenrollError)
        setError(unenrollError.message || 'Could not disable 2FA.')
        return
      }
  
      setDisableFactor(null)
      setDisableChallengeId('')
      setDisableCode('')
      await loadMfaFactors()
      setMessage('Two-factor authentication disabled.')
    }
  
    async function signOutOtherDevices() {
      clearFeedback()
  
      const { error: signOutError } = await supabase.auth.signOut({
        scope: 'others',
      })
  
      if (signOutError) {
        console.error(signOutError)
        setError(signOutError.message || 'Could not sign out other devices.')
        return
      }
  
      setMessage('Other SHOTDNA sessions have been signed out.')
    }
  
    async function deleteAccount() {
      clearFeedback()
  
      const confirmation = window.prompt(
        'This permanently deletes your SHOTDNA account and data. Type DELETE to continue.',
      )
  
      if (confirmation !== 'DELETE') {
        return
      }
  
      const finalConfirmation = window.confirm(
        'Final confirmation: permanently delete this SHOTDNA account?',
      )
  
      if (!finalConfirmation) return
  
      setDeletingAccount(true)
  
      const { data, error: deleteError } = await supabase.functions.invoke(
        'delete-account',
        {
          body: {},
        },
      )
  
      if (deleteError || !data?.success) {
        console.error(deleteError || data)
        setDeletingAccount(false)
        setError(
          deleteError
            ? await getFunctionErrorMessage(deleteError)
            : data?.error || 'Could not delete your SHOTDNA account.',
        )
        return
      }
  
      await supabase.auth.signOut({ scope: 'local' })
    }
  
    return (
      <div style={{ display: 'grid', gap: '18px' }}>
        {message && (
          <div className="preferences-message success">{message}</div>
        )}
  
        {error && (
          <div className="preferences-message error">{error}</div>
        )}
  
        <SettingsCard
          icon={UserRound}
          title="Profile Photo"
          subtitle="Use a photo from your device or take one with your camera."
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '18px',
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                width: '104px',
                height: '104px',
                borderRadius: '50%',
                overflow: 'hidden',
                display: 'grid',
                placeItems: 'center',
                border: '1px solid var(--accent-border)',
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                fontSize: '28px',
                fontWeight: 900,
              }}
            >
              {avatar ? (
                <img
                  src={avatar}
                  alt="Profile"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              ) : (
                initials
              )}
            </div>
  
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePickedAvatar}
                style={{ display: 'none' }}
              />
  
              <button
                type="button"
                className="secondary-button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
              >
                <ImagePlus size={16} />
                UPLOAD PHOTO
              </button>
  
              <button
                type="button"
                className="secondary-button"
                onClick={startCamera}
                disabled={uploadingAvatar || cameraOpen}
              >
                <Camera size={16} />
                USE CAMERA
              </button>
            </div>
          </div>
  
          {cameraOpen && (
            <div
              style={{
                marginTop: '16px',
                padding: '12px',
                border: '1px solid var(--accent-border)',
                borderRadius: '14px',
              }}
            >
              <video
                ref={videoRef}
                muted
                playsInline
                style={{
                  width: '100%',
                  maxHeight: '420px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  background: '#000',
                }}
              />
  
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  marginTop: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="primary-button"
                  onClick={captureCameraPhoto}
                  disabled={uploadingAvatar}
                >
                  CAPTURE & SAVE
                </button>
  
                <button
                  type="button"
                  className="secondary-button"
                  onClick={stopCamera}
                >
                  CANCEL CAMERA
                </button>
              </div>
            </div>
          )}
        </SettingsCard>
  
        <SettingsCard
          icon={UserRound}
          title="Identity"
          subtitle="The name and username used across SHOTDNA."
        >
          <Field label="Display name">
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Display name"
            />
          </Field>
  
          <Field label="Username">
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoCapitalize="none"
              placeholder="username"
            />
          </Field>
  
          <button
            type="button"
            className="primary-button"
            onClick={saveIdentity}
            disabled={savingIdentity}
          >
            {savingIdentity ? 'SAVING...' : 'SAVE PROFILE'}
          </button>
        </SettingsCard>
  
        <SettingsCard
          icon={Mail}
          title="Email"
          subtitle="Your private sign-in and account email."
        >
          <Field label="Email address">
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoCapitalize="none"
            />
          </Field>
  
          <button
            type="button"
            className="secondary-button"
            onClick={changeEmail}
            disabled={savingEmail || email.trim() === (session?.user?.email || '')}
          >
            {savingEmail ? 'UPDATING...' : 'CHANGE EMAIL'}
          </button>
        </SettingsCard>
  
        <SettingsCard
          icon={Phone}
          title="Phone Number"
          subtitle="Add or change a phone number for your account."
        >
          <Field label="Phone number">
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+1 555 555 5555"
            />
          </Field>
  
          <button
            type="button"
            className="secondary-button"
            onClick={changePhone}
            disabled={savingPhone || phone.trim() === (session?.user?.phone || '')}
          >
            {savingPhone ? 'UPDATING...' : session?.user?.phone ? 'CHANGE PHONE' : 'ADD PHONE'}
          </button>
  
          {pendingPhone && (
            <div
              style={{
                padding: '14px',
                border: '1px solid var(--accent-border)',
                borderRadius: '12px',
              }}
            >
              <Field label="Verification code">
                <input
                  value={phoneOtp}
                  onChange={(event) =>
                    setPhoneOtp(
                      event.target.value
                        .replace(/\D/g, '')
                        .slice(0, 6),
                    )
                  }
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="123456"
                />
              </Field>
  
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  marginTop: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="primary-button"
                  onClick={verifyPhoneChange}
                  disabled={savingPhone}
                >
                  VERIFY PHONE
                </button>
  
                <button
                  type="button"
                  className="secondary-button"
                  onClick={resendPhoneChangeCode}
                  disabled={savingPhone}
                >
                  RESEND CODE
                </button>
              </div>
            </div>
          )}
        </SettingsCard>
  
        <SettingsCard
          icon={KeyRound}
          title="Password"
          subtitle="Change the password used to sign into SHOTDNA."
        >
          <Field label="New password">
            <input
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
            />
          </Field>
  
          <Field label="Confirm new password">
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
            />
          </Field>
  
          <button
            type="button"
            className="secondary-button"
            onClick={changePassword}
            disabled={savingPassword || !newPassword || !confirmPassword}
          >
            {savingPassword ? 'UPDATING...' : 'CHANGE PASSWORD'}
          </button>
        </SettingsCard>
  
        <SettingsCard
          icon={ShieldCheck}
          title="Two-Factor Authentication"
          subtitle="Protect your SHOTDNA account with an authenticator app."
        >
          {mfaLoading ? (
            <p>Checking 2FA status...</p>
          ) : mfaFactors.length > 0 ? (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--accent)',
                  fontWeight: 800,
                  marginBottom: '12px',
                }}
              >
                <CheckCircle2 size={18} />
                2FA ENABLED
              </div>
  
              {mfaFactors.map((factor) => (
                <div
                  key={factor.id}
                  style={{
                    padding: '12px',
                    marginBottom: '10px',
                    border: '1px solid var(--accent-border)',
                    borderRadius: '12px',
                  }}
                >
                  <strong>{factor.friendly_name || 'Authenticator'}</strong>
                  <p
                    style={{
                      color: 'var(--text-secondary)',
                      fontSize: '11px',
                      margin: '5px 0 10px',
                    }}
                  >
                    {String(factor.factor_type || 'totp').toUpperCase()} factor
                  </p>
  
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => beginDisableMfa(factor)}
                    disabled={mfaBusy}
                  >
                    DISABLE THIS FACTOR
                  </button>
                </div>
              ))}
            </>
          ) : (
            <>
              <p
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '12px',
                  lineHeight: 1.6,
                }}
              >
                Scan a QR code with Google Authenticator, Microsoft Authenticator,
                1Password, Authy or another TOTP app. SHOTDNA will require the
                second factor on future protected sessions.
              </p>
  
              <button
                type="button"
                className="primary-button"
                onClick={beginTotpEnrollment}
                disabled={mfaBusy || Boolean(mfaEnrollment)}
              >
                SET UP AUTHENTICATOR 2FA
              </button>
            </>
          )}
  
          {mfaEnrollment && (
            <div
              style={{
                marginTop: '16px',
                padding: '16px',
                border: '1px solid var(--accent-border)',
                borderRadius: '14px',
              }}
            >
              <strong>Scan this QR code</strong>
  
              {mfaEnrollment.qrCode && (
                <img
                  src={mfaEnrollment.qrCode}
                  alt="2FA QR code"
                  style={{
                    display: 'block',
                    width: '210px',
                    maxWidth: '100%',
                    background: '#fff',
                    borderRadius: '12px',
                    padding: '8px',
                    margin: '12px 0',
                  }}
                />
              )}
  
              <p
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '11px',
                  wordBreak: 'break-all',
                }}
              >
                Manual secret: {mfaEnrollment.secret}
              </p>
  
              <Field label="6-digit authenticator code">
                <input
                  value={mfaCode}
                  onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="123456"
                />
              </Field>
  
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="primary-button"
                  onClick={verifyTotpEnrollment}
                  disabled={mfaBusy}
                >
                  VERIFY & ENABLE
                </button>
  
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setMfaEnrollment(null)
                    setMfaCode('')
                  }}
                  disabled={mfaBusy}
                >
                  CANCEL
                </button>
              </div>
            </div>
          )}
  
          {disableFactor && (
            <div
              style={{
                marginTop: '16px',
                padding: '16px',
                border: '1px solid var(--accent-border)',
                borderRadius: '14px',
              }}
            >
              <strong>Verify before disabling 2FA</strong>
  
              <Field label="Current authenticator code">
                <input
                  value={disableCode}
                  onChange={(event) => setDisableCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                />
              </Field>
  
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="primary-button"
                  onClick={confirmDisableMfa}
                  disabled={mfaBusy}
                >
                  VERIFY & DISABLE
                </button>
  
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setDisableFactor(null)
                    setDisableChallengeId('')
                    setDisableCode('')
                  }}
                  disabled={mfaBusy}
                >
                  CANCEL
                </button>
              </div>
            </div>
          )}
        </SettingsCard>
  
        <SettingsCard
          icon={ShieldCheck}
          title="Active Sessions"
          subtitle="Keep this device signed in and revoke your other SHOTDNA sessions."
        >
          <button
            type="button"
            className="secondary-button"
            onClick={signOutOtherDevices}
          >
            SIGN OUT OTHER DEVICES
          </button>
        </SettingsCard>
  
        <SettingsCard
          icon={ShieldCheck}
          title="Danger Zone"
          subtitle="Permanent account actions. These cannot be undone."
        >
          <button
            type="button"
            className="secondary-button"
            onClick={deleteAccount}
            disabled={deletingAccount}
            style={{
              borderColor: 'rgba(255, 90, 90, 0.5)',
            }}
          >
            {deletingAccount ? 'DELETING ACCOUNT...' : 'DELETE SHOTDNA ACCOUNT'}
          </button>
        </SettingsCard>
      </div>
    )
  }
  
  function SettingsCard({
    icon: Icon,
    title,
    subtitle,
    children,
  }) {
    return (
      <section
        className="card"
        style={{
          padding: '18px',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: '10px',
            alignItems: 'flex-start',
            marginBottom: '16px',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              display: 'grid',
              placeItems: 'center',
              background: 'var(--accent-soft)',
              color: 'var(--accent)',
              flex: '0 0 auto',
            }}
          >
            <Icon size={18} />
          </div>
  
          <div>
            <h2 style={{ margin: 0, fontSize: '18px' }}>{title}</h2>
            <p
              style={{
                margin: '5px 0 0',
                color: 'var(--text-secondary)',
                fontSize: '11px',
                lineHeight: 1.5,
              }}
            >
              {subtitle}
            </p>
          </div>
        </div>
  
        <div style={{ display: 'grid', gap: '12px' }}>{children}</div>
      </section>
    )
  }
  
  function Field({ label, children }) {
    return (
      <label
        style={{
          display: 'grid',
          gap: '7px',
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
          {label.toUpperCase()}
        </span>
  
        {children}
      </label>
    )
  }
  
  async function getFunctionErrorMessage(error) {
    try {
      if (error?.context && typeof error.context.json === 'function') {
        const body = await error.context.json()
        if (body?.error) return body.error
      }
    } catch (contextError) {
      console.error(contextError)
    }
  
    return error?.message || 'SHOTDNA request failed.'
  }
  
  function formatResetCountdown(milliseconds) {
    const totalSeconds = Math.max(Math.floor(milliseconds / 1000), 0)
    const days = Math.floor(totalSeconds / 86400)
    const hours = Math.floor((totalSeconds % 86400) / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60
  
    if (days > 0) return `${days}d ${hours}h ${minutes}m`
    if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`
    return `${minutes}m ${seconds}s`
  }
  
  function normalizeQrCode(value) {
    if (!value) return ''
  
    if (value.startsWith('data:image/')) {
      return value
    }
  
    if (value.trim().startsWith('<svg')) {
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(value)}`
    }
  
    return value
  }
  
  function getInitials(value) {
    return String(value)
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'S'
  }
  
  async function imageFileToSquareJpeg(file) {
    const image = await loadImageFromFile(file)
    return imageElementToSquareJpeg(image)
  }
  
  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file)
      const image = new Image()
  
      image.onload = () => {
        URL.revokeObjectURL(url)
        resolve(image)
      }
  
      image.onerror = () => {
        URL.revokeObjectURL(url)
        reject(new Error('Could not load image.'))
      }
  
      image.src = url
    })
  }
  
  function imageElementToSquareJpeg(image) {
    const size = Math.min(image.naturalWidth, image.naturalHeight)
    const sx = (image.naturalWidth - size) / 2
    const sy = (image.naturalHeight - size) / 2
  
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 768
  
    const context = canvas.getContext('2d')
    context.drawImage(
      image,
      sx,
      sy,
      size,
      size,
      0,
      0,
      canvas.width,
      canvas.height,
    )
  
    return canvasToJpegBlob(canvas)
  }
  
  function videoToSquareJpeg(video) {
    const width = video.videoWidth
    const height = video.videoHeight
  
    if (!width || !height) {
      return Promise.reject(new Error('Camera is not ready.'))
    }
  
    const size = Math.min(width, height)
    const sx = (width - size) / 2
    const sy = (height - size) / 2
  
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 768
  
    const context = canvas.getContext('2d')
    context.drawImage(
      video,
      sx,
      sy,
      size,
      size,
      0,
      0,
      canvas.width,
      canvas.height,
    )
  
    return canvasToJpegBlob(canvas)
  }
  
  function canvasToJpegBlob(canvas) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob)
          } else {
            reject(new Error('Could not encode image.'))
          }
        },
        'image/jpeg',
        0.9,
      )
    })
  }
  