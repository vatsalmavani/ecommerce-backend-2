const authService = require("../services/authService");

async function login(req, res) {
  const credentials = req.body;
  const oldRefreshToken = req.cookies?.refreshToken;
  const data = await authService.login(credentials, oldRefreshToken);

  res.cookie("refreshToken", data.refreshToken, {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "strict",
    path: "/auth",
  });
  return res.json({
    success: true,
    data: { accessToken: data.accessToken },
  });
}

async function signupCustomer(req, res) {
  const info = req.body;
  const result = await authService.signup(info);

  res.cookie("refreshToken", result.refreshToken, {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "strict",
    path: "/auth",
  });
  return res.status(201).json({
    success: true,
    data: { accessToken: result.accessToken },
  });
}

async function refresh(req, res) {
  const oldRefreshToken = req.cookies?.refreshToken;

  if (!oldRefreshToken) {
    res.clearCookie("refreshToken", {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "strict",
      path: "/auth",
    });
    return res.status(401).json({
      success: false,
      message: "Refresh token not provided",
    });
  }

  try {
    const tokens = await authService.refresh(oldRefreshToken);

    res.cookie("refreshToken", tokens.refreshToken, {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "strict",
      path: "/auth",
    });
    return res.json({
      success: true,
      data: { accessToken: tokens.accessToken },
    });
  } catch (err) {
    res.clearCookie("refreshToken", {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "strict",
      path: "/auth",
    });

    throw err;
  }
}

module.exports = { login, signupCustomer, refresh };
