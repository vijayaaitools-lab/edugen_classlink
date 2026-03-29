/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow images from external domains (YouTube thumbnails, etc.)
  images: {
    domains: [
      'img.youtube.com',
      'res.cloudinary.com',
      'lh3.googleusercontent.com',
    ],
  },
  // Required for GitHub Codespaces to serve correctly
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ]
  },
}

module.exports = nextConfig
