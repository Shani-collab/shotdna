import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405)
  }

  try {
    const authorization = req.headers.get('Authorization')

    if (!authorization) {
      return jsonResponse({ error: 'Missing authorization token.' }, 401)
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const publishableKey = getSupabasePublishableKey()

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error('Supabase server credentials are not configured.')
    }

    const userClient = createClient(supabaseUrl, publishableKey, {
      global: {
        headers: {
          Authorization: authorization,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })

    const token = authorization.replace(/^Bearer\s+/i, '')
    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser(token)

    if (userError || !user) {
      return jsonResponse({ error: 'Invalid or expired session.' }, 401)
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })

    const { data: avatarFiles, error: avatarListError } = await admin.storage
      .from('avatars')
      .list(user.id, {
        limit: 100,
      })

    if (avatarListError) {
      console.error('Could not list avatar files before deletion:', avatarListError)
    } else if (avatarFiles?.length) {
      const paths = avatarFiles.map((file) => `${user.id}/${file.name}`)
      const { error: avatarDeleteError } = await admin.storage
        .from('avatars')
        .remove(paths)

      if (avatarDeleteError) {
        console.error('Could not remove avatar files before deletion:', avatarDeleteError)
      }
    }

    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id)

    if (deleteError) {
      console.error('Account deletion failed:', deleteError)
      return jsonResponse({ error: 'Could not delete your SHOTDNA account.' }, 500)
    }

    return jsonResponse({ success: true })
  } catch (error) {
    console.error('delete-account error:', error)

    return jsonResponse(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Unexpected account deletion error.',
      },
      500,
    )
  }
})

function getSupabasePublishableKey() {
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  if (anonKey) return anonKey

  const keys = Deno.env.get('SUPABASE_PUBLISHABLE_KEYS')
  if (keys) {
    try {
      const parsed = JSON.parse(keys)
      if (Array.isArray(parsed) && parsed.length > 0) {
        const first = parsed[0]
        if (typeof first === 'string') return first
        if (typeof first?.key === 'string') return first.key
        if (typeof first?.value === 'string') return first.value
      }
    } catch {
      if (keys.trim()) return keys.trim()
    }
  }

  throw new Error('Supabase publishable key is not configured.')
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })
}
