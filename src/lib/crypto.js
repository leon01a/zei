const encoder = new TextEncoder()
const decoder = new TextDecoder()

function bytesToBase64(bytes) {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

function base64ToBytes(b64) {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

async function deriveKey(password, salt) {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  )
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 150000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

export async function encryptVaultPayload(items, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(password, salt)
  const encoded = encoder.encode(JSON.stringify(items))
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  )
  return {
    version: 1,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(cipherBuffer)),
    updatedAt: new Date().toISOString(),
  }
}

export async function decryptVaultPayload(encryptedObj, password) {
  if (
    !encryptedObj ||
    typeof encryptedObj !== 'object' ||
    !encryptedObj.salt ||
    !encryptedObj.iv ||
    !encryptedObj.ciphertext
  ) {
    throw new Error('Kasa verisi geçersiz.')
  }
  const salt = base64ToBytes(encryptedObj.salt)
  const iv = base64ToBytes(encryptedObj.iv)
  const ciphertext = base64ToBytes(encryptedObj.ciphertext)
  const key = await deriveKey(password, salt)

  try {
    const plainBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    )
    const parsed = JSON.parse(decoder.decode(plainBuffer))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    throw new Error('Ana parola hatalı.')
  }
}

export function generateSecurePassword({
  length = 16,
  upper = true,
  lower = true,
  numbers = true,
  symbols = true,
} = {}) {
  const pools = []
  if (upper) pools.push('ABCDEFGHJKLMNPQRSTUVWXYZ')
  if (lower) pools.push('abcdefghijkmnopqrstuvwxyz')
  if (numbers) pools.push('23456789')
  if (symbols) pools.push('!@#$%^&*-_=+?~')
  if (pools.length === 0) pools.push('abcdefghijkmnopqrstuvwxyz23456789')

  const combined = pools.join('')
  const buf = new Uint32Array(length)
  crypto.getRandomValues(buf)

  const chars = Array.from(buf, (val) => combined[val % combined.length])
  // Ensure at least one char from each selected pool when length permits
  if (length >= pools.length) {
    const pickBuf = new Uint32Array(pools.length)
    crypto.getRandomValues(pickBuf)
    pools.forEach((pool, i) => {
      chars[i] = pool[pickBuf[i] % pool.length]
    })
    // Shuffle
    const shuffleBuf = new Uint32Array(chars.length)
    crypto.getRandomValues(shuffleBuf)
    for (let i = chars.length - 1; i > 0; i--) {
      const j = shuffleBuf[i] % (i + 1)
      ;[chars[i], chars[j]] = [chars[j], chars[i]]
    }
  }
  return chars.join('')
}
