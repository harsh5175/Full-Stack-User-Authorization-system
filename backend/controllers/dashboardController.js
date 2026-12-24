const getDashboard = async (req, res) => {
  const { user, tokenPayload } = req;

  res.status(200).json({
    success: true,
    message: `Welcome back, ${user.name}!`,
    user: user.toSafeJSON(),
    dashboard: {
      accountStatus: 'Active',
      authMethod: 'JWT (Bearer Token)',
      sessionIssuedAt: tokenPayload?.iat ? new Date(tokenPayload.iat * 1000).toISOString() : null,
      sessionExpiresAt: tokenPayload?.exp ? new Date(tokenPayload.exp * 1000).toISOString() : null,
      memberSince: user.createdAt,
      securityHighlights: [
        {
          id: 'bcrypt',
          label: 'Password Hashing',
          status: 'Protected',
          detail: 'Stored as a salted bcrypt hash — plain text is never persisted.',
        },
        {
          id: 'jwt',
          label: 'JWT Verification',
          status: 'Verified',
          detail: 'Signature and expiry verified on the server via Express middleware.',
        },
        {
          id: 'api',
          label: 'Protected API Access',
          status: 'Authorized',
          detail: 'This dashboard payload was returned from GET /api/dashboard.',
        },
      ],
    },
  });
};

module.exports = { getDashboard };
